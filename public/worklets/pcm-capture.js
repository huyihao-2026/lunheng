/**
 * Capture microphone PCM and emit 16 kHz mono chunks.
 * 1.4 s per chunk with 0.35 s overlap, encoded to WAV on the main thread.
 *
 * The AudioContext may run at 44.1/48 kHz. We keep a small resampling buffer
 * and advance a fractional read position, so block boundaries never lose
 * samples and the 16 kHz output stays continuous.
 */
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.targetRate = 16000;
    this.chunkSamples = 1.4 * this.targetRate;
    this.overlapSamples = 0.35 * this.targetRate;
    this.ratio = sampleRate / this.targetRate;
    this.buffer = new Float32Array(0);
    this.position = 0;
    this.out = [];
    this.threshold = 0.015;
    this.port.onmessage = (event) => {
      if (event.data?.type === "threshold" && Number.isFinite(event.data.value)) {
        this.threshold = Math.max(0.006, Math.min(0.08, event.data.value));
      }
    };
  }

  process(inputs) {
    const input = inputs[0];
    const channel = input && input[0];
    if (!channel || channel.length === 0) return true;

    const mono = new Float32Array(channel.length);
    const channels = input.length;
    for (let c = 0; c < channels; c++) {
      const data = input[c];
      for (let i = 0; i < data.length; i++) mono[i] += data[i] / channels;
    }

    const merged = new Float32Array(this.buffer.length + mono.length);
    merged.set(this.buffer, 0);
    merged.set(mono, this.buffer.length);
    this.buffer = merged;

    while (this.position + 1 < this.buffer.length) {
      const index = Math.floor(this.position);
      const frac = this.position - index;
      const a = this.buffer[index];
      const b = this.buffer[index + 1];
      this.out.push(a + (b - a) * frac);
      this.position += this.ratio;
    }

    const consumed = Math.floor(this.position);
    if (consumed > 0) {
      this.buffer = this.buffer.slice(consumed);
      this.position -= consumed;
    }

    while (this.out.length >= this.chunkSamples) {
      const chunk = new Float32Array(this.chunkSamples);
      for (let i = 0; i < this.chunkSamples; i++) chunk[i] = this.out[i] ?? 0;
      let sum = 0;
      let peak = 0;
      let voiced = 0;
      for (let i = 0; i < chunk.length; i++) {
        const value = chunk[i];
        sum += value * value;
        const abs = Math.abs(value);
        if (abs > peak) peak = abs;
        if (abs >= this.threshold) voiced++;
      }
      const rms = Math.sqrt(sum / chunk.length);
      const voicedMs = Math.round((voiced / this.targetRate) * 1000);
      this.port.postMessage({ type: "chunk", pcm: chunk, rms, peak, voicedMs }, [chunk.buffer]);
      this.out = this.out.slice(this.chunkSamples - this.overlapSamples);
    }
    return true;
  }
}

registerProcessor("pcm-capture", PcmCaptureProcessor);
