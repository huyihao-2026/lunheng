from pathlib import Path
import os
import tarfile
from urllib.request import urlopen
import shutil

ROOT = Path(os.getenv('MODEL_DIR', '/models'))
RELEASES = 'https://github.com/k2-fsa/sherpa-onnx/releases/download'


def install(tag, name, files):
    # Only extract the required flat files, then publish the complete model directory.
    target = ROOT / name
    if all((target / key).is_file() for key in files):
        return
    stage = ROOT / (name + '.partial')
    stage.mkdir(parents=True, exist_ok=True)
    found = {}
    with urlopen(f'{RELEASES}/{tag}/{name}.tar.bz2', timeout=90) as stream, tarfile.open(fileobj=stream, mode='r|bz2') as archive:
        for member in archive:
            if not member.isfile():
                continue
            for key, choices in files.items():
                filename = Path(member.name).name
                if filename not in choices or choices.index(filename) >= found.get(key, len(choices)):
                    continue
                with archive.extractfile(member) as source, (stage / key).open('wb') as dest:
                    shutil.copyfileobj(source, dest)
                found[key] = choices.index(filename)
    if found.keys() != files.keys():
        raise ValueError(f'Missing model files: {files.keys() - found.keys()}')
    target.mkdir(exist_ok=True)
    for key in files:
        (stage / key).replace(target / key)


ASR = 'sherpa-onnx-paraformer-zh-2024-03-09'
PUNCT = 'sherpa-onnx-punct-ct-transformer-zh-en-vocab272727-2024-04-12'
if __name__ == '__main__':
    install('asr-models', ASR, {'model.onnx': ['model.int8.onnx'], 'tokens.txt': ['tokens.txt']})
    install('punctuation-models', PUNCT, {'model.onnx': ['model.int8.onnx', 'model.onnx']})
