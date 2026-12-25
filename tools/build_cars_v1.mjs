// 產生車款頁（2026-12-23）：node tools/build_cars_v1.mjs [--check]
// 車的事實只有一份：規格、授權、錄音說明讀 garage.html，故事讀 index.html，示範改裝讀 car_mods.json，錄音波形和模型尺寸讀 car_assets.json。
// 產出 web-deploy/cars/index.html、cars/<車>.html、site-data.js、sitemap.xml，並更新 wheels／sources 兩頁的頁尾。
// 改了 garage.html 或 index.html 的車款資料要重跑；--check 只比對、不寫檔，有過期的就列出來並回傳 1。
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), WEB = path.join(ROOT, 'web-deploy'), CHECK = process.argv.includes('--check');
const SITE = 'https://dream-car-garage.chenchen931222.workers.dev', V = '5';       // V：圖、樣式重做時加一，瀏覽器才會重抓
const rd = f => fs.readFileSync(path.join(WEB, f), 'utf8').replace(/\r\n/g, '\n'), G = rd('garage.html'), H = rd('index.html'), J = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', f), 'utf8'));
// 進配置器時開在同一間車庫（跟這頁的主照片接得上，2026-12-23）；Macan 照片裡是模型原本的紅內裝，配置器預設是黑的，一起帶過去
const LOOK = c => (c.id === 'macan' ? '&amp;int=10' : '') + '&amp;scene=4';
const lit = (src, name) => { const a = src.match(new RegExp(`^(?:const|var) ${name} = ?`, 'm')); if (!a) throw Error('找不到 ' + name); const s = src.slice(a.index + a[0].length), e = s.match(/^.*?[\]}];/ms); let n = 0, t = '';
  for (const m of s.matchAll(/[\]}];/g)) { t = s.slice(0, m.index + 1); try { return vm.runInNewContext('(' + t + ')'); } catch { if (++n > 400) break; } } throw Error('讀不懂 ' + name); };
const CARS = lit(G, 'CARS'), SPECS = lit(G, 'SPECS'), LOBBY = lit(G, 'LOBBY'), EXT = lit(G, 'EXTERIOR'), SND = lit(G, 'SND_NOTE'), RIMS = lit(G, 'RIM_LIB').filter(r => !/^oem-/.test(r.key)), HC = lit(H, 'CARS'), ST = lit(H, 'STORIES'), MODS = J('car_mods.json'), AS = J('car_assets.json'), HL = J('car_highlights.json');
const TYPE = { w202: ['房車', '四門房車'], mx5: ['跑車', '雙座敞篷'], macan: ['休旅', '中型休旅'], x5: ['休旅', '大型休旅'], q50: ['房車', '四門房車'], mazda3: ['房車', '五門掀背'], mustang: ['跑車', '雙門跑車'], gt43: ['跑車', '四門轎跑'], cx5: ['休旅', '中型休旅'] };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// 模型上的字樣跟網站列的規格不是同一個等級，照實寫（2026-12-23 放大車庫照時看到的）
const NOTE = {
  macan: '這份模型是 GTS 的樣子，車尾也寫著 Macan GTS；上面的規格是 2.0 升的一般版。',
  x5: '這份模型的車側寫著 xDrive30d；上面的規格是 xDrive35i。',
};
const D = CARS.map((c, i) => { const key = c.file.replace(/\.glb$/, ''), sp = Object.fromEntries(SPECS[i]), par = s => (s.match(/（(.+?)）/) || [])[1] || '';
  const hp = sp['馬力'].match(/(\d+) PS/), z = sp['0–100 km/h'] && sp['0–100 km/h'].match(/([\d.]+) 秒/), en = sp['引擎'].match(/^([\d.]+)L (.+)$/);
  return { i, key, id: c.id || key, maker: LOBBY[i][0], model: LOBBY[i][1], full: LOBBY[i][1].startsWith(LOBBY[i][0]) ? LOBBY[i][1] : LOBBY[i][0] + ' ' + LOBBY[i][1], code: c.code, name: c.name, mine: !!c.mine, paint: HC[i].paint, home: c.realColor ? c.realColor.name : '鈦銀', specs: SPECS[i], hp: +hp[1], hpNote: par(sp['馬力']), zero: z ? +z[1] : null, zeroNote: z ? par(sp['0–100 km/h']) : '', cc: en[1], cyl: en[2], drive: sp['驅動'], type: TYPE[key][0], body: TYPE[key][1], credit: c.credit, st: ST[i], snd: SND[key], wave: AS[key].wave, dim: AS[key].dim, box: AS[key].box, hl: Object.entries(HL[c.id || key]).map(([k, h]) => ({ k, ...h })), mod: MODS[c.id || key], inside: fs.existsSync(path.join(WEB, `cars/img/${key}-in.webp`)) }; });

