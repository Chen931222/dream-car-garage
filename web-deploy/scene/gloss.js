/* 車漆光澤（2026-12-23）：讓配置器裡的車接近車款頁那些 Blender 照片。只改「怎麼畫」，不改模型、不改車色數值。
   1. 透明漆層：模型材質如果是 glTF 的基本款（W202、MX-5、Macan、X5、AMG、CX-5 的車漆都是），three.js 會忽略 clearcoat，
      setClearcoatFactor 設了也沒畫出來。這裡把數值接回去。
   2. 反光照位置取：原本反光圖當成無限遠，整片車身映到同一塊；改成從車身那一點看出去，打到棚裡哪面牆就取哪裡，燈條才會順著車身走。
   3. 車底：反光打到車子正下方的地板時變暗（真的車會擋住自己的光），下緣和輪胎才壓得住。
   4. 車內：從外面看時，內裝只吃到一部分的光；坐進車裡時暗棚、白棚換回原本的車內光源（SCENES 的 ivEnv），照原樣打光。
   SCENES 有寫 rm（棚的半寬、高、半長，公尺；反光圖是站在 1 公尺高拍的）的場景才開 2、3。
   反光圖：tools/build_env_v1.py（暗棚、白棚）、dream-garage-studio/garage（車庫）。
   用到 garage.html 的 mv、CARS、SCENES、state、activeCar、mvScene、bareName、interiorView。 */
