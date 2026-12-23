/* 車款頁（2026-12-23）：換車色、引擎聲、捲過頁首後的橫條 */
(function(){
  var B = document.body.dataset, side = document.getElementById('side'), front = document.getElementById('front'), nameEl = document.getElementById('sw-name'), dimS = document.getElementById('dim-side'), dimF = document.getElementById('dim-front'), H1 = document.querySelector('h1').textContent;
  var sws = [].slice.call(document.querySelectorAll('.sw')), links = [].slice.call(document.querySelectorAll('a[data-cfg]')), want = 'h';
  function src(v, k){ return 'img/' + B.key + '-' + v + '-' + k + '.webp?v=' + B.v; }
  function pre(k){ new Image().src = src('side', k); }
  function pick(b){
    var k = b.dataset.k; if(k === want) return; want = k;
    sws.forEach(function(s){ s.setAttribute('aria-pressed', s === b); }); nameEl.textContent = b.dataset.n;
    links.forEach(function(a){ var u = new URL(a.href); u.searchParams.set('ext', b.dataset.ext); a.href = u.href; });   // 選到的顏色一路帶進配置器
    var im = new Image(); im.width = 1800; im.height = 750; im.alt = H1 + ' 正側面，' + b.dataset.n; im.className = 'new'; im.src = src('side', k);
    var show = function(){ if(want !== k) return;       // 連點好幾個顏色：只換最後點的那個
      dimS.src = im.src; side.appendChild(im); setTimeout(function(){ while(side.children.length > 1 && side.lastChild === im) side.removeChild(side.firstChild); }, 800); };
    (im.decode ? im.decode() : Promise.resolve()).then(show, function(){ if(im.complete && im.naturalWidth) return show();
      if(want === k){ want = ''; nameEl.textContent = b.dataset.n + '（圖沒載到，再點一次）'; } });      // 車還是上一個顏色，不能假裝換好了；清掉 want 才點得動第二次
    var f = new Image(); f.onload = function(){ if(want === k) front.src = dimF.src = f.src; }; f.src = src('front', k);
  }
  sws.forEach(function(b){ b.addEventListener('click', function(){ pick(b); }); b.addEventListener('pointerenter', function(){ pre(b.dataset.k); }); });

  /* 近一點看：按鈕一次捲一整排看得到的張數；滑鼠拖、觸控、鍵盤 Tab 都走瀏覽器自己的捲動 */
  var row = document.getElementById('hl'), prev = document.getElementById('hl-prev'), next = document.getElementById('hl-next');
  function ends(){ var m = row.scrollWidth - row.clientWidth; prev.disabled = row.scrollLeft < 4; next.disabled = row.scrollLeft > m - 4; prev.parentNode.hidden = m < 8; }
  function go(d){ var c = row.children, st = c[1].offsetLeft - c[0].offsetLeft, pad = parseFloat(getComputedStyle(row).paddingLeft), n = Math.max(1, Math.floor((row.clientWidth - pad) / st)); row.scrollBy({ left:d * n * st, behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  prev.addEventListener('click', function(){ go(-1); }); next.addEventListener('click', function(){ go(1); });
  row.addEventListener('scroll', ends, { passive:true }); addEventListener('resize', ends); ends();

  var play = document.getElementById('play'), on = document.getElementById('wv-on'), au = null, raf = 0;
  function draw(){ on.style.setProperty('--p', (au && au.duration ? au.currentTime / au.duration * 100 : 0).toFixed(2) + '%'); if(au && !au.paused) raf = requestAnimationFrame(draw); }
  function off(){ play.setAttribute('aria-pressed', 'false'); play.setAttribute('aria-label', '播放引擎聲'); cancelAnimationFrame(raf); }
  play.setAttribute('aria-pressed', 'false');
  play.addEventListener('click', function(){
    if(!au){ au = new Audio(play.dataset.src); au.volume = .8; au.addEventListener('pause', off); au.addEventListener('ended', function(){ off(); on.style.setProperty('--p', '0%'); }); }
    if(!au.paused){ au.pause(); return; }
    au.play().then(function(){ play.setAttribute('aria-pressed', 'true'); play.setAttribute('aria-label', '停止引擎聲'); draw(); }, off);
  });

  var bar = document.getElementById('bar');
  new IntersectionObserver(function(e){ var s = !e[0].isIntersecting; bar.classList.toggle('on', s); bar.inert = !s; }, { rootMargin:'-60px 0px 0px' }).observe(document.getElementById('hero'));
})();