const I = { arrow: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>', up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>', play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M8 5.5v13l10.5-6.5z"/><path class="s" d="M8 6h3v12H8zM13.5 6h3v12h-3z"/></svg>' };
const MENU = '<button type="button" class="sm-btn" data-menu><i></i>選單</button>';
const foot = R => `<footer class="sf"><div class="in">
  <div class="sf-up"><a href="#top">${I.up}回到最上面</a></div>
  <div class="sf-cols">
    <div><strong>我的夢想車庫</strong><p>一台真的，八台夢的。九台車都能換色、換輪圈、坐進車內。</p></div>
    <div><h2>看車</h2><ul><li><a href="${R || './'}">360° 轉盤首頁</a></li><li><a href="${R}cars/">九台車</a></li><li><a href="${R}cars/#compare">比較規格</a></li></ul></div>
    <div><h2>動手</h2><ul><li><a href="${R}garage.html">配置器</a></li><li><a href="${R}wheels.html">輪圈圖鑑</a></li></ul></div>
    <div><h2>關於這個網站</h2><ul><li><a href="${R}intro.html">功能導覽</a></li><li><a href="${R}sources.html">來源與授權</a></li></ul></div>
  </div>
  <p class="sf-note">個人作品，跟任何一家車廠都沒有關係。車名和商標屬於各車廠；3D 模型的作者與授權列在<a href="${R}sources.html">來源頁</a>。</p>
</div></footer>`;
const head = (t, d, u, og, extra = '') => `<!DOCTYPE html>
<!-- 這一頁由 tools/build_cars_v1.mjs 產生，要改內容請改那支程式或它讀的資料，不要直接改這個檔 -->
<html lang="zh-Hant" id="top">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(t)}</title>
<meta name="description" content="${esc(d)}">
<meta name="theme-color" content="#e6e6e3">
<link rel="canonical" href="${SITE}/${u}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(d)}">
<meta property="og:image" content="${SITE}/${og}">
<meta property="og:url" content="${SITE}/${u}">
<meta property="og:locale" content="zh_TW">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../apple-touch-icon.png">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500&family=Noto+Serif+TC:wght@300;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../site.css?v=${V}">
<link rel="stylesheet" href="cars.css?v=${V}">
${extra}</head>`;
const im = (k, w, h, alt, a = '') => `<img src="img/${k}.webp?v=${V}" width="${w}" height="${h}" alt="${esc(alt)}"${a}>`;
const tail = s => `<script src="../site-data.js?v=${V}"></script>\n<script src="../site.js?v=${V}"></script>\n<script src="${s}?v=${V}"></script>\n</body>\n</html>\n`;
const ext = h => encodeURIComponent(h);

// 車身尺寸圖：側面和正面用同一個比例，線照車在照片裡的外框畫（單位＝側面照的像素）
function dims(c) {
  const [L, w, h] = ['長', '寬', '高'].map(k => c.dim.match(new RegExp(k + ' ([\\d.]+) m'))[1]), a = c.box.side, b = c.box.front, s = ((a[2] - a[0]) / L) / ((b[2] - b[0]) / w), Hc = Math.max(a[3] - a[1], (b[3] - b[1]) * s), T = 34, G = T + Hc, H = G + 40;
  const Ws = a[2] - a[0] + 80, Wf = (b[2] - b[0]) * s + 80, pc = (v, t) => (v / t * 100).toFixed(2) + '%';
  const part = (cls, W, img, iw, bx, k, top, extra) => `<div class="dv ${cls}" style="aspect-ratio:${W.toFixed(0)}/${H.toFixed(0)}">${img}${extra}<i class="ln" style="left:${pc(40, W)};right:${pc(40, W)};top:${pc(G + 26, H)}"></i></div>`;
  const pic = (v, W, iw, bx, k, alt, id) => `<img id="${id}" src="img/${c.key}-${v}-h.webp?v=${V}" width="${v === 'side' ? 1800 : 900}" height="${v === 'side' ? 750 : 720}" alt="${esc(alt)}" loading="lazy" style="left:${pc(40 - bx[0] * k, W)};width:${pc(iw * k, W)};top:${pc(G - bx[3] * k, H)}">`;
  return `<figure class="dims"><div class="dr" style="--a:${Ws.toFixed(0)}fr;--b:${Wf.toFixed(0)}fr;--r:${(Wf / Ws).toFixed(3)}">
    <div>${part('sd', Ws, pic('side', Ws, 1800, a, 1, c.full + ' 側面', 'dim-side'), 1800, a, 1, 0, `<i class="up" style="top:${pc(G - (a[3] - a[1]), H)};bottom:${pc(H - G, H)}"></i><span class="ht" style="top:${pc(G - (a[3] - a[1]), H)}">高 <b>${h}</b> m</span>`)}<p>長 <b>${L}</b> m</p></div>
    <div>${part('fr', Wf, pic('front', Wf, 900, b, s, c.full + ' 正面', 'dim-front'), 900, b, s, 0, '')}<p>寬 <b>${w}</b> m</p></div></div>
    <figcaption>從 3D 模型量的，不是原廠數據。寬度含後照鏡。</figcaption></figure>`;
}
const INSIDE_CARD = new Set(['seat', 'cons', 'drv']);
function highlights(c, cfg) {
  return `<section class="hl"><div class="wrap hd2"><h2>近一點看</h2><div class="nav"><button type="button" id="hl-prev" aria-label="往前看" disabled>${I.arrow}</button><button type="button" id="hl-next" aria-label="往後看">${I.arrow}</button></div></div>
  <ul id="hl">${c.hl.map(h => `<li><a href="../garage.html?car=${c.id}&amp;${h.q.replace(/&/g, '&amp;')}${INSIDE_CARD.has(h.k) ? '&amp;view=' + h.k : ''}" data-cfg><span class="ph"><img src="img/${c.key}-hl-${h.k}.webp?v=${V}" width="880" height="1100" alt="" loading="lazy"></span><h3>${h.t}</h3><p>${h.d}</p><span class="go">照這樣配${I.arrow}</span></a></li>`).join('')}</ul></section>`;
}
function carPage(c) {
  const cfg = `../garage.html?car=${c.id}`, E = EXT.map((e, n) => ({ ...e, k: n })), same = E.find(e => e.hex === c.paint), sw = same ? [same, ...E.filter(e => e !== same)] : [{ name: c.home, hex: c.paint, k: 'h' }, ...E], nums = [[c.hp, 'PS', '最大馬力' + (c.hpNote ? `，${c.hpNote}` : '')]];
  if (c.zero) nums.push([c.zero, '秒', '0–100 km/h' + (c.zeroNote ? `，${c.zeroNote}` : '')]); nums.push([c.cc, 'L', c.cyl]);
  const W = c.wave, bars = W.w.map((v, n) => { const h = Math.max(2, v * .92); return `<rect x="${n * 6}" y="${(50 - h / 2).toFixed(1)}" width="3" height="${h.toFixed(1)}"/>`; }).join('');
  const d = `${c.st.hook.replace(/。$/, '')}。${c.hp} PS、${c.cc}L ${c.cyl}、${c.drive}。看它換成二十種車色的樣子，再帶進配置器改。`;
  return head(`${c.full} · 我的夢想車庫`, d, `cars/${c.id}`, `cars/img/${c.key}-og.jpg?v=${V}`, `<link rel="preload" as="image" href="img/${c.key}-side-h.webp?v=${V}" type="image/webp" fetchpriority="high">\n`) + `
<body class="car" data-id="${c.id}" data-key="${c.key}" data-v="${V}">
<a class="skip" href="#main">跳到內容</a>
<header class="hd"><div>${MENU}</div><a class="wm" href="../">我的夢想車庫</a><div class="r"><a href="./">九台車</a></div></header>

<div class="bar" id="bar" inert><div class="in">${MENU}<span class="nm">${c.full}</span><a class="btn light" href="${cfg}&amp;ext=${ext(c.paint)}${LOOK(c)}" data-cfg>開始配置</a></div></div>

<main id="main">
<section class="hero" id="hero">
  <div class="stg"><span class="code" aria-hidden="true" style="--n:${c.code.length}" data-code="${c.code}"></span>
    <div class="car-im" id="side" style="view-transition-name:car-${c.id}">${im(`${c.key}-side-h`, 1800, 750, `${c.full} 正側面，${c.home}`, ' fetchpriority="high"')}</div></div>
  <div class="paint"><div class="sws" role="group" aria-label="車身顏色">${sw.map((s, n) => `<button type="button" class="sw" data-k="${s.k}" data-ext="${s.k === 'h' ? s.hex : s.k}" data-n="${s.name}" style="--c:${s.hex}" aria-label="${s.name}" aria-pressed="${n === 0}"></button>`).join('')}</div><output id="sw-name">${sw[0].name}</output></div>
  <div class="who"><div><h1>${c.full.replace(/\S+-\S+/, '<span class="nb">$&</span>')}</h1><p>${c.st.hook}</p></div>
    <div class="acts"><a class="btn" href="${cfg}&amp;ext=${ext(c.paint)}${LOOK(c)}" data-cfg>開始配置</a><a class="btn alt" href="./">看其他車</a></div></div>
</section>

<section class="nums wrap"><div class="front">${im(`${c.key}-front-h`, 900, 720, `${c.full} 正前方`, ' id="front" loading="lazy"')}</div>
  <div class="figs"><h2 class="vh">主要數字</h2><dl>${nums.map(n => `<div><dt>${n[2]}</dt><dd>${n[0]}<small>${n[1]}</small></dd></div>`).join('')}<div class="tx"><dt>驅動</dt><dd>${c.drive}</dd></div></dl><span class="lks"><a class="lk" href="#specs">完整規格${I.arrow}</a><a class="lk" href="../#${c.id}">轉一圈看${I.arrow}</a></span></div>
</section>

<div class="dark">
  <section class="photo"><picture><source media="(max-width:760px)" srcset="img/${c.key}-rear-m.webp?v=${V}" width="1100" height="737">${im(`${c.key}-rear`, 2400, 1125, `${c.full} 停在車庫裡，從左後方看`, ' loading="lazy"')}</picture><h2>${c.st.title}</h2></section>
  <section class="story wrap">
    <p class="a">${c.st.story}</p><figure class="b">${im(`${c.key}-lamp`, 1200, 900, `${c.full} 車頭`, ' loading="lazy"')}</figure>
    <figure class="c">${im(`${c.key}-wheel`, 1200, 900, `${c.full} 前輪與葉子板`, ' loading="lazy"')}</figure><p class="d">${c.st.story2}</p>
  </section>
  <section class="mod wrap"><figure>${im(`${c.key}-mod`, 1600, 1000, `${c.full} 改裝示範：${c.mod.what}`, ' loading="lazy"')}</figure>
    <div><h2>先改好一套給你</h2><ul>${c.mod.what.split('、').map(w => `<li>${w}</li>`).join('')}</ul><a class="btn light" href="${cfg}&amp;${c.mod.q.replace(/&/g, '&amp;')}&amp;scene=4" data-cfg>從這套開始改</a><p>配置器裡還有五十多項可以加，每一項都能改回原廠。</p></div>
  </section>
  <section class="rims wrap"><div class="hd2"><h2>換一組輪圈</h2><a class="lk" href="../wheels.html">三十三顆都在輪圈圖鑑${I.arrow}</a></div>
    <ul>${RIMS.map(r => `<li><a href="${cfg}&amp;ext=${ext(c.paint)}&amp;rim=${r.key}${LOOK(c)}" data-cfg><img src="../wheels/card-${r.key}.webp" width="720" height="540" alt="" loading="lazy"><span>${esc(r.name)}</span></a></li>`).join('')}</ul></section>
</div>
${highlights(c, cfg)}

${c.inside ? `<section class="inside"><figure>${im(`${c.key}-in`, 1600, 1000, `${c.full} 車內，從前座往前看`, ' loading="lazy"')}</figure><div class="wrap"><h2>坐進去</h2><p>這是配置器裡的車內畫面。拖著轉可以看一整圈，座椅、縫線、飾板都能換。</p><a class="btn" href="${cfg}&amp;ext=${ext(c.paint)}&amp;view=inside&amp;scene=1" data-cfg>坐進車內</a></div></section>` : ''}
<section class="snd wrap"><button type="button" class="play" id="play" aria-label="播放引擎聲" data-src="../snd-${c.key}.mp3">${I.play}</button>
  <div class="wv"><svg viewBox="0 0 ${W.w.length * 6 - 3} 100" preserveAspectRatio="none" aria-hidden="true"><g class="base">${bars}</g><g class="on" id="wv-on">${bars}</g></svg></div>
  <div class="cap"><h2>聽引擎聲</h2><p>${W.sec} 秒。${c.snd}。</p></div></section>

<section class="specs wrap" id="specs"><h2>規格</h2>${dims(c)}<dl>${[...c.specs, ['車型', c.body], ['底盤代號', c.code]].map(s => `<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('')}<div><dt>3D 模型</dt><dd>${c.credit.l ? `<a href="${c.credit.u}" target="_blank" rel="noopener">${esc(c.credit.t)}</a>，<a href="${c.credit.lu}" target="_blank" rel="noopener license">${c.credit.l}</a>。我改過顏色、材質和部分零件，<a href="../sources.html">改了什麼</a>。` : `我自己重建的，形狀照實車照片量。<a href="../sources.html">怎麼做的</a>。`}${NOTE[c.id] ? `<br>${NOTE[c.id]}` : ''}</dd></div></dl>
  <a class="lk" href="./?vs=${c.id}#compare">跟別台比${I.arrow}</a></section>

<section class="more wrap"><h2>另外八台</h2><ul>${D.filter(o => o !== c).map(o => `<li><a href="${o.id}.html"><img src="img/${o.key}-side-sm.webp?v=${V}" width="840" height="350" alt="" loading="lazy" style="view-transition-name:car-${o.id}"><span class="n">${o.full}</span><span class="t">${o.st.title}</span></a></li>`).join('')}</ul></section>
</main>
${foot('../')}
${tail('car.js')}`;
}
function allPage() {
  return head('九台車 · 我的夢想車庫', '一台真的，八台夢的：C220、MX-5、Macan、X5、Q50、Mazda 3、Mustang、GT 63 S、CX-5。看介紹、比規格，或直接開始配置。', 'cars/', 'preview.jpg?v=2') + `
<body class="all">
<a class="skip" href="#main">跳到內容</a>
<header class="hd"><div>${MENU}</div><a class="wm" href="../">我的夢想車庫</a><div class="r"><a href="../garage.html">配置器</a></div></header>
<main id="main">
<div class="wrap top"><h1>九台車</h1><p>第一台是我自己的，另外八台是想過的車。每一台都能換色、換輪圈、坐進車內。</p>
  <div class="ctl"><div class="seg" role="group" aria-label="車型">${['全部', '跑車', '房車', '休旅'].map((t, n) => `<button type="button" data-type="${n ? t : ''}" aria-pressed="${!n}">${t === '房車' ? '房車與掀背' : t}</button>`).join('')}</div>
    <label class="sel">排序<select id="sort"><option value="">車庫順序</option><option value="hp">馬力高到低</option><option value="zero">0–100 快到慢</option></select></label></div></div>
<ul class="grid wrap" id="grid">${D.map(c => `<li data-id="${c.id}" data-type="${c.type}" data-hp="${c.hp}" data-zero="${c.zero || ''}"><a class="im" href="${c.id}.html" tabindex="-1" aria-hidden="true"><img src="img/${c.key}-side-sm.webp?v=${V}" width="840" height="350" alt="" style="view-transition-name:car-${c.id}"${c.i > 5 ? ' loading="lazy"' : ''}></a>
  <div class="bx"><h2><a href="${c.id}.html">${c.full}</a></h2><p>${c.st.title}${c.mine ? '，我的車' : ''}</p>
  <dl><div><dt>馬力</dt><dd>${c.hp} PS</dd></div><div><dt>0–100</dt><dd>${c.zero ? c.zero + ' 秒' : '未列'}</dd></div><div><dt>引擎</dt><dd>${c.cc}L</dd></div></dl>
  <div class="ac"><a class="btn" href="${c.id}.html">看介紹</a><a class="btn alt" href="../garage.html?car=${c.id}&amp;ext=${ext(c.paint)}${LOOK(c)}">開始配置</a></div></div></li>`).join('\n')}</ul>
<section class="cmp wrap" id="compare"><h2>放在一起比</h2><p class="nt">車身照用同一個比例，照 3D 模型的長度縮放。寫「未列」的，是網站還沒收那個數字。</p>
  <div class="tb" id="cmp"></div></section>
</main>
${foot('../')}
${tail('all.js')}`;
}

const out = {}; for (const c of D) out[`cars/${c.id}.html`] = carPage(c).replace(/\n{2,}/g, '\n'); out['cars/index.html'] = allPage().replace(/\n{2,}/g, '\n');
out['site-data.js'] = '/* 由 tools/build_cars_v1.mjs 產生，不要直接改 */\nwindow.DG_CARS = ' + JSON.stringify(D.map(c => ({ id: c.id, key: c.key, full: c.full, title: c.st.title, code: c.code, body: c.body, hp: c.hp, zero: c.zero, paint: c.paint, len: +c.dim.match(/長 ([\d.]+)/)[1], dim: c.dim, specs: c.specs }))) + ';\n';
out['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ['', 'garage', 'cars/', ...D.map(c => 'cars/' + c.id), 'wheels', 'intro', 'sources'].map(u => `  <url><loc>${SITE}/${u}</loc></url>`).join('\n') + '\n</urlset>\n';
for (const f of ['wheels.html', 'sources.html']) { const s = rd(f), a = s.indexOf('<!-- sf -->'), b = s.indexOf('<!-- /sf -->'); if (a < 0) { console.log('還沒有頁尾記號：' + f); continue; } out[f] = s.slice(0, a) + '<!-- sf -->' + foot('') + s.slice(b); }
let bad = 0; fs.mkdirSync(path.join(WEB, 'cars'), { recursive: true });
for (const [f, t] of Object.entries(out)) { const p = path.join(WEB, f), s = t.replace(/\r?\n/g, '\r\n'), o = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; if (o === s) continue; bad++; if (CHECK) console.log('過期：' + f); else { fs.writeFileSync(p, s); console.log('寫入 ' + f, (s.length / 1024).toFixed(1) + ' KB'); } }
console.log(CHECK ? (bad ? `${bad} 個檔要重跑` : '都是最新的') : `完成，${D.length} 台`); process.exitCode = CHECK && bad ? 1 : 0;
