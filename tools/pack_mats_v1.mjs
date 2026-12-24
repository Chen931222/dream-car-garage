// 改裝材質庫（2026-12-23）：把貼圖包成一個 glb，每種材質掛在一片看不到的小平面上。node pack_mats_v1.mjs <貼圖資料夾> <輸出.glb>
import { Document, NodeIO } from '@gltf-transform/core';
import { KHRMaterialsClearcoat, KHRMaterialsSheen } from '@gltf-transform/extensions';
import fs from 'fs';
const [TEX, OUT] = process.argv.slice(2);
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('mats');
const cc = doc.createExtension(KHRMaterialsClearcoat);
const tex = {}; const T = f => tex[f] ||= doc.createTexture(f).setImage(fs.readFileSync(`${TEX}/${f}`)).setMimeType(f.endsWith('png') ? 'image/png' : 'image/jpeg');
const acc = (a, t) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf);
const D = {
  paint: { c: [.4, .42, .45], m: .5, r: .32, coat: 1 }, gloss: { c: [.012, .012, .013], m: .6, r: .2, coat: 1 }, satin: { c: [.022, .022, .024], m: .25, r: .55 },
  carbon: { c: [1, 1, 1], m: .35, r: .42, coat: 1, map: 'carbon_c.jpg', nm: 'carbon_n.jpg', ns: .55 }, alu: { c: [.80, .81, .83], m: 1, r: .34, map: 'alu_c.jpg', nm: 'alu_n.jpg', ns: .6 }, blackalu: { c: [.075, .077, .082], m: 1, r: .36, map: 'alu_c.jpg', nm: 'alu_n.jpg', ns: .6 },
  chrome: { c: [.78, .79, .81], m: 1, r: .12 }, silver: { c: [.60, .61, .63], m: .9, r: .36 }, plastic: { c: [.030, .030, .032], m: 0, r: .74, nm: 'grain_n.jpg', ns: .8 },
  walnut: { c: [1, 1, 1], m: 0, r: .45, coat: .7, map: 'walnut_c.jpg', nm: 'walnut_n.jpg', ns: .5 }, leather: { c: [.02, .02, .022], m: 0, r: .56, map: 'leather_c.jpg', nm: 'leather_n.jpg', ns: .55 }, perf: { c: [.02, .02, .022], m: 0, r: .58, map: 'perf_c.jpg', nm: 'perf_n.jpg', ns: .8 },
  quilt: { c: [.02, .02, .022], m: 0, r: .56, map: 'quilt_c.jpg', nm: 'quilt_n.jpg', ns: 1 }, suede: { c: [.02, .02, .022], m: 0, r: .97, map: 'suede_c.jpg', nm: 'suede_n.jpg', ns: .5 }, thread: { c: [.6, .6, .6], m: 0, r: .7 }, belt: { c: [.02, .02, .02], m: 0, r: .8, map: 'suede_c.jpg' },
  net: { c: [1, 1, 1], m: 0, r: .9, map: 'net_c.png', blend: 1, dbl: 1 }, glass: { c: [.008, .009, .011], m: 0, r: .04, coat: 1 }, privacy: { c: [.006, .007, .008], a: .93, m: 0, r: .05, blend: 1 }, light: { c: [.30, .006, .006], m: 0, r: .25, coat: 1 },
  decal: { c: [1, 1, 1], m: 0, r: .35, map: 'leather_c.jpg', blend: 1 }, glow: { c: [0, 0, 0], m: 0, r: 1, map: 'leather_c.jpg', em: 'leather_c.jpg', blend: 1 }, plain: { c: [.5, .5, .5], m: 0, r: .5 },
  // 第二批（2026-12-23）：鍛造碳纖、可染色碳纖、開孔橡木、板岩、三種布
  forged: { c: [1, 1, 1], m: .35, r: .40, coat: 1, map: 'forged_c.jpg', nm: 'forged_n.jpg', ns: .5 }, kevlar: { c: [1, 1, 1], m: .30, r: .40, coat: 1, map: 'kevlar_c.jpg', nm: 'carbon_n.jpg', ns: .55 }, oak: { c: [1, 1, 1], m: 0, r: .66, map: 'oak_c.jpg', nm: 'oak_n.jpg', ns: .8 },
  slate: { c: [1, 1, 1], m: 0, r: .78, map: 'slate_c.jpg', nm: 'slate_n.jpg', ns: .8 }, pepita: { c: [1, 1, 1], m: 0, r: .92, map: 'pepita_c.jpg', nm: 'cloth_n.jpg', ns: .6 }, tartan: { c: [1, 1, 1], m: 0, r: .92, map: 'tartan_c.jpg', nm: 'cloth_n.jpg', ns: .6 }, pin: { c: [1, 1, 1], m: 0, r: .92, map: 'pin_c.jpg', nm: 'cloth_n.jpg', ns: .6 },
};
Object.entries(D).forEach(([n, d], i) => {
  const m = doc.createMaterial(n).setBaseColorFactor([...d.c, d.a ?? 1]).setMetallicFactor(d.m).setRoughnessFactor(d.r).setDoubleSided(!!d.dbl);
  if (d.map) m.setBaseColorTexture(T(d.map)); if (d.nm) m.setNormalTexture(T(d.nm)).setNormalScale(d.ns ?? 1); if (d.em) m.setEmissiveTexture(T(d.em)).setEmissiveFactor([1, 1, 1]); if (d.blend) m.setAlphaMode('BLEND');
  m.setExtension('KHR_materials_clearcoat', cc.createClearcoat().setClearcoatFactor(d.coat ?? 0).setClearcoatRoughnessFactor(.06));   // 每個都掛上，載進來才會是同一種（Physical）材質
  const x = i * .01, p = doc.createPrimitive().setMaterial(m).setAttribute('POSITION', acc(new Float32Array([x, 0, 0, x + .008, 0, 0, x, .008, 0]), 'VEC3')).setAttribute('NORMAL', acc(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 'VEC3')).setAttribute('TEXCOORD_0', acc(new Float32Array([0, 0, 1, 0, 0, 1]), 'VEC2')).setIndices(acc(new Uint16Array([0, 1, 2]), 'SCALAR'));
  scene.addChild(doc.createNode('m_' + n).setMesh(doc.createMesh(n).addPrimitive(p)));
});
const io = new NodeIO().registerExtensions([KHRMaterialsClearcoat, KHRMaterialsSheen]); await io.write(OUT, doc); console.log(Object.keys(D).length, 'materials', fs.statSync(OUT).size / 1024 | 0, 'KB');
