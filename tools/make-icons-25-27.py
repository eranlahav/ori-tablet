#!/usr/bin/env python3
"""32x32 item icons for episodes 25-27, drawn from polygons in icon coordinates (0..32) and snapped to pixels.
Usage: python3 tools/make-icons-25-27.py OUT_DIR   (needs pillow, numpy)
then:  node beta/art/items-locked.js --from OUT_DIR"""
import sys, os, math, random
from PIL import Image, ImageDraw
import numpy as np
K = 12; N = 32
class Icon:
    def __init__(s): s.im = Image.new('RGBA', (N*K, N*K)); s.d = ImageDraw.Draw(s.im); s.px = {}
    def p(s, pts, c): s.d.polygon([(x*K, y*K) for x, y in pts], fill=c); return s
    def e(s, x, y, rx, ry, c): s.d.ellipse([(x-rx)*K, (y-ry)*K, (x+rx)*K, (y+ry)*K], fill=c); return s
    def dot(s, x, y, c, w=1, h=1):
        for i in range(w):
            for j in range(h): s.px[(x+i, y+j)] = c
        return s
    def svg(s, seed, grain=5):
        a = np.asarray(s.im).astype(float).reshape(N, K, N, K, 4).transpose(0, 2, 1, 3, 4).reshape(N, N, K*K, 4)
        al = a[..., 3].mean(2)/255; rnd = random.Random(seed); g = [[None]*N for _ in range(N)]
        for y in range(N):
            for x in range(N):
                if (x, y) in s.px: g[y][x] = s.px[(x, y)]; continue
                if al[y, x] < .5: continue
                m = a[y, x][a[y, x][:, 3] > 0][:, :3]
                # the most common colour in the pixel keeps the facets crisp
                u, n = np.unique(m, axis=0, return_counts=True); c = u[n.argmax()]
                j = rnd.choice([-grain, 0, 0, grain]); g[y][x] = '#%02X%02X%02X' % tuple(int(max(0, min(255, v+j))) for v in c)
        out = []
        for y in range(N):
            x = 0
            while x < N:
                c = g[y][x]
                if not c: x += 1; continue
                w = 1
                while x+w < N and g[y][x+w] == c: w += 1
                out.append(f'<rect x="{x}" y="{y}" width="{w}" height="1" fill="{c}"/>'); x += w
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">' + ''.join(out) + '</svg>\n'

def cube(I, cx, cy, r, h, top, left, right):
    """an isometric block: centre of its top face, half width r, side height h"""
    q = r*0.5
    I.p([(cx, cy-q), (cx+r, cy), (cx, cy+q), (cx-r, cy)], top)
    I.p([(cx-r, cy), (cx, cy+q), (cx, cy+q+h), (cx-r, cy+h)], left)
    I.p([(cx+r, cy), (cx, cy+q), (cx, cy+q+h), (cx+r, cy+h)], right)

def dolphin():
    I = Icon(); A, B, C, D, W, W2 = '#8EC9F2', '#4E9BDA', '#3278B8', '#235C94', '#F2F7FB', '#C9DCEA'
    I.p([(26, 21), (31, 17), (30.5, 21.5), (31, 27), (27, 26), (24, 24)], C); I.p([(27.5, 20.5), (31, 17), (30.6, 21), (28, 23)], B)          # tail fluke
    I.p([(14, 7), (19, 2), (20, 8)], D); I.p([(15, 7), (18.6, 3.2), (18.4, 8)], C)                                   # back fin
    I.p([(3, 15), (6, 10), (12, 7), (19, 7), (25, 12), (28, 21), (26, 25), (22, 20), (15, 19), (8, 20)], B)          # body
    I.p([(6, 10), (12, 7), (19, 7), (24, 11), (21, 11), (14, 9.6), (8, 11.5)], A)                                       # light back
    I.p([(20, 15), (25, 13), (28, 21), (26, 25), (23, 20)], C)
    I.p([(3, 17), (9, 17.5), (15, 17), (21, 18.5), (17, 21), (10, 22), (5, 20.5)], W); I.p([(10, 20.4), (16, 19.6), (20, 18.6), (17, 21), (10, 22)], W2)  # belly
    I.p([(0.8, 15.6), (6, 13.6), (7, 17.5), (1, 18.2)], B); I.p([(0.8, 15.6), (6, 13.6), (6.4, 15), (1, 16.6)], A); I.p([(1, 18), (7, 17.2), (6.4, 19.6), (1.8, 19.4)], W)  # snout
    I.p([(12, 19), (17, 18.4), (16, 26), (12.6, 24)], D); I.p([(12, 19), (14.6, 18.6), (14, 24.6), (12.6, 24)], C)     # flipper
    I.dot(8, 13, '#1C2436', 2, 3).dot(8, 13, '#FFFFFF')
    return I
