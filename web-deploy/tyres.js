/* 輪胎（2026-12-23）：照每台車的輪位和現在的輪圈半徑，當場做出一條剛好貼住輪圈唇邊的輪胎。
   以前是把車模原本的輪胎往外擠，換大輪圈時胎唇會蓋到輪圈上（CX-5 最明顯）；X5 的輪胎只有二十幾邊，看得出是多邊形。
   尺寸全部量車模原本的輪胎：外徑、最外和最內的位置不變，所以不會多佔輪拱的空間。胎壁上的規格（例 195/65 R15）是照量到的尺寸算的。
   花紋、胎壁字樣都是畫出來的，沒有用真實品牌的名字。 */
(function(){
  var KINDS = [null,
    { n:'街道胎',   t:'TOURING',     N:60, gr:[-.62,-.21,.21,.62], gw:.0085, sq:.0,  draw:touring },
    { n:'性能胎',   t:'SPORT',       N:44, gr:[-.50,-.05,.40],     gw:.0115, sq:.35, draw:sport },
    { n:'雨地胎',   t:'RAIN',        N:40, gr:[-.33,.33],          gw:.0125, sq:.0,  draw:rain, dir:true },
    { n:'半熱熔胎', t:'TRACK',       N:18, gr:[-.22,.22],          gw:.0090, sq:.6,  draw:track },
    { n:'全地形胎', t:'ALL TERRAIN', N:30, gr:[],                  gw:.010,  sq:1,   draw:terrain, lug:.0065 },
    { n:'雪胎',     t:'WINTER',      N:46, gr:[-.45,0,.45],        gw:.0090, sq:.15, draw:winter } ];
  var WALLS = ['', 'white', 'yellow', 'red', 'band'];
  window.TYRE_KINDS = KINDS;
  function base(c, keep){ var ch = [c], q; while((q = Object.getPrototypeOf(ch[ch.length-1])) && q !== Function.prototype) ch.push(q); return ch[Math.max(0, ch.length-1-keep)]; }   // three.js 的類別沒有公開，從現有物件往上找
  var ALWAYS = { x5:1, macan:1 };   // 車模原本的輪胎太差，一律換成做的：X5 看得出是多邊形，Macan 亮得像塑膠
  var C = { on:null }, _tex = {}, _geo = {}, _mats = {};

  /* ---------- 花紋：畫高度圖（白＝胎面、黑＝溝），再換算成法線。一張 512×512 放四個花紋塊，橫向＝沿圓周、直向＝從外側到內側 ---------- */
  function ln(g, w, p){ g.lineWidth = w; g.beginPath(); p.forEach(function(q, i){ g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.stroke(); }
  function rep(g, f){ for(var i = -1; i < 5; i++){ g.save(); g.translate(i*128 + [0,6,-4,3][(i + 4)%4], 0); f(g, i); g.restore(); } }
  function touring(g){ g.strokeStyle = '#111'; rep(g, function(g){ ln(g, 9, [[20,-4],[34,60],[40,92]]); ln(g, 9, [[20,516],[34,452],[40,420]]); g.strokeStyle = '#555'; ln(g, 3, [[84,-4],[98,60],[102,92]]); ln(g, 3, [[84,516],[98,452],[102,420]]); ln(g, 3, [[10,112],[50,198]]); ln(g, 3, [[74,112],[114,198]]); ln(g, 3, [[30,216],[64,296]]); ln(g, 3, [[94,216],[128,296]]); ln(g, 3, [[50,314],[10,400]]); ln(g, 3, [[114,314],[74,400]]); g.strokeStyle = '#111'; }); }
  function sport(g){ g.strokeStyle = '#101010'; rep(g, function(g){ g.lineCap = 'round'; ln(g, 11, [[6,-6],[22,70],[40,112]]); ln(g, 9, [[70,150],[96,210],[104,236]]); ln(g, 7, [[30,268],[58,340]]); ln(g, 10, [[96,376],[70,440],[62,518]]); g.strokeStyle = '#6a6a6a'; ln(g, 3, [[74,-6],[88,60]]); ln(g, 3, [[20,150],[44,220]]); ln(g, 3, [[30,380],[8,470]]); g.strokeStyle = '#101010'; }); }
  function rain(g){ g.strokeStyle = '#0e0e0e'; g.lineJoin = 'round'; rep(g, function(g){ g.lineCap = 'round'; ln(g, 13, [[-20,-6],[24,80],[78,170],[118,236]]); ln(g, 13, [[-20,518],[24,432],[78,342],[118,276]]); g.strokeStyle = '#5c5c5c'; ln(g, 4, [[44,-6],[76,64],[104,120]]); ln(g, 4, [[44,518],[76,448],[104,392]]); g.strokeStyle = '#0e0e0e'; }); }
  function track(g){ g.strokeStyle = '#0e0e0e'; rep(g, function(g, i){ g.lineCap = 'round'; if(i & 1) ln(g, 13, [[18,20],[60,120],[74,176]]); else ln(g, 13, [[70,492],[30,392],[16,336]]); ln(g, 8, [[92, 214],[110,298]]); }); }
  function terrain(g){ g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, 512, 512); rep(g, function(g){ var B = function(p){ g.beginPath(); p.forEach(function(q, i){ g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.closePath(); g.fillStyle = '#fff'; g.fill(); };
      B([[6,-6],[70,-6],[78,70],[60,108],[14,96]]); B([[84,-6],[122,-6],[126,60],[112,88],[88,82]]); B([[10,128],[70,140],[84,196],[40,232],[8,200]]); B([[82,118],[126,112],[134,170],[106,190],[92,176]]);
      B([[52,244],[108,206],[124,262],[108,304],[62,296]]); B([[-6,246],[36,258],[44,306],[10,322],[-12,300]]); B([[18,344],[74,318],[92,366],[70,402],[18,392]]); B([[104,322],[138,340],[134,392],[96,396],[92,376]]);
      B([[2,420],[56,412],[74,440],[68,518],[4,518]]); B([[84,424],[120,414],[126,452],[122,518],[82,518]]); g.strokeStyle = '#8a8a8a'; ln(g, 3, [[34,10],[42,30],[34,50],[42,72]]); ln(g, 3, [[28,156],[52,176],[46,206]]); ln(g, 3, [[74,250],[90,270],[82,290]]); ln(g, 3, [[34,356],[54,366],[50,390]]); ln(g, 3, [[30,440],[38,460],[30,486]]); }); }
  function winter(g){ g.strokeStyle = '#101010'; rep(g, function(g){ ln(g, 11, [[8,-6],[14,110]]); ln(g, 11, [[70,122],[84,250]]); ln(g, 11, [[70,390],[84,262]]); ln(g, 11, [[8,518],[14,402]]); g.strokeStyle = '#4c4c4c'; for(var k = 0; k < 4; k++) [[26,4,104],[26,408,508]].forEach(function(b){ var x = b[0] + k*26, p = []; for(var y = b[1], s = 0; y <= b[2]; y += 11, s++) p.push([x + (s & 1 ? 5 : -5), y]); ln(g, 2.6, p); });
      for(k = 0; k < 4; k++) [[92,130,250],[92,262,382]].forEach(function(b){ var x = b[0] + k*26, p = []; for(var y = b[1], s = 0; y <= b[2]; y += 11, s++) p.push([x + (s & 1 ? 5 : -5), y]); ln(g, 2.6, p); }); g.strokeStyle = '#101010'; }); }
  function canvas(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // 高度圖 → 法線圖。mx、my：一個像素幾公尺；dep：白到黑差幾公尺；wx：左右接得起來
  function normalFrom(src, mx, my, dep, wrapY){
    var w = src.width, h = src.height, s = src.getContext('2d', { willReadFrequently:true }).getImageData(0, 0, w, h).data, H = new Float32Array(w*h), o = canvas(w, h), x = o.getContext('2d'), im = x.createImageData(w, h), d = im.data;
    for(var i = 0; i < w*h; i++) H[i] = s[i*4]/255*dep;
    for(var y = 0; y < h; y++) for(var X = 0; X < w; X++){ var l = H[y*w + (X + w - 1)%w], r = H[y*w + (X + 1)%w], u = H[(wrapY ? (y + h - 1)%h : Math.max(0, y - 1))*w + X], b = H[(wrapY ? (y + 1)%h : Math.min(h - 1, y + 1))*w + X], a = (l - r)/(2*mx), c = (u - b)/(2*my), n = 1/Math.sqrt(a*a + c*c + 1), k = (y*w + X)*4; d[k] = (a*n*.5 + .5)*255; d[k+1] = (c*n*.5 + .5)*255; d[k+2] = (n*.5 + .5)*255; d[k+3] = 255; }
    x.putImageData(im, 0, 0); return o;
  }
  function tex(c, srgb, rx){ var t = new C.Tex(c); t.flipY = false; if(srgb) t.colorSpace = 'srgb'; t.wrapS = 1000; t.wrapT = 1001; t.repeat.set(rx || 1, 1); t.anisotropy = 8; t.needsUpdate = true; return t; }
  function treadMat(kind, D){
    var K = KINDS[kind], key = 'T' + kind; if(_mats[key]) return _mats[key];
    var h = canvas(512, 512), g = h.getContext('2d', { willReadFrequently:true }); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); K.draw(g);
    var pit = 2*Math.PI*D.Ro/K.N*4/512, wid = (D.out - D.inn)/512, col = canvas(512, 512), c = col.getContext('2d'); c.filter = 'blur(1.5px)'; c.drawImage(h, 0, 0); c.filter = 'none'; c.globalCompositeOperation = 'lighten'; c.fillStyle = '#3a3a3a'; c.fillRect(0, 0, 512, 512);
    var m = new C.Mat({ color:0xffffff, roughness:.93, metalness:0 }); m.name = 'gen_tread'; m.color.setRGB(.030, .030, .032); m.map = tex(col, false, K.N/4); m.normalMap = tex(normalFrom(h, pit, wid, .0045, false), false, K.N/4); if(m.normalScale) m.normalScale.set(.9, .9); return _mats[key] = m;
  }
  /* 胎壁：沿圓周攤平的一條，上面是靠胎面那側。字會重複兩次 */
  function wallMat(kind, D, wall){
    var K = KINDS[kind], key = ['W', kind, wall, D.size].join('|'); if(_mats[key]) return _mats[key];
    var W = 4096, H = 256, h = canvas(W, H), g = h.getContext('2d', { willReadFrequently:true }), col = canvas(W, H), c = col.getContext('2d'), i;
    g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    g.fillStyle = '#a4a4a4'; g.fillRect(0, 222, W, 7); g.fillRect(0, 26, W, 5); g.fillStyle = '#5e5e5e'; g.fillRect(0, 34, W, 3); g.fillRect(0, 214, W, 3);   // 防刮條、接近胎面的細環
    g.fillStyle = '#6c6c6c'; for(i = 0; i < 512; i++) g.fillRect(i*8, 4, 4, 16);   // 肩部的細齒紋
    if(kind === 5){ g.fillStyle = '#e8e8e8'; for(i = 0; i < 30; i++){ g.fillRect(i*W/30 + 12, 0, W/60, 58); g.fillRect(i*W/30 + 12 + W/60, 0, W/90, 34); } }
    var mm = (2*Math.PI*(D.R + (D.Ro - D.R)*.5))/W, rr = (D.Ro - D.R)/H, sx = rr/mm;   // 圓周方向一個像素比較長，字要壓回正常比例
    function text(x, s, y, px, w, bold, raise, paint){ if(x > W*.9) text(x - W, s, y, px, w, bold, raise, paint); [g, c].forEach(function(q, k){ if(k && !paint) return; q.save(); q.translate(x, y); q.scale(sx*w, 1); q.font = (bold ? '900 ' : '700 ') + px + 'px Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; if('letterSpacing' in q) q.letterSpacing = px*.07 + 'px'; q.fillStyle = k ? paint : raise; q.fillText(s, 0, 0); q.restore(); }); }
    var ink = { white:'#fff', yellow:'#fff' }[WALLS[wall]], big = kind === 5 ? 104 : 88;
    // 半圈排三段：品牌、花紋名、尺寸。先量字寬再平均分空隙；胎壁高的車（W202）字會比較寬，放不下就整組縮小
    function wide(s, px, w, bold){ g.font = (bold ? '900 ' : '700 ') + px + 'px Arial, sans-serif'; if('letterSpacing' in g) g.letterSpacing = px*.07 + 'px'; return g.measureText(s).width*sx*w; }
    var rows = function(f){ var a = wide('DREAM GARAGE', big*f, 1.12, true), b = wide(K.t, big*.86*f, 1.12, true), z = Math.max(wide(D.size, 46*f, 1.15, false), wide('TUBELESS  RADIAL', 24*f, 1.1, false)); return { a:a, b:b, z:z, gap:(W/2 - a - b - z)/3 }; };
    var fs = 1, L = rows(1); while(L.gap < 70 && fs > .6){ fs -= .04; L = rows(fs); } big *= fs; if('letterSpacing' in g) g.letterSpacing = '0px';
    var xa = L.a/2, xb = L.a + L.gap + L.b/2, xz = L.a + L.b + L.gap*2 + L.z/2, x1 = W*.25 - (L.a + L.gap + L.b)/2;   // 品牌＋花紋名對中，跟以前的位置差不多
    for(i = 0; i < 2; i++){ var x0 = x1 + W*.5*i; text(x0 + xa, 'DREAM GARAGE', 122, big, 1.12, true, '#f4f4f4', ink); text(x0 + xb, K.t, 122, big*.86, 1.12, true, '#f4f4f4', ink); text(x0 + xz, D.size, 160, 46*fs, 1.15, false, '#dcdcdc'); text(x0 + xz, 'TUBELESS  RADIAL', 104, 24*fs, 1.1, false, '#c8c8c8'); }
    var band = WALLS[wall], base = [.034, .034, .036], tint = { white:[.74,.73,.70], yellow:[.72,.46,.03], red:[.50,.012,.018], band:[.72,.70,.65] }[band];
    if(band === 'red' || band === 'band'){ var y0 = band === 'red' ? 176 : 96, y1 = band === 'red' ? 190 : 196; g.fillStyle = '#8e8e8e'; g.fillRect(0, y0, W, y1 - y0); }
    // 顏色圖：做成「橡膠黑」和「漆」兩色，材質顏色維持白
    var px = c.getImageData(0, 0, W, H), d = px.data, S = function(v){ return Math.round((v <= .0031308 ? v*12.92 : 1.055*Math.pow(v, 1/2.4) - .055)*255); }, B = base.map(S), P = (tint || base).map(S), rub = g.getImageData(0, 0, W, H).data;
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if(ink){ [0, 1].forEach(function(i){ var x0 = x1 + W*.5*i; [[x0 + xa, 'DREAM GARAGE', big], [x0 + xb, K.t, big*.86]].forEach(function(q){ c.save(); c.translate(q[0], 122); c.scale(sx*1.12, 1); c.font = '900 ' + q[2] + 'px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if('letterSpacing' in c) c.letterSpacing = q[2]*.07 + 'px'; c.fillStyle = '#fff'; c.fillText(q[1], 0, 0); c.restore(); }); }); }
    if(band === 'red' || band === 'band'){ c.fillStyle = '#fff'; c.fillRect(0, band === 'red' ? 176 : 96, W, band === 'red' ? 14 : 100); }
    var mk = c.getImageData(0, 0, W, H).data; for(i = 0; i < W*H; i++){ var a = mk[i*4]/255, sh = .8 + .2*Math.min(1, rub[i*4]/128) + (ink ? 0 : .24*Math.max(0, rub[i*4] - 168)/76);   // 黑色浮雕字比胎壁亮一點點，不然直的筆畫會消失（DREAM 看成 DREAV）
      for(var q = 0; q < 3; q++) d[i*4+q] = (B[q]*(1 - a) + P[q]*a)*sh; d[i*4+3] = 255; } c.putImageData(px, 0, 0);
    var m = new C.Mat({ color:0xffffff, roughness:.74, metalness:0 }); m.name = 'gen_wall'; m.map = tex(col, true); m.normalMap = tex(normalFrom(h, mm, rr, .0022, false), false); if(m.normalScale) m.normalScale.set(1, 1); return _mats[key] = m;
  }

  /* ---------- 形狀：剖面（橫向 x、半徑 r）轉一圈 ---------- */
  function profile(D, K){
    var R = D.R, Ro = D.Ro, b = D.out, inn = D.inn, H = Ro - R, sq = K.sq, P = [], q;
    // 控制點：胎唇（藏在輪圈唇邊後面）→ 胎壁最鼓的地方 → 胎肩
    var side = [ [-.016, R*.968], [-.0075, R*.985], [-.0030, R*.997], [.0006, R + .0035], [Math.max(.002, b*.80), R + Math.min(.013, H*.17)], [b, R + H*.40], [b - .0015, R + H*.60], [b - .006 + sq*.003, R + H*.78], [b - .013 + sq*.006, Ro - H*.105 + sq*H*.02], [b - .024 + sq*.009, Ro - .0045 + sq*.0015] ];
    var isd = [ [inn + .024 - sq*.009, Ro - .0045 + sq*.0015], [inn + .013 - sq*.006, Ro - H*.105 + sq*H*.02], [inn + .006, R + H*.78], [inn, R + H*.42], [inn + .006, R + H*.12], [inn + .016, R*1.0], [inn + .024, R*.965] ];
    function cap(x){ var u = (b - x)/.004 - .5, i = Math.floor(u), f = u - i, e = D.env; if(!e || i >= 15) return 9; i = Math.max(0, i); return Math.max(e[i], R + H*.55) + (e[i+1] - e[i])*Math.max(0, f) + .001; }
    for(q = 9; q > 5; q--) side[q][1] = Math.min(side[q][1], cap(side[q][0]), q < 9 ? side[q+1][1] - .004 : 9);
    function spline(p, n){ var o = []; for(var i = 0; i < p.length - 1; i++){ var a = p[Math.max(0, i-1)], c = p[i], d = p[i+1], e = p[Math.min(p.length-1, i+2)]; for(var k = 0; k < n; k++){ var t = k/n, t2 = t*t, t3 = t2*t; o.push([0,1].map(function(j){ return .5*(2*c[j] + (d[j]-a[j])*t + (2*a[j]-5*c[j]+4*d[j]-e[j])*t2 + (3*c[j]-a[j]-3*d[j]+e[j])*t3); })); } } o.push(p[p.length-1].slice()); return o; }
    var A = spline(side, 3), B = spline(isd, 2), x0 = A[A.length-1][0], x1 = B[0][0], mid = (x0 + x1)/2, half = (x0 - x1)/2, crown = Math.min(.0045, half*.045) , r = function(x){ var u = (x - mid)/half; return Math.min(cap(x), Ro - crown*u*u*u*u - (.0045 - .0015*sq - crown)*Math.pow(Math.abs(u), 12)); };
    A[A.length-1][1] = r(x0); B[0][1] = r(x1);
    var T = [[x0, r(x0), 0]], gw = K.gw/2, dep = .0065;   // 第三個值 1＝這裡是硬邊，要拆法線
    K.gr.slice().sort(function(a, c){ return c - a; }).forEach(function(u){ var x = mid + u*half; T.push([x + gw + .001, r(x + gw), 1], [x + gw - .0012, r(x) - dep, 1], [x - gw + .0012, r(x) - dep, 1], [x - gw - .001, r(x - gw), 1]); });
    T.push([x1, r(x1), 0]);
    var F = [T[0]]; for(var i = 1; i < T.length; i++){ var a = T[i-1], c = T[i], n = Math.max(1, Math.round(Math.abs(c[0]-a[0])/.022)); if(c[1] < Ro - .005 || a[1] < Ro - .005) n = 1; for(var k = 1; k < n; k++){ var xx = a[0] + (c[0]-a[0])*k/n; F.push([xx, r(xx), 0]); } F.push(c); }
    return { A:A, T:F, B:B, x0:b, x1:inn };
  }
  function build(D, kind, sg){
    var K = KINDS[kind], key = [kind, K.dir ? sg : 1, D.R, D.Ro, D.out, D.inn].concat(D.env).map(function(v){ return (+v).toFixed ? (+v).toFixed(4) : v; }).join('|'); if(_geo[key]) return _geo[key];
    var p = profile(D, K), seg = K.lug ? K.N*7 : 120, out = [];
    function strip(pts, tread){ var pos = [], nor = [], uv = [], idx = [], rows = [], n = pts.length, i, j;
      for(i = 0; i < n; i++){ var a = pts[Math.max(0, i-1)], c = pts[i], e = pts[Math.min(n-1, i+1)]; if(tread && c[2] && i > 0 && i < n-1){ rows.push([c, a, c]); rows.push([c, c, e]); } else rows.push([c, a, e]); }
      var tot = 0, acc = [0]; for(i = 1; i < rows.length; i++){ tot += Math.hypot(rows[i][0][0]-rows[i-1][0][0], rows[i][0][1]-rows[i-1][0][1]); acc.push(tot); }
      for(i = 0; i < rows.length; i++){ var q = rows[i], tx = q[2][0]-q[1][0], tr = q[2][1]-q[1][1], l = Math.hypot(tx, tr) || 1, nx = -tr/l, nr = tx/l; if(tread){ nx = -nx; nr = -nr; } else if(q[0][0] > (p.x0+p.x1)/2){ nx = -nx; nr = -nr; } else { nx = -nx; nr = -nr; }
        for(j = 0; j <= seg; j++){ var th = j/seg*Math.PI*2, x = q[0][0], r = q[0][1], cs = Math.cos(th), sn = Math.sin(th), NX = nx, NR = nr, NT = 0;
          if(K.lug && r > D.R + (D.Ro - D.R)*.74){ var f = (j%7)/7, w = Math.min(1, (r - D.R - (D.Ro - D.R)*.74)/((D.Ro - D.R)*.12)), edge = Math.min(1, Math.max(0, (Math.abs(x - (p.x0+p.x1)/2)/((p.x0-p.x1)/2) - .62)/.2)), low = f > .52 && f < .95; if(low){ r -= K.lug*w*edge; x -= Math.sign(x - (p.x0+p.x1)/2)*K.lug*.8*w*edge; } if(edge*w > .3 && (j%7 === 3 || j%7 === 4)){ NT = .5; } if(edge*w > .3 && (j%7 === 6 || j%7 === 0)) NT = -.5; }
          pos.push(x, r*cs, -r*sn); var L = Math.hypot(NX, NR, NT); nor.push(NX/L, (NR*cs - NT*sn)/L, (-NR*sn - NT*cs)/L);
          uv.push(tread ? (K.dir && sg < 0 ? 1 - j/seg : j/seg) : j/seg, tread ? (p.x0 - q[0][0])/(p.x0 - p.x1) : Math.min(1, Math.max(0, (D.Ro - q[0][1])/(D.Ro - D.R)))); } }
      for(i = 0; i < rows.length - 1; i++) for(j = 0; j < seg; j++){ var a0 = i*(seg+1) + j, b0 = a0 + 1, c0 = a0 + seg + 1, d0 = c0 + 1; idx.push(a0, b0, c0, b0, d0, c0); }
      var g = new C.Geo(); g.setAttribute('position', new C.BA(new Float32Array(pos), 3)); g.setAttribute('normal', new C.BA(new Float32Array(nor), 3)); g.setAttribute('uv', new C.BA(new Float32Array(uv), 2)); g.setIndex(new C.BA(new Uint32Array(idx), 1)); return g; }
    return _geo[key] = { wall:strip(p.A, false), tread:strip(p.T, true), inner:strip(p.B, false) };
  }

  /* ---------- 量車模原本的輪胎，順便做一份「拿掉輪胎」的網格 ---------- */
  function classify(host){ var c = CARS[activeCar], L = []; host.traverse(function(o){ if(!o.isMesh || !o.material || (o.userData && (o.userData.libRim || o.userData.optPart || o.userData.genTyre))) return; var inW = false, st = false; for(var p = o; p; p = p.parent){ if(p.name === 'WHEELS') inW = true; if(/^stock_rim_/.test(p.name) || (p.userData && (p.userData.libRim || p.userData.genTyre))) st = true; }
      if(!st && (/_tire_/.test(o.name) || (inW && !/disk|disc|calip|callip|brake/i.test(o.material.name) && o.material.name !== c.caliper && !(c.brakeX && o.material.name === c.brakeX.mat)))) L.push(o); }); return L; }
  function survey(host, fit){
    if(host.userData.tyreInfo) return host.userData.tyreInfo;
    host.updateMatrixWorld(true); var inv = host.matrixWorld.clone().invert(), U = fit.up, Ln = fit.ln, T = fit.lat, k = fit.k, W = fit.w.map(function(){ return { Ro:0, out:-1, inn:1 }; }), cut = [], list = classify(host), v = null;
    list.forEach(function(o){ var P = o.geometry.attributes.position, I = o.geometry.index, n = P.count, M = inv.clone().multiply(o.matrixWorld), wi = new Uint8Array(n), rr = new Float32Array(n), la = new Float32Array(n), i; v = v || o.position.clone();
      if(!C.on){ C.Mesh = base(o.constructor, 2); C.Obj = base(o.constructor, 1); C.Geo = base(o.geometry.constructor, 1); C.BA = base((I || P).constructor, 0); C.Mat = o.material.constructor; C.on = true; }
      for(i = 0; i < n; i++){ v.fromBufferAttribute(P, i).applyMatrix4(M); var q = [v.x, v.y, v.z], bd = 1e9; fit.w.forEach(function(w, j){ var d = Math.hypot(q[U]-w.c[U], q[Ln]-w.c[Ln], (q[T]-w.o)*.5); if(d < bd){ bd = d; wi[i] = j; } }); var w = fit.w[wi[i]]; rr[i] = Math.hypot(q[U]-w.c[U], q[Ln]-w.c[Ln])/k; la[i] = (q[T]-w.o)*w.s/k; }
      var m = I ? I.count : n, keep = [], tri = [], hit = 0; for(i = 0; i < m; i += 3){ var a = I ? I.getX(i) : i, b = I ? I.getX(i+1) : i+1, c = I ? I.getX(i+2) : i+2, R = fit.w[wi[a]].R, mx = Math.max(rr[a], rr[b], rr[c]), mn = Math.min(rr[a], rr[b], rr[c]);
        if(mx < R*1.75 && (mx > R*1.02 || mn > R*.87)){ hit++; tri.push(a, b, c); [a, b, c].forEach(function(z){ var S = W[wi[z]]; if(rr[z] > S.Ro) S.Ro = rr[z]; if(rr[z] > R*1.06){ if(la[z] > S.out) S.out = la[z]; if(la[z] < S.inn) S.inn = la[z]; } }); } else keep.push(a, b, c); }
      if(hit) cut.push({ o:o, keep:keep, wi:wi, rr:rr, la:la, tri:tri }); });
    // 胎肩有多圓：從最外側往內每 4 mm 一格，記原本輪胎在那裡的最大半徑（沿三角形的邊取樣）。新輪胎不能比它方，不然降車身時會碰到葉子板
    W.forEach(function(S){ S.env = new Array(16).fill(0); });
    cut.forEach(function(c){ var t = c.tri; for(var i = 0; i < t.length; i += 3) for(var e = 0; e < 3; e++){ var a = t[i+e], b = t[i+(e+1)%3], S = W[c.wi[a]]; if(c.wi[a] !== c.wi[b]) continue; for(var s = 0; s <= 12; s++){ var f = s/12, d = Math.floor((S.out - c.la[a]*(1-f) - c.la[b]*f)/.004), r = c.rr[a]*(1-f) + c.rr[b]*f; if(d >= 0 && d < 16 && r > S.env[d]) S.env[d] = r; } } delete c.wi; delete c.rr; delete c.la; delete c.tri; });
    W.forEach(function(S){ for(var i = 1; i < 16; i++) S.env[i] = Math.max(S.env[i], S.env[i-1]); });
    return host.userData.tyreInfo = { W:W, cut:cut };
  }
  function restore(host){ var S = host.userData.tyreInfo; if(S) S.cut.forEach(function(c){ if(c.g0) c.o.geometry = c.g0; }); var rm = []; host.traverse(function(o){ if(o.userData && o.userData.genTyre && !(o.parent && o.parent.userData.genTyre)) rm.push(o); }); rm.forEach(function(o){ o.parent.remove(o); }); }
  function hide(S){ S.cut.forEach(function(c){ if(!c.g0){ c.g0 = c.o.geometry; c.g1 = c.g0.clone(); c.g1.setIndex(new C.BA(new Uint32Array(c.keep.length ? c.keep : [0,0,0]), 1)); } c.o.geometry = c.g1; }); }   // 不能用 visible=false：Mustang 的原廠輪圈是掛在輪胎網格底下的
  function sizeText(R, Ro, W){ var inch = Math.round((R - .0175)*2/.0254), w = Math.round((W*1000 - 5)/10)*10 + 5, as = Math.round((Ro - inch*.0127)*1000/w*100/5)*5; return w + '/' + as + ' R' + inch; }
  window.tyreSizeText = function(){ var h = mvScene() && mvScene()._model, f = activeCar >= 0 && WHEEL_FIT[CARS[activeCar].file]; if(!h || !f || !C.on) return ''; var S = survey(h, f), a = S.W[2]; return sizeText(f.w[2].R + rimPlus(), a.Ro, a.out - a.inn); };

  /* 換上的輪圈，輪心比原廠深的時候，車子自己的輪轂、螺絲會從輪圈中間凸出來。把跑到輪面前面的那幾片拿掉（換回原廠會還原）。
     info.f＝新輪圈每一圈半徑的輪面深度；中心區以外的煞車另外由 shiftBrakes 往內移 */
  window.trimHubs = function(host, fit, info, plus){
    var T = host.userData.hubTrim; if(T){ T.forEach(function(t){ if(t.o.geometry === t.g1) t.o.geometry = t.g0; }); delete host.userData.hubTrim; } if(!info || !info.f) return;
    var c0 = CARS[activeCar], bm = brakeMeshes(host), L = bm.slice(), v = null, inv, out = []; classify(host).forEach(function(o){ if(L.indexOf(o) < 0) L.push(o); }); if(c0.hubX) host.traverse(function(o){ if(o.isMesh && c0.hubX.test(o.name) && L.indexOf(o) < 0) L.push(o); }); host.updateMatrixWorld(true); inv = host.matrixWorld.clone().invert(); survey(host, fit); if(!C.on) return;
    // 輪面深度取左右各一圈的最大值，輪輻斜面才不會漏掉；中心 92 公釐內再看整個輪轂面最深的地方（AR39 的中心蓋和輪面之間有空隙，看得到後面）
    var fm = info.f.map(function(x, i){ return Math.max(info.f[Math.max(0, i-1)] || 0, x || 0, info.f[Math.min(19, i+1)] || 0); }), hub = function(R){ var m = 0; for(var i = 0; i <= Math.min(19, Math.floor(.092/R*20)); i++) m = Math.max(m, info.f[i] || 0); return m*R/info.R + .014; };
    L.forEach(function(o){ var g = o.geometry, P = g.attributes.position, I = g.index, M = inv.clone().multiply(o.matrixWorld), n = P.count, bad = new Uint8Array(n), rr = new Float32Array(n), i, brake = bm.indexOf(o) >= 0; v = v || o.position.clone();
      for(i = 0; i < n; i++){ v.fromBufferAttribute(P, i).applyMatrix4(M); var q = [v.x, v.y, v.z], bd = 1e9, w = null; fit.w.forEach(function(x){ var d = Math.hypot(q[fit.up]-x.c[fit.up], q[fit.ln]-x.c[fit.ln], (q[fit.lat]-x.o)*.5); if(d < bd){ bd = d; w = x; } });
        var r = Math.hypot(q[fit.up]-w.c[fit.up], q[fit.ln]-w.c[fit.ln])/fit.k, lat = (q[fit.lat]-w.o)*w.s/fit.k, R = w.R + plus; rr[i] = r; if(r < (brake ? .092 : R*.92) && -lat < (r < .092 ? Math.max((info.f[Math.floor(r/R*20)] || 0)*R/info.R + .045, hub(R)) : fm[Math.min(19, Math.floor(r/R*20))]*R/info.R + .006)) bad[i] = 1; }
      var m = I ? I.count : n, keep = [], hit = 0; for(i = 0; i < m; i += 3){ var a = I ? I.getX(i) : i, b = I ? I.getX(i+1) : i+1, c = I ? I.getX(i+2) : i+2; if((bad[a] || bad[b] || bad[c]) && (!brake || Math.max(rr[a], rr[b], rr[c]) < .098)) hit++; else keep.push(a, b, c); }
      if(!hit) return; var g1 = g.clone(); g1.setIndex(new C.BA(new Uint32Array(keep.length ? keep : [0,0,0]), 1)); o.geometry = g1; out.push({ o:o, g0:g, g1:g1 }); });
    host.userData.hubTrim = out;
  };

  /* 換上的輪圈，筒身比這台車的輪胎寬的時候，會從輪胎內側伸出來（CX-5 配 TE37 最明顯）。超過輪胎內緣的頂點收回到胎唇裡面 8 公釐 */
  window.clampRims = function(host, fit){
    var S = survey(host, fit), v = null; if(!C.on) return; host.updateMatrixWorld(true);
    host.children.forEach(function(r){ var a = r.userData && r.userData.rimAt; if(!a) return; var lim = (S.W[a.i].inn + .008)/a.sX, inv = r.matrixWorld.clone().invert();
      r.traverse(function(o){ if(!o.isMesh) return; var M = inv.clone().multiply(o.matrixWorld), g = o.geometry, P = g.attributes.position, n = P.count, A = null, B = null, i; v = v || o.position.clone();
        for(i = 0; i < n; i++){ v.fromBufferAttribute(P, i).applyMatrix4(M); if(v.x >= lim) continue; if(!A){ A = new Float32Array(n*3); for(var q = 0; q < n; q++){ A[3*q] = P.getX(q); A[3*q+1] = P.getY(q); A[3*q+2] = P.getZ(q); } B = M.clone().invert(); } v.x = lim; v.applyMatrix4(B); A[3*i] = v.x; A[3*i+1] = v.y; A[3*i+2] = v.z; }
        if(A){ o.geometry = g.clone(); o.geometry.setAttribute('position', new C.BA(A, 3)); } }); });
  };

  /* 現在該不該換：自己選了輪胎、換了輪圈造型或尺寸（原本的輪胎跟新輪圈的唇邊對不起來）、或這台車原本的輪胎太粗 */
  window.tyreKind = function(){ var t = optGet('tyre'); return t || (optGet('wall') || state.rim || rimPlus() || ALWAYS[carKey()] ? 1 : 0); };
  window.applyTyres = function(host, fit){
    var kind = tyreKind(), wall = optGet('wall') || 0; if(!kind){ restore(host); return; }
    var S = survey(host, fit); if(!C.on) return; if(!C.Tex){ var tx = null; host.traverse(function(o){ var m = o.isMesh && o.material; if(!tx && m) tx = m.map || m.normalMap; }); tx = tx || mvScene().environment; if(!tx) return; C.Tex = base(tx.constructor, 1); }   // Macan 的模型一張貼圖都沒有，改從環境光拿
    restore(host); hide(S); var add = rimPlus();
    fit.w.forEach(function(w, i){ var q = S.W[i], r4 = function(v){ return Math.round(v*2000)/2000; }, D = { R:w.R + add, Ro:q.Ro, out:r4(Math.min(.012, Math.max(.003, q.out))), inn:r4(Math.max(q.inn, -.31)), env:q.env.map(r4) }; D.R = Math.round(D.R*2000)/2000; D.size = sizeText(D.R, D.Ro, q.out - q.inn);
      var E = function(ax, sg){ var e = [0,0,0]; e[ax] = sg; return e; }, X = E(fit.lat, w.s), Y = E(fit.up, 1), Z = E(fit.ln, w.s); if(det3(X, Y, Z) < 0) Z = Z.map(function(a){ return -a; });
      var G = build(D, kind, w.s), k = fit.k, t = w.c.slice(); t[fit.lat] = w.o; var root = new C.Obj(); root.name = 'gen_tyre_' + i; root.userData.genTyre = true; root.matrixAutoUpdate = false;
      root.matrix.fromArray([X[0]*k, X[1]*k, X[2]*k, 0, Y[0]*k, Y[1]*k, Y[2]*k, 0, Z[0]*k, Z[1]*k, Z[2]*k, 0, t[0], t[1], t[2], 1]); root.matrixWorldNeedsUpdate = true;
      var wm = wallMat(kind, D, wall), tm = treadMat(kind, D); [[G.wall, wm], [G.tread, tm], [G.inner, wallMat(kind, D, 0)]].forEach(function(p, j){ var m = new C.Mesh(p[0], p[1]); m.name = 'gen_tyre_' + i + '_' + j; m.userData.genTyre = true; m.castShadow = true; root.add(m); }); host.add(root); });
  };
})();
