"""Read the same PNG texture into Roblox's RGBA buffer layout without modifying the source.""" 
from PIL import Image
from pathlib import Path
p=Path(__file__).parent
(p/'built').mkdir(exist_ok=True)
for i in range(84):
 img=Image.open(p/'originals'/f'{i}.png')
 assert img.mode=='RGBA'
 (p/'built'/f'{i}.pixels').write_bytes(img.tobytes())
