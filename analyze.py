"""Extract candidates from a local authorized master. No audio is written."""
from pathlib import Path
import hashlib
import json
import subprocess
import sys


def inspect_track(path):
    import librosa
    import numpy as np
    sr, hop = 22050, 256
    pcm = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(path.resolve()), '-map', '0:a:0',
        '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'
    ])
    samples = np.frombuffer(pcm, dtype='<f4')
    onset = librosa.onset.onset_strength(y=samples, sr=sr, hop_length=hop)
    peaks = librosa.onset.onset_detect(onset_envelope=onset, sr=sr, hop_length=hop)
    tempo, beats = librosa.beat.beat_track(onset_envelope=onset, sr=sr, hop_length=hop)
    rms = librosa.feature.rms(y=samples, frame_length=4096, hop_length=sr//5)[0]
    return dict(sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                duration=len(samples)/sr, bpm=float(np.atleast_1d(tempo)[0]),
                beats=(beats*hop/sr).round(4).tolist(),
                onsets=[[round(i*hop/sr, 4), float(onset[i])] for i in peaks],
                rmsEvery200ms=rms.tolist(), points=[])


if __name__ == '__main__':
    print(json.dumps(inspect_track(Path(sys.argv[1])), allow_nan=False, indent=2))
