"""Render monophonic excerpts from named historical public-domain editions.
Transposed speed/keyboard timbre. No third-party recordings.
"""
import math, wave, struct
from pathlib import Path
out=Path(__file__).resolve().parent.parent/'web'
# Notes are MIDI pitch, durations in beats; first recognizable phrase / refrain.
pieces={
'pd-jingle.wav':(135,[(64,.5),(64,.5),(64,1),(64,.5),(64,.5),(64,1),(64,.5),(67,.5),(60,.75),(62,.25),(64,2),(65,.5),(65,.5),(65,.75),(65,.25),(65,.5),(64,.5),(64,.5),(64,.25),(64,.25),(62,.5),(62,.5),(64,.5),(62,1),(67,1)]),
'pd-silent.wav':(92,[(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(71,3),(72,2),(72,1),(67,3)]),
'pd-joy.wav':(112,[(72,1),(71,.75),(69,.25),(67,1.5),(65,.5),(64,1),(62,1),(60,1.5),(67,.5),(69,1.5),(69,.5),(71,1.5),(71,.5),(72,2)]),
'pd-elise.wav':(112,[(76,.5),(75,.5),(76,.5),(75,.5),(76,.5),(71,.5),(74,.5),(72,.5),(69,1),(60,.5),(64,.5),(69,.5),(71,1),(64,.5),(68,.5),(71,.5),(72,1),(64,.5),(76,.5),(75,.5),(76,.5),(75,.5),(76,.5),(71,.5),(74,.5),(72,.5),(69,1.5)])
}
rate=22050
for name,(bpm,notes) in pieces.items():
    frames=[]
    for midi,beats in notes:
        f=440*2**((midi-69)/12); length=int(rate*60/bpm*beats)
        for i in range(length):
            t=i/rate; env=min(1,t/.009)*math.exp(-2.5*t)*min(1,(length-i)/(rate*.025))
            val=(math.sin(2*math.pi*f*t)+.24*math.sin(4*math.pi*f*t)+.11*math.sin(6*math.pi*f*t))*env*.22
            frames.append(int(val*32767))
    with wave.open(str(out/name),'wb') as w:w.setparams((1,2,rate,len(frames),'NONE','not compressed'));w.writeframes(struct.pack('<'+'h'*len(frames),*frames))
