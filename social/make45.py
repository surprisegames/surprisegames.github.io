# Make an Instagram 4:5 post (1080x1350) whose whole picture also fits the 3:4 profile-grid crop.
import sys
from PIL import Image, ImageStat
W,H=1080,1350; SAFE=1012  # 3:4 centre crop of 1080x1350 is 1012 wide
src,dst=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGB')
s=min(SAFE/im.width,(H-40)/im.height)
im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
top=tuple(int(v) for v in ImageStat.Stat(im.crop((0,0,im.width,4))).median)
bot=tuple(int(v) for v in ImageStat.Stat(im.crop((0,im.height-4,im.width,im.height))).median)
left=tuple(int(v) for v in ImageStat.Stat(im.crop((0,0,4,im.height))).median)
c=Image.new('RGB',(W,H),top)
y=(H-im.height)//2; x=(W-im.width)//2
c.paste(Image.new('RGB',(W,H-y-im.height//2),bot),(0,y+im.height//2))
c.paste(im,(x,y))
# side strips: stretch edge columns so the sides blend
if x>0:
    c.paste(im.crop((0,0,1,im.height)).resize((x,im.height)),(0,y))
    c.paste(im.crop((im.width-1,0,im.width,im.height)).resize((W-x-im.width,im.height)),(x+im.width,y))
c.save(dst,quality=90)
print(dst,c.size)
