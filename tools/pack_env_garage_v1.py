# 車庫場景的反光圖（2026-12-23）：Blender 在車的位置拍的 360 度圖（1024×512）→ web-deploy/env-garage2.hdr
#   1. 轉半圈：Blender 那張中心是車左，gloss.js 要的是「圖的座標＝車的座標」
#   2. 地板抹平、亮度取整：地板的水泥顆粒在車漆上看不到，卻佔掉大半檔案（1.5 MB → 約 0.6 MB）
# 用法：python tools/pack_env_garage_v1.py [來源.hdr] [輸出.hdr]     來源重拍：dream-garage-studio/garage/build_garage.py -- env
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import build_env_v1 as E
def read(p):
    b = open(p, 'rb').read(); i = b.index(b'\n\n')+2; j = b.index(b'\n', i); d = b[i:j].split(); H, W = int(d[1]), int(d[3]); o = j+1; A = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        o += 4
        for c in range(4):
            x = 0
            while x < W:
                n = b[o]; o += 1
                if n > 128: A[y, x:x+n-128, c] = b[o]; o += 1; x += n-128
                else: A[y, x:x+n, c] = np.frombuffer(b[o:o+n], np.uint8); o += n; x += n
    return A[..., :3].astype(float)*2.0**(A[..., 3:].astype(float)-136)
def write(p, L, step=8):
    H, W = L.shape[:2]; m = L.max(-1); e = np.floor(np.log2(np.maximum(m, 1e-9)))+1; q = L*(256/2.0**e)[..., None]; q = np.clip(np.round(q/step)*step, 0, 255); A = np.concatenate([q, (e+128)[..., None]], -1).astype(np.uint8)
    b = bytearray(f'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y {H} +X {W}\n'.encode())
    for y in range(H): b += bytes([2, 2, W >> 8, W & 255]); [b.extend(E.rle(A[y, :, c])) for c in range(4)]
    open(p, 'wb').write(b); print(p, W, H, len(b)//1024, 'KB')
if __name__ == '__main__':
    src = sys.argv[1] if len(sys.argv) > 1 else 'G:/Projects/dream-garage-studio/garage/out/env_raw.hdr'; dst = sys.argv[2] if len(sys.argv) > 2 else os.path.join(E.OUT if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'web-deploy'), 'env-garage2.hdr')
    L = read(src); H, W = L.shape[:2]; L = np.roll(L, W//2, 1); k = 25
    S = L.copy(); S = sum(np.roll(S, i, 1) for i in range(-k, k+1))/(2*k+1); P = np.pad(S, ((8, 8), (0, 0), (0, 0)), 'edge'); S = sum(P[8+i:8+i+H] for i in range(-8, 9))/17
    y0 = round(H*.585); w = np.clip((np.arange(H)-y0)/20, 0, 1)[:, None, None]; write(dst, L*(1-w)+S*w)