(function(){
  var U = null, probe = null, done = false;

  var FRAG = [
    '#ifdef USE_ENVMAP',
    'uniform mat4 gW; uniform vec3 gB; uniform vec2 gC; uniform float gA, gP; varying vec3 vGW;',
    'vec3 getIBLIrradiance(const in vec3 normal){',
    ' vec3 n = inverseTransformDirection(normal, viewMatrix);',
    ' if(gB.y <= 0.) return PI * textureCubeUV(envMap, envMapRotation * n, 1.).rgb * envMapIntensity * gA;',
    ' n = normalize(mat3(gW) * n); float h = (gW * vec4(vGW, 1.)).y;',
    ' float ao = (1. - .75 * clamp(-n.y, 0., 1.)) * mix(.62, 1., smoothstep(0., .6, h + .6 * max(n.y, 0.)));',
    ' return PI * textureCubeUV(envMap, n, 1.).rgb * envMapIntensity * gA * ao;',
    '}',
    'vec3 getIBLRadiance(const in vec3 viewDir, const in vec3 normal, const in float roughness){',
    ' vec3 r = reflect(-viewDir, normal); r = normalize(mix(r, normal, roughness * roughness)); r = inverseTransformDirection(r, viewMatrix);',
    ' if(gB.y <= 0.) return textureCubeUV(envMap, envMapRotation * r, roughness).rgb * envMapIntensity * gA;',
    ' vec3 p = (gW * vec4(vGW, 1.)).xyz; r = normalize(mat3(gW) * r); r += vec3(lessThan(abs(r), vec3(1e-4))) * 2e-4;',
    ' vec3 t = max((gB - p) / r, (vec3(-gB.x, 0., -gB.z) - p) / r); vec3 q = p + r * max(min(min(t.x, t.y), t.z), 0.);',
    ' vec3 c = textureCubeUV(envMap, q - vec3(0., 1., 0.), roughness).rgb;',
    ' if(r.y < 0.){ vec2 d = abs(q.xz) - gC; float k = length(max(d, 0.)) + min(max(d.x, d.y), 0.), w = roughness * .7, fl = 1. - smoothstep(0., .35, q.y); c *= mix(1., mix(.1, 1., smoothstep(-.35 - w, .2 + w, k)), fl); }',
    ' return c * envMapIntensity * gA;',
    '}',
    '#ifdef USE_ANISOTROPY',
    'vec3 getIBLAnisotropyRadiance(const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy){',
    ' vec3 b = normalize(cross(cross(bitangent, viewDir), bitangent)); b = normalize(mix(b, normal, pow2(pow2(1. - anisotropy * (1. - roughness))))); return getIBLRadiance(viewDir, b, roughness);',
    '}',
    '#endif',
    '#endif'].join('\n');

  // 有些模型零件的面是反著捲的（Mustang 一側的卡鉗）：雙面材質會把它的法線翻進車裡，看起來發灰。法線跟看到的那一面明顯相反就翻回來
  var FLIP = '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n { vec3 gF = cross(dFdx(vViewPosition), dFdy(vViewPosition)); if(dot(gF, vViewPosition) < 0.) gF = - gF; if(dot(normal, gF) < - .3 * length(gF)){ normal = - normal; nonPerturbedNormal = normal; } }\n#endif';

  // 車漆質感：金屬漆正面亮、側面暗；珍珠漆蓋一層淡淡的白色珠光，側面微微偏冷；車色越淺蓋越多（li），不然白車跟亮面分不出來。沒有這段的話，漆層畫出來以後亮面、金屬、珍珠看起來幾乎一樣。
  // 哪些材質要套：現在選的質感有 fx、而且金屬度跟它一樣的（車身、車頂、條紋、同色後照鏡、同色輪圈都是照抄車身數值，會一起跟）
  var FX = '#include <lights_physical_fragment>\n#ifdef USE_ENVMAP\n if(gP > .5){ float gN = 1. - saturate(dot(normal, normalize(vViewPosition)));\n  if(gP < 1.5){ float k = mix(1.3, .42, smoothstep(.02, .72, gN)); material.diffuseColor *= k; material.specularColor *= k; }\n  else { float w = smoothstep(.1, .7, gN); vec3 pc = mix(vec3(1., .95, .88), vec3(.66, .78, 1.), w); float lm = dot(material.diffuseColor + material.specularColor, vec3(.3333)), lt = smoothstep(.16, .42, lm), li = lm * lm * .42 + .3 * lt; pc = mix(pc, mix(vec3(1.04, .95, .87), vec3(.72, .86, 1.08), w) * lm * 1.12, lt); material.diffuseColor = mix(material.diffuseColor, pc * .5, .008 + .01 * w); material.specularColor = mix(material.specularColor, pc, .018 + .06 * w + li); } }\n#endif';
  function fx(m){ var f = typeof FINISHES !== 'undefined' && FINISHES[state.finish]; return f && f.fx && m.clearcoat > 0 && Math.abs(m.metalness - f.metal) < 1e-4 ? f.fx : 0; }

  function link(m, sh){
    if(!m.isMeshStandardMaterial || sh.fragmentShader.indexOf('#include <envmap_physical_pars_fragment>') < 0) return;
    if(!m.isMeshPhysicalMaterial && sh.uniforms.clearcoat) ['clearcoat','clearcoatRoughness'].forEach(function(k){
      Object.defineProperty(sh.uniforms[k], 'value', { get:function(){ return m[k] || 0; }, set:function(){}, configurable:true }); });
    sh.uniforms.gW = U.gW; sh.uniforms.gB = U.gB; sh.uniforms.gC = U.gC;
    sh.uniforms.gA = {}; Object.defineProperty(sh.uniforms.gA, 'value', { get:function(){ return typeof interiorView !== 'undefined' && interiorView ? (m.userData.gG ? .15 : 1) : m.userData.gA || 1; }, set:function(){} });
    sh.uniforms.gP = {}; Object.defineProperty(sh.uniforms.gP, 'value', { get:function(){ return fx(m); }, set:function(){} });
    sh.vertexShader = 'varying vec3 vGW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_physical_pars_fragment>', FRAG).replace('#include <normal_fragment_begin>', FLIP).replace('#include <lights_physical_fragment>', FX);
  }

  // 改的是 three.js 材質的共同原型：之後才掛上去的輪圈、改裝件不用另外處理。地板那種自己有 onBeforeCompile 的不受影響
  function install(root){
    var mat = null; root.traverse(function(o){ if(!mat && o.isMesh && o.material && o.material.isMeshStandardMaterial) mat = o.material; }); if(!mat) return false;
    var P = Object.getPrototypeOf(mat); while(P && !Object.prototype.hasOwnProperty.call(P, 'onBeforeCompile')) P = Object.getPrototypeOf(P); if(!P) return false;
    var M4 = root.matrixWorld.constructor, V3 = root.position.constructor; U = { gW:{ value:new M4() }, gB:{ value:new V3(0,0,0) }, gC:{ value:{ x:1, y:2.3 } } };
    P.onBeforeCompile = function(sh){ link(this, sh); };
    return done = true;
  }

  // 車的座標：原點在車底中心、-z 是車頭（跟車庫場景同一套算法）
  function place(){
    var sc = mvScene(); if(!sc || !sc._model || !mv.loaded) return;
    if(!done && !install(sc._model)) return;
    var iv = (activeCar >= 0 && CARS[activeCar].iv) || { axis:'z', fwd:1 }, fx = iv.axis === 'x' ? iv.fwd : 0, fz = iv.axis === 'x' ? 0 : iv.fwd, c = mv.getBoundingBoxCenter(), d = mv.getDimensions(), L = Math.max(d.x, d.z), k = L > 3 && L < 7 ? 1 : L / 4.6;
    if(!probe){ probe = new sc.target.constructor(); var up = probe.updateMatrixWorld; probe.updateMatrixWorld = function(f){ up.call(this, f); if(U) U.gW.value.copy(this.matrixWorld).invert(); }; }
    probe.position.set(c.x, c.y - d.y/2, c.z); probe.rotation.set(0, Math.atan2(-fx, -fz), 0); probe.scale.setScalar(k);
    if(probe.parent !== sc.target) sc.target.add(probe);
    U.gC.value = { x:Math.min(d.x, d.z) / k * .43, y:L / k * .47 };
    var re = activeCar >= 0 ? CARS[activeCar].interior : null, ints = state.intMats.map(function(i){ var m = matAt(i); return m ? m.name : ''; });
    sc._model.traverse(function(o){ if(o.isMesh) [].concat(o.material).forEach(function(m){ var n = m.name || ''; if(/^iv_(?!ex_)/.test(n) || ints.indexOf(n) >= 0 || (re && re instanceof RegExp && re.test(bareName(m)))) m.userData.gA = .5; if(m.transparent && /glass|windscreen|window|winsow|bootok/i.test(n)) m.userData.gG = 1;   // 坐在車裡時玻璃內側的反光壓掉，W202 三角窗的法線是皺的
        if(!m.userData.gN){ m.userData.gN = 1; m.needsUpdate = true; } }); });
    wheels(sc._model); scene(); pace();
  }
  // 輪圈縮在輪拱裡，四周的光被葉子板和輪胎擋掉一部分；不壓的話銀色輪圈會亮成白的
  function wheels(root){ root.traverse(function(o){ if(/^stock_rim_/.test(o.name) || (o.userData && o.userData.libRim)) o.traverse(function(x){ if(x.isMesh) [].concat(x.material).forEach(function(m){ if(!/paint/i.test(m.name || '')) m.userData.gA = .6; }); }); }); }
  // 高解析度跟不跟得上：車在轉的時候量 40 格，中位數超過 26 毫秒就退回螢幕原本的解析度（只量一次）
  var paced = false;
  function pace(){ if(paced || !window.__ss) return; paced = true; setTimeout(function(){ var t = [], last = 0; (function f(now){ if(document.hidden){ last = 0; } else { if(last) t.push(now - last); last = now; } if(t.length < 40) return requestAnimationFrame(f); t.sort(function(a, b){ return a - b; }); if(t[20] > 26){ window.__ss = false; rerender(); } })(0); }, 2500); }
  function scene(){ if(!U) return; var s = SCENES[state.scene], r = s.ivEnv && typeof interiorView !== 'undefined' && interiorView ? null : s.rm; if(r) U.gB.value.set(r[0], r[1], r[2]); else U.gB.value.set(0, 0, 0); rerender(); }

  window.glossScene = scene; window.glossPlace = place; window.glossWheels = function(){ var sc = mvScene(); if(U && sc && sc._model) wheels(sc._model); };
  mv.addEventListener('load', place); if(mv.loaded) place();
})();