def seaheart():
    I = Icon(); cube(I, 16, 9.5, 13, 13, '#6FE0F7', '#1FA0DA', '#0F6FB4')
    I.p([(16, 5.2), (24.4, 9.4), (16, 13.6), (7.6, 9.4)], '#B9F6FF'); I.p([(16, 7), (21, 9.5), (16, 12), (11, 9.5)], '#FFFFFF')
    I.p([(5.4, 14.4), (13.8, 18.6), (13.8, 26), (5.4, 21.8)], '#0E5E9E'); I.p([(7.4, 17.2), (11.8, 19.4), (11.8, 23.4), (7.4, 21.2)], '#8FF3FF')
    I.p([(26.6, 14.4), (18.2, 18.6), (18.2, 26), (26.6, 21.8)], '#0A4A82'); I.p([(24.6, 17.2), (20.2, 19.4), (20.2, 23.4), (24.6, 21.2)], '#5AD6F2')
    I.dot(8, 18, '#FFFFFF', 2, 1).dot(3, 10, '#D6FBFF', 2, 1)
    return I
def breezerod():
    I = Icon()
    def seg(t0, t1, w, c1, c2, c3):
        x0, y0, x1, y1 = 6+20*t0, 27-21*t0, 6+20*t1, 27-21*t1; nx, ny = 0.72*w, 0.69*w
        I.p([(x0-nx, y0-ny), (x1-nx, y1-ny), (x1+nx, y1+ny), (x0+nx, y0+ny)], c2)
        I.p([(x0-nx, y0-ny), (x1-nx, y1-ny), (x1-nx*.3, y1-ny*.3), (x0-nx*.3, y0-ny*.3)], c1); I.p([(x0+nx, y0+ny), (x1+nx, y1+ny), (x1+nx*.4, y1+ny*.4), (x0+nx*.4, y0+ny*.4)], c3)
    seg(.02, .98, 2.5, '#CFE4FF', '#8FB4F4', '#5F80D8')
    for t in (-.03, .28, .60, .91): seg(t, t+.13, 3.7, '#7C93F0', '#4A5EC8', '#2F3C96')
    return I
def mace():
    I = Icon()
    I.p([(4, 30.5), (1.6, 28), (14, 15), (17, 18)], '#8FB4F4'); I.p([(1.6, 28), (14, 15), (15, 16), (2.6, 29)], '#CFE4FF'); I.p([(4, 30.5), (17, 18), (16.2, 17.2), (3.2, 29.6)], '#5F80D8')
    I.p([(3, 25), (7, 29), (5, 31.4), (1, 27.4)], '#3E4458'); I.p([(9, 19), (13, 23), (11.6, 24.4), (7.6, 20.4)], '#4A5EC8')
    for q in ([(18, 1), (21, 0.8), (21, 5), (17, 5)], [(10.6, 9), (12, 6.4), (14.6, 9), (12.6, 12)], [(29, 8), (31.4, 10), (30.6, 13), (28, 13)], [(21, 20), (25, 20), (23.6, 23.6), (21.4, 23.4)]): I.p(q, '#D3D9E6')
    cube(I, 20.5, 6.6, 9, 9.4, '#8D95AA', '#5B6278', '#3C4256')
    I.p([(20.5, 4), (25.6, 6.6), (20.5, 9.2), (15.4, 6.6)], '#AEB6C8')
    for x, y in ((12, 9), (12, 14), (18, 12), (18, 18)): I.dot(x, y, '#C3CADA', 2, 2)
    for x, y in ((22, 12), (22, 18), (27, 9), (27, 14)): I.dot(x, y, '#7E879E', 2, 2)
    I.dot(15, 13, '#CFF0FF', 2, 2).dot(24, 14, '#8FB4F4', 2, 2)
    return I
