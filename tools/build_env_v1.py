# 配置器攝影棚的反光圖（2026-12-23）：直接算出來的，不是照片。一間長方形的棚，天花板兩條長燈、四面牆高處各一片柔光箱，邊緣都羽化
#   （硬邊燈條會把車身上很小的起伏照成一塊一塊的白斑，見 dream-garage-studio/soft_lights.py）
# 棚的大小要跟 web-deploy/scene/gloss.js 的 ROOMS 一樣：反光是照「車身那一點看出去打到哪面牆」去取這張圖的
# 用法：python tools/build_env_v1.py [寬，預設 1024] [輸出資料夾]     座標：x＝車右、y＝上、-z＝車頭
import sys, os, numpy as np
W = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 1024; OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'web-deploy'); H = W//2; SS = 3
BX, BY, BZ, EYE = 4.6, 4.0, 6.0, 1.0        # 半寬、高、半長、取景高度（公尺）
def sm(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def bar(x, c, half, soft): return 1-sm(half-soft, half+soft, np.abs(x-c))           # 一條燈：中間亮、兩邊淡出
def studio(x, y, z, face, P):
    L = np.zeros_like(x)
    c, f, sx, sz = face == 1, face == 0, face == 2, face == 3
    # 天花板：兩條長燈沿著車身方向，中間一片很暗的柔光箱補引擎蓋和車頂
    top = P['wall']*.8 + P['strip']*(bar(x, -1.55, .24, .16)+bar(x, 1.55, .24, .16))*bar(z, 0, 4.7, .5) + P['fill']*bar(x, 0, 1.05, .55)*bar(z, 0, 4.2, 1.2)
    L = np.where(c, top, L)
    # 兩側牆：高處一條長柔光箱，往下漸暗；左邊比右邊亮，車身才有立體感
    side = P['wall']*(.45+.55*sm(0, 3.2, y)) + np.where(x < 0, P['key'], P['rim'])*bar(y, 2.7, .46, .44)*bar(z, 0, 4.6, 1.0)
    L = np.where(sx, side, L)
    end = P['wall']*(.45+.55*sm(0, 3.2, y)) + P['end']*bar(y, 2.7, .36, .3)*bar(x, 0, 2.7, .9)
    L = np.where(sz, end, L)
    r = np.hypot(x/3.6, z/5.0); L = np.where(f, P['floor']*(1-.65*sm(.35, 1.25, r)), L)
    return L
def render(P):
    acc = np.zeros((H, W))
    for j in range(SS):
        for i in range(SS):
            u = (np.arange(W)+(i+.5)/SS)/W; v = 1-(np.arange(H)+(j+.5)/SS)/H; ph = (u-.5)*2*np.pi; th = (v-.5)*np.pi; ph, th = np.meshgrid(ph, th)
            d = np.stack([np.cos(ph)*np.cos(th), np.sin(th), np.sin(ph)*np.cos(th)]); d = np.where(np.abs(d) < 1e-9, 1e-9, d)
            tx = BX/np.abs(d[0]); tz = BZ/np.abs(d[2]); ty = np.where(d[1] > 0, (BY-EYE)/np.abs(d[1]), EYE/np.abs(d[1])); t = np.minimum(np.minimum(tx, ty), tz)
            face = np.where(t == ty, np.where(d[1] > 0, 1, 0), np.where(t == tx, 2, 3)); acc += studio(d[0]*t, EYE+d[1]*t, d[2]*t, face, P)
    return acc/SS/SS
def rgbe(L, tint):
    a = np.stack([L*t for t in tint], -1); m = a.max(-1); e = np.where(m > 1e-32, np.floor(np.log2(np.maximum(m, 1e-32)))+1, 0); k = np.where(m > 1e-32, 256/2.0**e, 0)
    q = np.clip(np.round(a*k[..., None]), 0, 255); return np.concatenate([q, np.where(m > 1e-32, e+128, 0)[..., None]], -1).astype(np.uint8)
def rle(row):       # Radiance 新式 RLE（一行一個色版）
    out = bytearray(); n = len(row); i = 0; ch = np.flatnonzero(np.diff(row))+1; st = np.concatenate([[0], ch]); ln = np.diff(np.concatenate([st, [n]])); lit = []
    def flush():
        for k in range(0, len(lit), 128): p = lit[k:k+128]; out.append(len(p)); out.extend(p)
        lit.clear()
    for s, l in zip(st.tolist(), ln.tolist()):
        v = int(row[s])
        if l >= 4:
            flush()
            while l > 0: m = min(l, 127); out.append(128+m); out.append(v); l -= m
        else: lit.extend([v]*l)
    flush(); return bytes(out)
def save(name, L, tint=(1, .985, .965)):
    q = rgbe(L, tint); b = bytearray(f'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y {H} +X {W}\n'.encode())
    for y in range(H): b += bytes([2, 2, W >> 8, W & 255]); [b.extend(rle(q[y, :, c])) for c in range(4)]
    open(f'{OUT}/{name}', 'wb').write(b); print(name, W, 'x', H, round(len(b)/1024), 'KB', '平均亮度', round(float((L*np.cos((np.arange(H)/H-.5)*np.pi)[:, None]).mean()*np.pi/2), 3))
if __name__ == '__main__':
    save('env-dark.hdr', render(dict(wall=.05, strip=15, fill=.45, key=2.6, rim=1.5, end=1.5, floor=.09)))
    save('env-white.hdr', render(dict(wall=.62, strip=9, fill=1.6, key=2.2, rim=1.6, end=1.5, floor=.55)))
