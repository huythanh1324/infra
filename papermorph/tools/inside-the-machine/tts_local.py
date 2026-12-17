"""Voice a narration file with Kokoro through kokoro-onnx, for machines that cannot reach Edge TTS or Hugging Face.

Usage (from papermorph/):
    uv run --with kokoro-onnx --with soundfile python tools/inside-the-machine/tts_local.py \
        content/inside-the-machine/chNN/narration.en.json site/inside-the-machine/chNN/audio/en

It runs the skill's own scripts/tts.py with "engine": "kokoro", swapping only the synthesis step: the model files
(kokoro-v1.0.int8.onnx, voices-v1.0.bin) come from the kokoro-onnx GitHub release and are looked for in
$KOKORO_DIR (default /tmp/kokoro). kokoro-onnx gives no word times, so each sentence is voiced on its own and
its words are timed in proportion to their letters inside that sentence's speech; a [[mark]] at a sentence start is
exact, one inside a sentence lands within a few tenths of a second. With Edge reachable, use tts.py itself instead:
every action waits on a [[mark]], so a new voice re-times the pages without code changes.
"""
import asyncio, importlib.util, os, re, subprocess, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parents[3] / ".claude" / "skills" / "papermorph"
spec = importlib.util.spec_from_file_location("tts", SKILL / "scripts" / "tts.py")
tts = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tts)

KDIR = Path(os.environ.get("KOKORO_DIR", "/tmp/kokoro"))
_model = None
SR = 24000
GAP = 0.30   # pause between sentences, seconds


def model():
    global _model
    if _model is None:
        from kokoro_onnx import Kokoro
        _model = Kokoro(str(KDIR / "kokoro-v1.0.int8.onnx"), str(KDIR / "voices-v1.0.bin"))
    return _model


def speech_span(a, thr=0.01):
    import numpy as np
    loud = np.nonzero(np.abs(a) > thr)[0]
    return (loud[0] / SR, loud[-1] / SR) if len(loud) else (0, len(a) / SR)


def kokoro_onnx_beat(text, voice, rate, mp3_path):
    import numpy as np
    speed = 1 + float(rate.rstrip("%")) / 100 if rate else 1
    lang = "en-gb" if voice.startswith("b") else "en-us"
    words, chunks, offset = [], [], 0.0
    for s, e in tts.sentences(text):
        sent = text[s:e].strip()
        if not sent:
            continue
        a, _ = model().create(sent, voice=voice, speed=speed, lang=lang)
        a = np.asarray(a, dtype=np.float32)
        t0, t1 = speech_span(a)
        toks = sent.split()
        weight = [max(1, len(re.sub(r"\W", "", w))) + 1 for w in toks]
        total, acc = sum(weight), 0
        for w, k in zip(toks, weight):
            if any(c.isalnum() for c in w):
                words.append((round(offset + t0 + (t1 - t0) * acc / total, 3), w))
            acc += k
        chunks += [a, np.zeros(int(GAP * SR), dtype=np.float32)]
        offset += len(a) / SR + GAP
    pcm = (np.clip(np.concatenate(chunks[:-1]), -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-b:a", "64k", str(mp3_path)], input=pcm, check=True)
    return words


tts.kokoro_beat = kokoro_onnx_beat

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__); sys.exit(2)
    asyncio.run(tts.main(*sys.argv[1:3]))
