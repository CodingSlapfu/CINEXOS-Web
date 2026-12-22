"""Source-derived fallback still; same 800×450 mesh/math, not a device screenshot.
CPU floating-point/rounding may differ slightly from a physical GLSL GPU render.
"""
from pathlib import Path
import argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFont
p=argparse.ArgumentParser();p.add_argument('--month',type=int,default=12);p.add_argument('--day',type=int,default=22);p.add_argument('--time',type=float,default=0.0);p.add_argument('--output',default='assets/allprism-dec22.webp');a=p.parse_args()
MONTH=[[1321808,4558791,12446463,15596287],[3544137,9124788,13916824,16762079],[473904,1477206,6539384,12119981],[6836877,11967709,15837643,16769769],[1194787,3767870,9554253,14085265],[477541,36251,3594184,10876396],[9181216,15553312,16755490,16769674],[7418188,13591617,16758348,16768926],[1121618,2641072,5406688,11651839],[4987171,10829078,15563040,16761182],[3744539,8737586,12880709,15452564],[1059648,1604216,6674093,14022655]]
HOLIDAY={(1,1):[0x292f45,0xbca16a,0xffdf92,0xfff7e1],(2,14):[0x42152b,0xb82050,0xe88d9c,0xffd9c5],(10,31):[0x291044,0x7539bb,0xff6818,0xffcc7b],(12,25):[0x103c28,0x16865a,0xd32d3b,0xffd36b],(12,31):[0x101b45,0x3659a8,0xffcf52,0xfff4cf]}
role=[0,0,1,1,2,1,1,2,0,3];gain=np.array([.24,.65,.42,.62,.85,.24,.46,.78,.36,1.],np.float32)
cs=HOLIDAY.get((a.month,a.day),MONTH[a.month-1]);shift=(a.day-16)*.004
palette=np.array([[((cs[r]>>(16-j*8))&255)/255*gain[i]*(1+shift*(1 if j==0 else -1 if j==2 else .3)) for j in range(3)]for i,r in enumerate(role)],np.float32).clip(0,1)
def fract(x):return x-np.floor(x)
def smooth(a,b,x):
 t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def hashfn(x,y):return fract(52.982*fract(x*.06711056+y*.00583715))
w,h=800,450;t=np.float32(a.time)
xv=(np.arange(w,dtype=np.float32)+.5)/w;yv=(np.arange(h,dtype=np.float32)+.5)/h
x,y=np.meshgrid(xv,yv)
u=np.arange(401,dtype=np.float32)/400;wx=.17*np.sin(.37*t);wy=.16*np.cos(.39*t);wz=.04*np.sin(.32*t)
interp=lambda v:np.interp(xv,u,v).astype(np.float32)[None,:]
height=interp(.42+.215*np.sin(5.3*u-2.86+wx)+.055*np.sin(10*u+t*.24))
b=interp(.25+.19*np.sin(4.7*u-1.8+wy));z=interp(.095*np.cos(6*u-.19*t));mask=interp(smooth(.04,.84,u));d=y-height
r=np.sqrt(((x-.78)*1.18)**2+(y-.53-wz)**2)
c=palette[0]*(1-y[...,None])+palette[1]*y[...,None]
def add(col,amount):
 global c
 c+=palette[col]*amount[...,None]
add(2,np.exp(-5*r));add(3,mask*np.exp(-9*np.abs(d)));add(4,mask*np.exp(-195*np.abs(d)))
wave=np.zeros_like(x)
for k in range(4):wave+=np.exp(-230*np.abs(d+interp(.018*k+.036*np.sin(5*u+.27*t+k*.44))))
add(5,mask*wave);g=y-b-z;add(6,np.exp(-10*np.abs(g)));add(7,np.exp(-134*np.abs(g)))
add(8,np.exp(-6*np.sqrt((x-.35)**2+(y-.21)**2)))
px=x*26+t*.07;py=y*15-t*.11;ix=np.floor(px);iy=np.floor(py);seed=hashfn(ix,iy)
fx=fract(px)-.22-.56*seed;fy=fract(py)-.22-.56*hashfn(ix+4,iy+4)
add(9,smooth(.72,1,seed)*(.42+.3*np.sin(1.1*t+seed*60))*np.exp(-700*(fx*fx+fy*fy)))
c*=.68+.32*smooth(.02,.5,x)[...,None]
c+=(hashfn(x*w,y*h)-.5)[...,None]*.009
img=Image.fromarray(np.rint(c[::-1].clip(0,1)*255).astype(np.uint8))
img.save(a.output,quality=92,method=6)
if a.output=='assets/allprism-dec22.webp':
 bg=img.resize((1200,675)).crop((0,22,1200,652)).convert('RGBA')
 overlay=Image.new('RGBA',bg.size,(5,12,23,90));bg=Image.alpha_composite(bg,overlay);draw=ImageDraw.Draw(bg)
 bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
 regular='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
 draw.text((70,60),'CINEX  PURE',font=ImageFont.truetype(bold,42),fill='#d4edff')
 draw.text((70,190),'Small hardware.',font=ImageFont.truetype(bold,66),fill='#f5f8ff')
 draw.text((70,282),'Pure potential.',font=ImageFont.truetype(bold,66),fill='#b0ddff')
 draw.text((70,470),'ALLPRISM seasonal wallpaper  /  ALLASCENSION XXX',font=ImageFont.truetype(regular,24),fill='#e1efff')
 bg.convert('RGB').save('assets/social-preview.png',optimize=True)
print(f'Generated {w}×{h} source-derived still for month {a.month}, day {a.day}, phase {a.time}')
