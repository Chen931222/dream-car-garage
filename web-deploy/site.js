/* 全站共用選單（2026-12-23）。頁面放一顆 <button data-menu>，按了就打開；九台車的資料在 site-data.js（tools/build_cars_v1.mjs 產生）。
   第一次按才建立內容，圖也是那時候才載。 */
(function(){
  var ROOT = new URL('.', document.currentScript.src).href, V = (document.currentScript.src.match(/\?v=(\w+)/) || ['', '1'])[1];
  var CARS = window.DG_CARS || [], dlg = null, opener = null;
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var PAGES = [['', '360° 轉盤首頁'], ['cars/', '九台車'], ['garage.html', '配置器'], ['wheels.html', '輪圈圖鑑'], ['intro.html', '功能導覽'], ['sources.html', '來源與授權']];
  function norm(u){ return new URL(u, location.href).pathname.replace(/(index)?(\.html)?$/, '').replace(/\/$/, ''); }
  function here(u){ return norm(u) === norm(location.href) ? ' aria-current="page"' : ''; }
  function img(k){ return ROOT + 'cars/img/' + k + '-side-sm.webp?v=' + V; }
  function lastCar(){   // 上次在配置器裡調到一半的那台（配置器自己存在這台裝置的瀏覽器裡）
    try{ var s = JSON.parse(localStorage.getItem('dg-cfg') || 'null'); if(!s) return null;
      return CARS.filter(function(c, i){ return c.id === s.car || i === s.car; })[0] || null; }catch(e){ return null; }
  }
  function build(){
    dlg = document.createElement('dialog'); dlg.className = 'sm'; dlg.id = 'site-menu'; dlg.setAttribute('aria-label', '選單');
    var last = lastCar();
    dlg.innerHTML = '<div class="sm-side"><button type="button" class="sm-close" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>關閉</button>'
      + '<nav aria-label="全站"><ul class="sm-nav">' + PAGES.map(function(p){ return '<li><a href="' + ROOT + p[0] + '"' + here(ROOT + p[0]) + '>' + p[1] + ARROW + '</a></li>'; }).join('') + '</ul></nav>'
      + (last ? '<a class="sm-last" href="' + ROOT + 'garage.html?resume=1"><span class="box"><img src="' + img(last.key) + '" width="840" height="350" alt=""><b>繼續上次的配置</b><small>' + last.full + '</small></span></a>' : '') + '</div>'
      + '<nav class="sm-cars" aria-label="九台車"><h2>九台車</h2><ul>' + CARS.map(function(c){
          var u = ROOT + 'cars/' + c.id + '.html';
          return '<li><a href="' + u + '"' + here(u) + '><span><span class="n">' + c.full + '</span><span class="t">' + c.title + '</span></span><img src="' + img(c.key) + '" width="840" height="350" alt=""></a></li>'; }).join('') + '</ul></nav>';
    document.body.appendChild(dlg);
    dlg.querySelector('.sm-close').onclick = shut;
    dlg.addEventListener('cancel', function(e){ e.preventDefault(); shut(); });                    // Esc
    // 收尾放在 close：連按兩下 Esc 時，瀏覽器會自己把 dialog 關掉、不經過 shut()
    dlg.addEventListener('close', function(){ document.documentElement.classList.remove('sm-open'); if(opener){ opener.setAttribute('aria-expanded', 'false'); opener.focus(); } });
    dlg.addEventListener('click', function(e){ if(e.target === dlg && e.clientX > dlg.getBoundingClientRect().right) shut(); });   // 點外面
    // 首頁、導覽頁的滾輪／方向鍵是換車、換幕：選單開著時不要傳出去
    ['wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointermove', 'pointerup', 'keydown'].forEach(function(t){ dlg.addEventListener(t, function(e){ e.stopPropagation(); }, { passive:true }); });
  }
  function open(b){ if(dlg) dlg.remove(); build(); opener = b; dlg.showModal(); document.documentElement.classList.add('sm-open'); b.setAttribute('aria-expanded', 'true'); }
  function shut(){
    if(!dlg || !dlg.open || dlg.classList.contains('closing')) return;
    dlg.classList.add('closing');
    var d = dlg, done = function(){ if(d.open) d.close(); };
    if(matchMedia('(prefers-reduced-motion:reduce)').matches) done(); else { dlg.addEventListener('animationend', done, { once:true }); setTimeout(done, 400); }
  }
  [].forEach.call(document.querySelectorAll('[data-menu]'), function(b){
    b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function(){ open(b); });
  });
  // 從別頁按「上一頁」回來時，瀏覽器可能把打開的選單一起還原
  addEventListener('pageshow', function(e){ if(e.persisted && dlg && dlg.open){ dlg.close(); document.documentElement.classList.remove('sm-open'); } });
})();

/* 換頁動畫只用在車款頁之間；去配置器、首頁那些沒開動畫的頁面就直接換，不然瀏覽器會中途取消並報錯 */
addEventListener('pageswap', function(e){
  var t = e.viewTransition, a = e.activation; if(!t) return;
  if(a && a.entry && /\/cars\//.test(new URL(a.entry.url).pathname)) return;
  t.ready.catch(function(){}); t.finished.catch(function(){}); t.skipTransition();
});
