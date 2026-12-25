# 車款頁的圖和引擎聲波形（2026-12-23）：把 Blender 算好的 PNG、配置器截圖轉成網站用的 WebP
# 用法：python tools/build_car_assets_v1.py [車,車]     來源：G:/Projects/dream-garage-studio/carpage/out 與 CAP
import sys, os, json, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
OUT = os.environ.get('OUT', 'G:/Projects/dream-garage-studio/carpage/out'); CAP = os.environ.get('CAP', 'G:/Projects/dream-garage-studio/carpage/cap')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DST = ROOT+'/web-deploy/cars/img'; os.makedirs(DST, exist_ok=True)
KEYS = 'w202 mx5 macan x5 q50 mazda3 mustang gt43 cx5'.split(); want = sys.argv[1].split(',') if len(sys.argv) > 1 else KEYS
HL = json.load(open(ROOT+'/tools/car_highlights.json', encoding='utf8'))
ID = {'gt43': 'amg-gt63'}; INSIDE = {'macan', 'q50', 'mazda3', 'mustang', 'gt43', 'cx5'}      # 這六台的內裝模型夠細，放得了大圖
def save(im, name, w, q, h=None, **k):
    if h is None: h = round(im.height*w/im.width)
    im.resize((w, h), Image.LANCZOS).save(f'{DST}/{name}.webp', quality=q, method=6, **k)
def cut(key, v, k):   # 去背照：側面 1920×800 → 1800×750；正面 1000×800 → 900×720
    p = f'{OUT}/{key}_{v}_{k}.png'
    if not os.path.exists(p): return p
    im = Image.open(p).convert('RGBA'); a = np.asarray(im).copy(); a[a[..., 3] < 3] = 0; im = Image.fromarray(a)
    save(im, f'{key}-{v}-{k}', 1800 if v == 'side' else 900, 84 if v == 'side' else 82, alpha_quality=88)
    if v == 'side' and k == 'h': save(im, f'{key}-side-sm', 840, 82, alpha_quality=85)
def photo(key):
    miss = []
    for n, w, q in (('rear', 2400, 80), ('lamp', 1200, 80), ('wheel', 1200, 80)):
        p = f'{OUT}/gs/{key}_{n}.png'
        if not os.path.exists(p): miss.append(p); continue
        im = Image.open(p).convert('RGB')
        if im.width < 1300: miss.append(p+' 還是測試小圖'); continue
        save(im, f'{key}-{n}', w, q)
        if n == 'rear':
            c = im.crop((round(im.width*.16), 0, round(im.width*.86), im.height)); save(c, f'{key}-rear-m', 1100, 78)       # 手機：裁掉左右，車才夠大
            o = im.crop((round(im.width*.05), 0, round(im.width*.05)+round(im.height*1200/630), im.height)); o.resize((1200, 630), Image.LANCZOS).save(f'{DST}/{key}-og.jpg', quality=84, optimize=True)
    for m, ok in (('mod', True), ('in', key in INSIDE)):
        p = f'{CAP}/{m}_{ID.get(key, key)}{"_1" if m == "in" else ""}.png'
        if ok and os.path.exists(p): save(Image.open(p).convert('RGB'), f'{key}-{m}', 1600, 80)
        elif ok: miss.append(p)
    for k in HL[ID.get(key, key)]:       # 亮點卡片：配置器直式照（_cap_hl.mjs 拍的）
        p = f'{CAP}/hl/{ID.get(key, key)}_{k}.png'
        if os.path.exists(p): save(Image.open(p).convert('RGB'), f'{key}-hl-{k}', 880, 80)
        else: miss.append(p)
    return miss
def box(key):     # 車在側面照、正面照裡的外框（不算地上的影子），車身尺寸圖照這個畫線
    r = {}
    for v in ('side', 'front'):
        a = np.asarray(Image.open(f'{DST}/{key}-{v}-h.webp').convert('RGBA'))[..., 3] > 200; ys, xs = np.where(a); r[v] = [int(xs.min()), int(ys.min()), int(xs.max())+1, int(ys.max())+1]
    return r
def wave(key, n=120):   # 真的那段錄音的音量輪廓，畫在播放鍵旁邊
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{ROOT}/web-deploy/snd-{key}.mp3', '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout
    a = np.abs(np.frombuffer(r, '<i2').astype(float)); s = np.array([np.sqrt((c**2).mean()) for c in np.array_split(a, n)]); s = s/s.max(); return dict(sec=round(len(a)/8000, 1), w=[int(round(v*100)) for v in s])
jobs = [(k, v, c) for k in want for v in ('side', 'front') for c in ['h']+[str(i) for i in range(20)]]
with ThreadPoolExecutor(12) as ex: miss = [m for m in ex.map(lambda j: cut(*j), jobs) if m] + [m for r in ex.map(photo, want) for m in r]
J = ROOT+'/tools/car_assets.json'; d = json.load(open(J, encoding='utf8')) if os.path.exists(J) else {}
for k in want: d.setdefault(k, {}).update(wave=wave(k), box=box(k))
json.dump(d, open(J, 'w', encoding='utf8'), separators=(',', ':')); print('缺', len(miss), miss[:6])
fs = os.listdir(DST); print(len(fs), '個檔', round(sum(os.path.getsize(f'{DST}/{f}') for f in fs)/1e6, 1), 'MB')
