#!/usr/bin/env python3
"""Generate original synthetic US English audio for school Lessons 3 and 4.
No external TTS service, credentials or student information required."""
import json,re,subprocess,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def slug(s):
    return re.sub(r"[^a-z0-9]+","-",s.lower().replace("’","'")).strip("-")
for n in (3,4):
    page=ROOT/f"units/school-english-l{n}/index.html"
    d=json.loads(re.search(r"const D=(.*?), \$=id",page.read_text(),re.S)[1])
    words=[w[0] for w in d["words"]]
    sentence=lambda w: ("It is " if n==3 else "I like ")+w+"."
    question="How is the weather? " if n==3 else "What subject do you like? "
    texts=set(words+d["sent"]+[sentence(w) for w in words]+[question+sentence(w) for w in words]+["Hello! Can you hear me?","cat. city. cup.","cent. cake. circle.","think. brother. three.","goat. giant. game."])
    folder=ROOT/f"units/school-english-l{n}/media"
    folder.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for text in sorted(texts):
            target=folder/(slug(text)+".mp3")
            spoken=re.sub(r"\bPE\b","P. E.",text.replace("’","'"))
            wav=Path(tmp)/"clip.wav"
            subprocess.run(["espeak","-v","en-us","-s","135","-w",str(wav),spoken],check=True)
            subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-y","-i",str(wav),"-codec:a","libmp3lame","-b:a","48k",str(target)],check=True)
    (folder/"README.md").write_text("Original lesson text, synthetic US English speech generated using eSpeak. Not a human recording or publisher audio.\n")
    print(f"Lesson {n}: {len(texts)} clips")
