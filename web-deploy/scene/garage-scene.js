/* 車庫場景（2026-12-23）：真的 3D 車庫，光影在 Blender 先算好存成貼圖（G:\Projects\dream-garage-studio\garage），選到「車庫」才下載。
   - 掛在 model-viewer 內部場景的 target 底下，跟車一起轉；放在圖層 5，接觸陰影、點擊判定、AR 都看不到它。
   - 鏡頭在牆外的時候，那面牆和牆上的東西先收起來；鏡頭比吊燈高的時候，天花板收起來。
   - 地板倒影：鏡頭對地板鏡射再畫一次（手機不畫）。
   用到 garage.html 的 mv、CARS、activeCar、mvScene、rerender、loadRimLib、toast。 */
(function(){
  var VER = '1', LAYER = 5, X = 6.5, Y = 6.2, LAMP = 3.3, on = false, room = null, loading = null, part = {}, refl = null, inRefl = false, base = 0, nf = null;
  var coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;

  function load(){
    if(loading) return loading;
    return loading = new Promise(function(res, rej){
      var el = document.createElement('model-viewer'), fail = function(e){ loading = null; el.remove(); rej(e); };
      el.setAttribute('loading','eager'); el.setAttribute('interaction-prompt','none'); el.setAttribute('aria-hidden','true');
      el.addEventListener('load', function(){ var s = mvScene(el); if(s && s._model) res(build(s._model)); else fail(new Error('garage')); }, { once:true });
      el.addEventListener('error', fail, { once:true });
      el.setAttribute('src', 'scene/garage' + (coarse ? '-m' : '') + '.glb?v=' + VER + (load.n ? '&r=' + load.n : '')); load.n = (load.n || 0) + 1;   // model-viewer 會記住失敗的網址，重試要換一個
      document.getElementById('rim-lib').appendChild(el);
    });
  }

  function build(root){
    room = root;
    var slots = [];
    root.traverse(function(o){
      o.layers.set(LAYER);
      if(/^RIM_/.test(o.name)) slots.push(o);
      if(!o.isMesh) return;
      var m = o.material, n = (o.name.match(/G_(\w+)/) || (o.parent && o.parent.name.match(/G_(\w+)/)) || [])[1]; part[n] = o;
      o.raycast = function(){};
      if(n === 'strip') m.color.setRGB(23, 21.9, 20.4); else { m.color.setScalar(m.userData.k || 1); if(m.map) m.map.anisotropy = 8; }
    });
    if(!coarse && part.floor) mirror(part.floor);
    // 牆上掛的輪圈：直接用輪圈圖鑑那幾顆，一顆一顆補上
    slots.forEach(function(s){ loadRimLib(s.name.slice(4)).then(function(lib){
      var w = lib.root.clone(true), pivot = s; w.position.set(0,0,0); w.quaternion.identity();
      w.traverse(function(o){ o.layers.set(LAYER); o.raycast = function(){}; if(o.isMesh){ o.material = o.material.clone(); } });
      pivot.rotation.set(0, Math.PI/2, 0); pivot.add(w); if(on) rerender();   // 輪圈正面 +X → 朝房間（glTF 的 -z 是車頭方向，後牆朝車頭）
    }).catch(function(){}); });
    // 每次畫之前：牆和天花板要不要讓開、反射光跟著房間轉
    var up = root.updateMatrixWorld;
    root.updateMatrixWorld = function(f){ up.call(this, f); if(on && !inRefl) cull(); };
    return root;
  }

  function cull(){
    var sc = mvScene(), c = sc.camera; if(!room || !room.parent) return;
    if(c.far < 30 * room.scale.x){ nf = [c.near, c.far]; c.far = 30 * room.scale.x; c.near = c.far / 1000; c.updateProjectionMatrix(); }   // 原本的遠近範圍只包住車；記下來，離開時還回去
    var p = room.worldToLocal(c.position.clone().setFromMatrixPosition(c.matrixWorld));
    // 房間座標（glTF）：x＝車右、-z＝車頭、y＝上
    if(part.rear)  part.rear.visible  = p.z <  Y - .05;
    if(part.front) part.front.visible = p.z > -Y + .05;
    if(part.left)  part.left.visible  = p.x > -X + .05;
    if(part.right) part.right.visible = p.x <  X - .05;
    var low = p.y < LAMP; if(part.top) part.top.visible = low; if(part.strip) part.strip.visible = low;
    room.children.forEach(function(o){ if(/^RIM_/.test(o.name)) o.visible = part.rear.visible; });
    if(sc.environmentRotation) sc.environmentRotation.y = sc.yaw + base, sc.environmentIntensity = .6;   // 車漆的亮度跟房間對齊
  }

  /* 地板倒影 */
  function mirror(floor){
    var sc = mvScene(), RT = sc.shadow && sc.shadow.renderTarget ? sc.shadow.renderTarget.constructor : null; if(!RT) return;
    var M4 = floor.matrixWorld.constructor, cam = new sc.camera.constructor(), rt = new RT(1024, 720, { type:1016, generateMipmaps:true, minFilter:1008, magFilter:1006 });   // 1016 HalfFloat、1008 LinearMipmapLinear
    cam.matrixWorldAutoUpdate = false; refl = { rt:rt };
    var U = { tR:{ value:rt.texture }, mR:{ value:new M4() }, eR:{ value:floor.position.clone() } }, bias = new M4().set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1);
    floor.material.onBeforeCompile = function(sh){
      sh.uniforms.tR = U.tR; sh.uniforms.mR = U.mR; sh.uniforms.eR = U.eR;
      sh.vertexShader = 'uniform mat4 mR; varying vec4 vR; varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vR = mR * vec4(transformed, 1.); vW = (modelMatrix * vec4(transformed, 1.)).xyz;');
      sh.fragmentShader = 'uniform sampler2D tR; uniform vec3 eR; varying vec4 vR; varying vec3 vW;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
        'vec2 q = vR.xy / vR.w; vec3 rf = vec3(0.); float ds = max(length(eR - vW), .1); vec2 rad = vec2(.0085, .015) * 9. / ds; float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;\n' +
        'for(int i = 0; i < 14; i++){ float a = float(i) * 2.39996 + j, r = sqrt((float(i) + .5) / 14.); rf += min(textureLod(tR, q + vec2(cos(a), sin(a)) * r * rad, 2.6).rgb, vec3(3.)); } rf /= 14.;\n' +
        'float c0 = clamp((eR.y - vW.y) / ds, 0., 1.), fr = .045 + .955 * pow(1. - c0, 5.); float gl = .75 + .5 * smoothstep(.02, .22, dot(diffuseColor.rgb, vec3(.33)));\n' +
        'outgoingLight = outgoingLight * (1. - .6 * fr) + rf * min(fr * gl, .55);\n#include <opaque_fragment>');
    };
    floor.material.needsUpdate = true;
    floor.onBeforeRender = function(r, scene, c){
      if(inRefl || !on) return;
      var e = c.matrixWorld.elements, y0 = floor.matrixWorld.elements[13], u = [e[4], -e[5], e[6]], b = [e[8], -e[9], e[10]], x = [u[1]*b[2]-u[2]*b[1], u[2]*b[0]-u[0]*b[2], u[0]*b[1]-u[1]*b[0]];
      cam.matrixWorld.fromArray([x[0],x[1],x[2],0, u[0],u[1],u[2],0, b[0],b[1],b[2],0, e[12], 2*y0-e[13], e[14], 1]); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
      cam.projectionMatrix.copy(c.projectionMatrix); cam.projectionMatrixInverse.copy(c.projectionMatrixInverse); cam.layers.mask = c.layers.mask;
      U.mR.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(floor.matrixWorld); U.eR.value.set(e[12], e[13], e[14]);
      var h = Math.max(64, Math.round(1024 / (scene.aspect || 1.4))); if(rt.height !== h) rt.setSize(1024, h);
      var old = r.getRenderTarget(), xr = r.xr.enabled, sh = scene.shadow, sv = sh && sh.visible, tv = part.top && part.top.visible, ac = r.autoClear;
      inRefl = true; floor.visible = false; if(sh) sh.visible = false; if(part.top) part.top.visible = part.strip.visible = true; r.xr.enabled = false; r.autoClear = true;
      r.setRenderTarget(rt); r.render(scene, cam); r.setRenderTarget(old);
      r.xr.enabled = xr; r.autoClear = ac; floor.visible = true; if(sh) sh.visible = sv; if(part.top) part.top.visible = part.strip.visible = tv; inRefl = false;
    };
  }

  /* 房間擺到車的位置：地板貼車底、車頭朝車庫門 */
  function place(){
    var sc = mvScene(); if(!room || !sc || !mv.loaded) return;
    var iv = (activeCar >= 0 && CARS[activeCar].iv) || { axis:'z', fwd:1 }, fx = iv.axis === 'x' ? iv.fwd : 0, fz = iv.axis === 'x' ? 0 : iv.fwd, c = mv.getBoundingBoxCenter(), d = mv.getDimensions(), L = Math.max(d.x, d.z), k = L > 3 && L < 7 ? 1 : L / 4.6;   // 自己拖進來的車模單位不一定是公尺
    room.position.set(c.x, c.y - d.y/2, c.z); room.rotation.set(0, Math.atan2(-fx, -fz), 0); room.scale.setScalar(k); base = room.rotation.y - Math.PI;
    if(room.parent !== sc.target) sc.target.add(room);
    sc.camera.layers.enable(LAYER);
    rerender();
  }
  function leave(){ var sc = mvScene(); if(room && room.parent) room.parent.remove(room); if(sc){ sc.camera.layers.disable(LAYER); if(sc.environmentRotation) sc.environmentRotation.y = 0, sc.environmentIntensity = 1; if(nf){ sc.camera.near = nf[0]; sc.camera.far = nf[1]; nf = null; sc.camera.updateProjectionMatrix(); } rerender(); } }

  window.garageScene = function(want){
    on = !!want; document.body.classList.toggle('scene-room', on);
    if(!on){ leave(); return Promise.resolve(); }
    if(!room && typeof toast === 'function' && mv.loaded) toast('車庫載入中');
    return load().then(function(){ if(on) place(); }).catch(function(){ if(on && typeof toast === 'function') toast('車庫載入失敗，再選一次場景試試'); });
  };
  mv.addEventListener('load', function(){ if(on && room) place(); });
})();
