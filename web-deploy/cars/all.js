/* 車款總覽（2026-12-23）：車型篩選、排序、規格比較。比較的車寫在網址 ?vs=a,b,c，可以直接分享 */
(function(){
  var CARS = window.DG_CARS, grid = document.getElementById('grid'), items = [].slice.call(grid.children), base = items.slice();
  var types = [].slice.call(document.querySelectorAll('[data-type][aria-pressed]')), sort = document.getElementById('sort'), type = '';
  function lay(){
    var k = sort.value, list = base.slice();
    if(k) list.sort(function(a, b){ var x = +a.dataset[k] || 0, y = +b.dataset[k] || 0; return k === 'hp' ? y - x : (x || 99) - (y || 99); });
    var go = function(){ list.forEach(function(li){ li.hidden = !!type && li.dataset.type !== type; grid.appendChild(li); }); };
    if(document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) document.startViewTransition(go); else go();
  }
  types.forEach(function(b){ b.addEventListener('click', function(){ type = b.dataset.type; types.forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); lay(); }); });
  sort.addEventListener('change', lay); if(sort.value) lay();     // 按上一頁回來時，瀏覽器會記得選過的排序

  var box = document.getElementById('cmp'), by = function(id){ return CARS.filter(function(c){ return c.id === id; })[0]; };
  var vs = (new URLSearchParams(location.search).get('vs') || '').split(',').map(by).filter(Boolean);
  vs = vs.filter(function(c, i){ return vs.indexOf(c) === i; }).slice(0, 3);
  ['w202', 'amg-gt63', 'mx5'].map(by).forEach(function(c){ if(vs.length < 3 && vs.indexOf(c) < 0) vs.push(c); });
  var ROWS = ['年份', '引擎', '馬力', '0–100 km/h', '車重', '變速', '驅動'], MAX = Math.max.apply(null, CARS.map(function(c){ return c.len; }));
  var val = function(c, k){ var r = c.specs.filter(function(s){ return s[0] === k; })[0]; return r ? r[1] : '未列'; };
  function cell(tag, i, h){ return '<' + tag + (i === 2 ? ' class="c3"' : '') + '>' + h + '</' + tag + '>'; }
  function render(){
    var rows = ROWS.filter(function(k){ return vs.filter(function(c){ return val(c, k) !== '未列'; }).length > 1; });
    box.innerHTML = '<table><colgroup><col class="lb"><col><col><col class="c3"></colgroup><thead><tr><th scope="col"><span class="vh">項目</span></th>' + vs.map(function(c, i){
      return cell('th', i, '<span class="sz"><img src="img/' + c.key + '-side-sm.webp?v=1" width="840" height="350" alt="" style="--l:' + (c.len / MAX * 100).toFixed(1) + '"></span><select data-i="' + i + '" aria-label="第 ' + (i + 1) + ' 台">'
        + CARS.map(function(o){ return '<option value="' + o.id + '"' + (o === c ? ' selected' : '') + '>' + o.full + '</option>'; }).join('') + '</select>'); }).join('') + '</tr></thead><tbody>'
      + rows.map(function(k){ return '<tr><th scope="row">' + k + '</th>' + vs.map(function(c, i){ return cell('td', i, val(c, k)); }).join('') + '</tr>'; }).join('')
      + '<tr><th scope="row">車型</th>' + vs.map(function(c, i){ return cell('td', i, c.body); }).join('') + '</tr><tr><th scope="row">模型尺寸</th>' + vs.map(function(c, i){ return cell('td', i, c.dim); }).join('') + '</tr>'
      + '<tr><th scope="row"><span class="vh">介紹</span></th>' + vs.map(function(c, i){ return cell('td', i, '<a class="btn alt" href="' + c.id + '.html">看介紹</a>'); }).join('') + '</tr></tbody></table>';
  }
  box.addEventListener('change', function(e){ var i = +e.target.dataset.i, c = by(e.target.value), j = vs.indexOf(c); if(j >= 0) vs[j] = vs[i]; vs[i] = c; render();   // 選到別欄那台就兩欄對調
    box.querySelector('select[data-i="' + i + '"]').focus();
    var u = new URL(location.href); u.searchParams.set('vs', vs.map(function(c){ return c.id; }).join(',')); history.replaceState(null, '', u.pathname + '?vs=' + u.searchParams.get('vs') + '#compare'); });
  render();
})();