def parrot():
    I = Icon(); R, R1, R2, R3 = '#FF7A66', '#EE3B3B', '#C2242E', '#8E1622'
    I.p([(20, 21), (25, 21), (29, 30), (25.5, 31), (21, 27)], '#1F62B8'); I.p([(20, 22), (23, 22), (26, 31), (23, 30.6)], '#3B8FEA')
    I.p([(9, 13), (20, 12), (24, 20), (21, 27), (13, 28), (9, 23)], R1); I.p([(9, 14), (13, 14), (14, 27.6), (12, 27.4), (9, 23)], R)
    I.p([(17, 14), (23, 15), (26.5, 22), (24, 26), (19, 23)], '#2F7FD8'); I.p([(17, 14), (22, 14.6), (24, 18), (18, 18)], '#FFD23E'); I.p([(18.4, 18), (24, 18), (25, 20.4), (18.8, 20.4)], '#4FBF5A')
    I.p([(7, 4), (17, 2.6), (20, 5), (20, 14), (10, 15.4), (7, 13)], R1); I.p([(7, 4), (17, 2.6), (20, 5), (10, 6.4)], R); I.p([(17, 5.4), (20, 5), (20, 14), (17, 14.4)], R2)
    I.p([(11, 0.8), (15, 0.6), (16, 3.6), (11, 4.2)], '#FFD23E')
    I.p([(8, 7.4), (14, 6.8), (14, 11.8), (8, 12.4)], '#FFFFFF'); I.dot(10, 8, '#1E1826', 2, 3).dot(10, 8, '#FFFFFF')
    I.p([(2.6, 8.4), (8, 7), (8, 13.6), (5.4, 13), (4.4, 15.4), (2.8, 13)], '#3A3346'); I.p([(2.6, 8.4), (8, 7), (8, 9), (3, 10.2)], '#6E6484')
    I.p([(12, 27.6), (14, 27.4), (14, 30.6), (10.8, 30.6)], '#A09AA8'); I.p([(16.4, 27), (18.4, 27), (18.4, 30.6), (15.4, 30.6)], '#7E7888')
    return I
def disc():
    I = Icon()
    I.e(16, 17.2, 14.4, 13.6, '#17131F'); I.e(16, 15.6, 14.4, 13.6, '#6E6496'); I.e(16, 15.8, 13.0, 12.2, '#2A243A'); I.e(16, 15.8, 10.2, 9.5, '#40385A'); I.e(16, 15.8, 9.2, 8.6, '#2A243A')
    I.p([(16, 15.8), (4, 8.4), (8.6, 4.4)], '#7D73A6'); I.p([(16, 15.8), (28, 23), (23.4, 27)], '#5C5384')
    I.e(16, 15.8, 6.2, 5.8, '#1E9E6A'); I.e(16, 15.4, 5.4, 5.0, '#4FE39C'); I.p([(16, 15.4), (11.4, 13), (14.4, 10.4)], '#B9FFDB'); I.e(16, 15.6, 1.6, 1.5, '#17131F')
    return I
ICONS = dict(dolphin=dolphin, seaheart=seaheart, breezerod=breezerod, mace=mace, parrot=parrot, disc=disc)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for i, (k, f) in enumerate(ICONS.items()): open(os.path.join(out, k+'.svg'), 'w').write(f().svg(i+1))
    print('wrote', ', '.join(ICONS))
