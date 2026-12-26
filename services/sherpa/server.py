import io
import re
from threading import BoundedSemaphore

import av
import numpy as np
import sherpa_onnx as so
from fastapi import FastAPI, File, Form, HTTPException
from pypinyin import lazy_pinyin, Style
from models import ASR, PUNCT, ROOT

app = FastAPI(docs_url=None, redoc_url=None)
slot = BoundedSemaphore(1)
recognizer = so.OfflineRecognizer.from_paraformer(
    paraformer=str(ROOT / ASR / 'model.onnx'), tokens=str(ROOT / ASR / 'tokens.txt'), num_threads=2)
punct = so.OfflinePunctuation(so.OfflinePunctuationConfig(
    model=so.OfflinePunctuationModelConfig(ct_transformer=str(ROOT / PUNCT / 'model.onnx'))))
RATE = 16000


def decode(data):
    resampler = av.AudioResampler(format='flt', layout='mono', rate=RATE)
    blocks = []
    count = 0
    with av.open(io.BytesIO(data), options={'protocol_whitelist': 'pipe'}) as media:
        for frame in media.decode(audio=0):
            for out in resampler.resample(frame):
                count += out.samples
                if count > RATE * 305:
                    raise HTTPException(413)
                blocks.append(out.to_ndarray().reshape(-1))
        blocks.extend(out.to_ndarray().reshape(-1) for out in resampler.resample(None))
    return np.concatenate(blocks) if blocks else np.empty(0)


def segments(samples):
    # Pick a quiet 160ms window near each boundary. Do not trim quiet syllables.
    while len(samples) > 25 * RATE:
        window = samples[16 * RATE:24 * RATE].reshape(-1, 2560)
        cut = 16 * RATE + int(np.argmin(np.mean(window ** 2, axis=1))) * 2560 + 1280
        yield samples[:cut]
        samples = samples[cut:]
    if len(samples):
        yield samples


def correct(text, hints):
    # Require matching tones and all but one character. Never insert missing words.
    terms = [w for w in hints[:256].split()[:16] if re.fullmatch('[一-龥]{3,12}', w)]
    if not terms:
        return text
    result = list(text)
    claimed = set()
    for word in sorted(set(terms), key=lambda w: (-len(w), w)):
        sounds = lazy_pinyin(word, style=Style.TONE3)
        for start in range(len(text) - len(word) + 1):
            end = start + len(word)
            piece = text[start:end]
            if not re.fullmatch('[一-龥]+', piece) or claimed.intersection(range(start, end)):
                continue
            if piece in terms and piece != word:
                continue
            if piece == word or (sum(a != b for a, b in zip(word, piece)) == 1 and
                                 lazy_pinyin(piece, style=Style.TONE3) == sounds):
                result[start:end] = word
                claimed.update(range(start, end))
    return ''.join(result)


@app.get('/health')
def health():
    return {'model': ASR, 'punctuation': PUNCT}


@app.post('/transcribe')
def transcribe(audio: bytes = File(), hints: str = Form(''), final: bool = Form(True)):
    if len(audio) > 25 * 1024 * 1024:
        raise HTTPException(413)
    if not slot.acquire(timeout=1 if final else 0):
        raise HTTPException(503)
    try:
        parts = []
        for block in segments(decode(audio)):
            if np.max(np.abs(block)) < 0.0005:
                continue
            stream = recognizer.create_stream()
            stream.accept_waveform(RATE, np.pad(block, (1600, 4800)))
            recognizer.decode_stream(stream)
            parts.append(stream.result.text.strip())
        raw = ''.join(parts)
        if final and raw:
            marked = punct.add_punctuation(raw)
            if re.sub(r'[\W_]', '', marked) == re.sub(r'[\W_]', '', raw):
                raw = marked
        return {'text': correct(raw, hints), 'original': raw}
    finally:
        slot.release()
