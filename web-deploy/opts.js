/* 改裝選項第二批（2026-12-23）：照 Porsche Macan 配置器的選項清單，九台車都做。
   兩種做法：
   1. 新零件：G:\Projects\dream-garage-studio\options 照每台車的曲面生成，存成 opts/<車>-ext.glb（外觀）、-int.glb（車內），勾了才下載，掛在 RIDE_BODY 底下（車高會一起動）。
   2. 模型裡本來就有的零件：tools/iv_split_v1.mjs 切成 iv_*（座椅、方向盤、門板…）、rear_badge，換材質。
   材質全部來自 opts/mats.glb（碳纖、髮絲鋁、胡桃木、皮革、麂皮…），各車共用。
   加新選項：OPTS 加一筆就好，介面、存檔、分享連結、按住看原廠、隨機、總結都照這張表跑。
   這支用到 garage.html 的 mv、state、CARS、activeCar、mvScene、rerender、focusView、showInside、refresh、hexToLinear。 */
var OPT_VER = '17';
/* 零件的座標（X 車右、Y 車頭、Z 上，公尺）→ 各車模型的座標，欄優先 4×4（跟產線的 carlib.py 同一份換算） */
var OPT_FIT = {"w202":[-100,0,0,0,0,-100,0,0,0,0,100,0,0.000104,-10.14174,0.0007617303,1],"mx5":[-100,0,0,0,0,-100,0,0,0,0,100,0,0.05383,-5.138998,0.002938567,1],"macan":[0,0,-3.846154,0,-3.846154,0,0,0,0,3.846154,0,0,-9.22705,0.0510999,-48.87422,1],"x5":[-0.01,0,0,0,0,0,0.01,0,0,0.01,0,0,0,-0.001259351,-3.45e-05,1],"q50":[-1,0,0,0,0,0,1,0,0,1,0,0,0.000174,-0.002013435,0.07179,1],"mazda3":[-0.01,0,0,0,0,0,0.01,0,0,0.01,0,0,0,0.0002030893,-0.001315,1],"mustang":[-0.01,0,0,0,0,0,0.01,0,0,0.01,0,0,0,-8.979543e-06,0.00089,1],"gt43":[-1,0,0,0,0,0,1,0,0,1,0,0,0,-0.0004120297,-0.05,1],"cx5":[-1,0,0,0,0,0,1,0,0,1,0,0,-6.85e-05,0,-0.01940675,1]};
/* 每台車有哪些零件（build_manifest.py 產生，不要手改） */
var OPT_PARTS = /*PARTS*/{"w202":["blade","wtrim","bpil","pano","rails","txt_door_R","txt_door_L","txt_side_R","txt_side_L","tailbar","privacy","proj_R","proj_L","off_clad","sd_skirt","off_skid","sd_diff","sd_lip","seat_cf","stitch_f","crest_f","sback","stitch_b","snet","seat_c","stitch","crest_r","sbase","liner","belts","wmark","gauge_l","gauge_rim","gauge_r","pod","pod_face","hud","deco","mat_base","mat_edge","mat_txt","sill","sill_txt","pedals","cargo","cargo_st","extg","folio","keyp","armtxt","sside","grab"],"mx5":["blade","wtrim","rails","txt_door_R","txt_door_L","txt_side_R","txt_side_L","tailbar","privacy","proj_R","proj_L","off_clad","sd_skirt","off_skid","sd_diff","sd_lip","fold","seat_cf","stitch_f","crest_f","sback","stitch_b","snet","sbase","liner","belts","wmark","stitch","gauge_l","gauge_rim","gauge_r","pod","pod_face","hud","deco","mat_base","mat_edge","mat_txt","sill","sill_txt","pedals","extg","folio","keyp","armtxt","sside","grab"],"macan":["blade","wtrim","bpil","pano","rails","txt_door_R","txt_door_L","txt_side_R","txt_side_L","tailbar","privacy","proj_R","proj_L","off_clad","sd_skirt","off_skid","sd_diff","sd_lip","seat_cf","stitch_f","crest_f","sback","stitch_b","snet","seat_c","stitch","crest_r","sbase","liner","belts","wmark","gauge_l","gauge_rim","gauge_r","pod","pod_face","hud","deco","mat_base","mat_edge","mat_txt","sill","sill_txt","pedals","cargo","cargo_st","extg","folio","keyp","armtxt","sside","grab"],"x5":["blade","wtrim","bpil","pano","rails","txt_door_R","txt_door_L","txt_side_R","txt_side_L","tailbar","privacy","proj_R","proj_L","off_clad","sd_skirt","off_skid","sd_diff","sd_lip","seat_cf","stitch_f","crest_f","sback","stitch_b","snet","seat_c","stitch","crest_r","sbase","liner","belts","wmark","gauge_l","gauge_rim","gauge_r","pod","pod_face","hud","deco","mat_base","mat_edge","mat_txt","sill","sill_txt","pedals","cargo","cargo_st","extg","folio","keyp","armtxt","grab"],"q50":["blade","wtrim","bpil","pano","rails","txt_door_R","txt_door_L","txt_side_R","txt_side_L","tailbar","privacy","proj_R","proj_L","off_clad","sd_skirt","off_skid","sd_diff","sd_lip","seat_cf","stitch_f","crest_f","sback","stitch_b","snet","seat_c","stitch","crest_r","sbase","liner","belts","wmark","gauge_l","gauge_rim","gauge_r","pod","pod_face","hud","deco","mat_base","mat_edge","mat_txt","sill","sill_txt","pedals","cargo","cargo_st","extg","folio","keyp","armtxt","grab"],"mazda3":["blade","wtrim","bpil","pano","rails","txt_door_R","txt_door_L","txt_side_R","txt_side_L","tailbar","privacy","proj_R","proj_L","off_clad","sd_skirt","off_skid","sd_diff","sd_lip","seat_cf","stitch_f","crest_f","sback","stitch_b","snet","seat_c","stitch","crest_r","sbase","liner","belts","wmark","gauge_l","gauge_rim","gauge_r","pod","pod_face","hud","deco","mat_base","mat_edge","mat_txt","sill","sill_txt","pedals","cargo","cargo_st","extg","folio","keyp","armtxt","grab"],"mustang":["blade","wtrim","bpil","pano","rails","txt_door_R","txt_door_L","txt_side_R","txt_side_L","tailbar","privacy","proj_R","proj_L","off_clad","sd_skirt","off_skid","sd_diff","sd_lip","seat_cf","stitch_f","crest_f","sback","stitch_b","snet","seat_c","stitch","crest_r","sbase","liner","belts","wmark","gauge_l","gauge_rim","gauge_r","pod","pod_face","hud","deco","mat_base","mat_edge","mat_txt","sill","sill_txt","pedals","cargo","cargo_st","extg","folio","keyp","armtxt","grab"],"gt43":["blade","wtrim","bpil","pano","rails","txt_door_R","txt_door_L","txt_side_R","txt_side_L","tailbar","privacy","proj_R","proj_L","off_clad","sd_skirt","off_skid","sd_diff","sd_lip","seat_cf","stitch_f","crest_f","sback","stitch_b","snet","seat_c","stitch","crest_r","sbase","liner","belts","wmark","gauge_l","gauge_rim","gauge_r","pod","pod_face","hud","deco","mat_base","mat_edge","mat_txt","sill","sill_txt","pedals","cargo","cargo_st","extg","folio","keyp","armtxt","sside","grab"],"cx5":["blade","wtrim","bpil","pano","rails","txt_door_R","txt_door_L","txt_side_R","txt_side_L","tailbar","privacy","proj_R","proj_L","off_clad","sd_skirt","off_skid","sd_diff","sd_lip","seat_c","stitch","crest_r","sbase","tub_seat","liner","belts","wmark","gauge_l","gauge_rim","gauge_r","pod","pod_face","hud","deco","tub","tub_con","mat_base","mat_edge","mat_txt","sill","sill_txt","pedals","cargo","cargo_st","extg","folio","keyp","armtxt","grab"]}/*END*/;
/* 前座的位置：x、椅面椅背交界 y、椅面高 z、縮放（座椅互換用） */
var OPT_SEAT = /*PLACE*/{"w202":[0.365,-0.245,0.546],"mx5":[0.365,-0.54,0.379,0.93],"macan":[0.365,-0.145,0.642],"x5":[0.375,-0.24,0.645],"q50":[0.4,-0.165,0.501],"mazda3":[0.38,-0.195,0.491],"mustang":[0.395,-0.35,0.42],"gt43":[0.355,-0.19,0.499],"cx5":[0.38,-0.21,0.72,0.95]}/*END*/;
var OPT_TEXT = { w202:['C 220','C 220'], mx5:['MX-5','Roadster'], macan:['Macan','Macan'], x5:['X5','xDrive35i'], q50:['Q50','Red Sport 400'], mazda3:['MAZDA 3','Skyactiv'], mustang:['MUSTANG','GT 5.0'], gt43:['AMG GT','GT 63 S'], cx5:['CX-5','Skyactiv'] };

(function(){
  var hasPart = function(p){ return function(){ return (OPT_PARTS[carKey()] || []).indexOf(p) >= 0; }; };
  var hasMat = function(re){ return function(){ return !!(mv.model && mv.model.materials.some(function(m){ return re.test(m.name || ''); })); }; };
  var isMx5 = function(){ return carKey() === 'mx5'; };   // 雙座軟頂車：沒有 B 柱、行李廂遮板、車頂，同一個選項改做防滾拱、後置物平台、A 柱把手
  var opened = function(){ return isMx5() && !!get('open'); };   // 敞篷打開時，頂篷、後窗、側窗上的東西都跟著收起來
  var F_BODY = { n:'車身同色', sw:'body', f:'paint' }, F_GLOSS = { n:'高亮黑', sw:'#141416', f:'gloss' }, F_CARBON = { n:'碳纖', sw:'carbon', f:'carbon' };
  var OFF = { n:'原廠' }, NONE = { n:'無' };
  var THREAD = [ ['灰杏','#b9a78a'],['蠟灰','#a7a9a8'],['岩灰','#6d7175'],['石英白','#e9e7e1'],['嘉年華紅','#a3161d'],['酒紅','#5a1a24'],['暗梅紫','#4a2a44'],['龍膽藍','#22488e'],['冰川藍','#8fb4c9'],['暗夜綠','#1f3b30'],['檸檬綠','#a9bf1f'],['賽車黃','#dcb01f'],['熔岩橙','#cf5a1f'],['松露棕','#5a4130'] ].map(function(c){ return { n:c[0], sw:c[1] }; });
  var PAPERS = [ F_GLOSS, F_CARBON, { n:'髮絲鋁', sw:'alu', f:'alu' }, { n:'黑髮絲鋁', sw:'blackalu', f:'blackalu' }, { n:'胡桃木', sw:'walnut', f:'walnut' }, F_BODY, { n:'皮革 黑', sw:'#1b1b1e', f:'leather' }, { n:'皮革 灰杏', sw:'#b9a78a', f:'leather' }, { n:'皮革 蠟灰', sw:'#8f9291', f:'leather' }, { n:'皮革 酒紅', sw:'#5a1a24', f:'leather' }, { n:'皮革 暗夜綠', sw:'#1f3b30', f:'leather' }, { n:'皮革 龍膽藍', sw:'#22488e', f:'leather' } ];

  /* sec：右欄哪一區；ui：tile（格子）｜sw（色票）；cam：選了轉到哪個角度；inside：要坐進車裡看；avail：這台車有沒有 */
  var SECS = [ ['set','整套搭配'], ['kit','外觀套件與飾條'], ['roof','車頂'], ['txt','字樣與標誌'], ['light','車燈與玻璃'], ['seat','座椅與安全帶'], ['cock','方向盤與儀表'], ['cab','內裝飾件'], ['acc','車內配件'] ];
  var OPTS = [
    { k:'size',  sec:'rim', into:'#wheel-block', name:'輪圈尺寸', cam:'side', avail:function(){ return typeof rimAvail === 'function' && rimAvail(); }, v:[{ n:'原廠' }, { n:'加大 1 吋' }, { n:'加大 2 吋' }] },
    { k:'kit',   sec:'kit', name:'外觀套件', cam:'front', avail:hasPart('sd_lip'), v:[NONE, { n:'跑車套件 車身同色', sw:'body', f:'paint' }, { n:'跑車套件 高亮黑', sw:'#141416', f:'gloss' }, { n:'越野套件 紋理黑', sw:'#2b2b2d', f:'plastic' }, { n:'越野套件 車身同色', sw:'body', f:'paint' }] },
    { k:'snd',   sec:'kit', name:'引擎聲浪', cam:'rear', avail:function(){ return true; }, act:function(i){ if(typeof playEngine === 'function') playEngine(i ? '跑車音效：同一段錄音，低音加厚' : ''); }, v:[OFF, { n:'跑車音效' }] },
    { k:'blade', sec:'kit', name:'車側刀刃飾板', cam:'side', avail:hasPart('blade'), v:[NONE, F_BODY, F_GLOSS, F_CARBON, { n:'紋理黑', sw:'#2b2b2d', f:'plastic' }] },
    { k:'wtrim', sec:'kit', name:'側窗飾條', cam:'side', avail:function(){ return hasPart('wtrim')() && !opened(); }, v:[OFF, { n:'銀色', sw:'alu', f:'chrome' }, F_GLOSS] },
    { k:'bpil',  sec:'kit', name:'B 柱飾板', cam:'side', look:function(){ return isMx5() && 'hoop'; }, label:function(){ return isMx5() ? '防滾拱飾板' : 'B 柱飾板'; }, avail:function(){ return hasPart('bpil')() || hasMat(/^iv_hoop/)(); }, v:[OFF, F_GLOSS, F_CARBON] },
    { k:'mirc',  sec:'kit', name:'後視鏡上緣', cam:'mirror', avail:hasMat(/^mirror_cap$/), v:[OFF, F_CARBON] },
    { k:'tip',   sec:'kit', name:'排氣尾管', cam:'rear', avail:hasMat(/^exhaust_tip/), v:[OFF, { n:'亮銀', sw:'alu', f:'chrome' }, F_GLOSS] },
    { k:'pano',  sec:'roof', name:'全景式天窗', cam:'roof', avail:hasPart('pano'), v:[OFF, { n:'全景玻璃', sw:'#0b0c0e' }] },
    { k:'open',  sec:'roof', name:'敞篷', cam:'open', avail:hasMat(/^soft_win/), v:[{ n:'關上' }, { n:'打開' }] },
    { k:'top',   sec:'roof', name:'軟頂顏色', cam:'roof', avail:hasMat(/^soft_top/), v:[{ n:'黑' }, { n:'海軍藍', sw:'#1b2740' }, { n:'酒紅', sw:'#4b1820' }, { n:'灰杏', sw:'#a2937a' }] },
    { k:'rails', sec:'roof', name:'車頂滑軌', cam:'roof', avail:hasPart('rails'), label:function(){ return carKey()==='mx5' ? '行李廂架' : '車頂滑軌'; }, v:[NONE, { n:'鋁合金', sw:'alu', f:'chrome2' }, { n:'黑色', sw:'#1c1c1f', f:'satin' }] },
    { k:'dtxt',  sec:'txt', name:'車門車型名稱', cam:'side', ui:'sw', avail:hasPart('txt_door_R'), v:[NONE, { n:'黑', sw:'#111214' }, { n:'白', sw:'#f0efec' }, { n:'銀', sw:'#b9bcc0', mt:.85 }, { n:'嘉年華紅', sw:'#a3161d' }, { n:'龍膽藍', sw:'#22488e' }, { n:'香檳金', sw:'#c2a878', mt:.8 }] },
    { k:'stxt',  sec:'txt', name:'車側小字', cam:'side', avail:hasPart('txt_side_R'), v:[NONE, { n:'銀色', sw:'#b9bcc0', mt:.85 }, F_BODY, F_GLOSS] },
    { k:'badge', sec:'txt', name:'車尾標誌與字樣', cam:'rear', avail:hasMat(/^rear_badge/), v:[OFF, F_BODY, F_GLOSS, { n:'消光黑', sw:'#2b2b2d', f:'satin' }, { n:'刪除', sw:'none', del:1 }] },
    { k:'bar',   sec:'light', name:'車尾貫穿燈條', cam:'rear', avail:hasPart('tailbar'), skip:function(i){ return i === 1 && carKey() === 'macan'; }, v:[OFF, { n:'紅色', sw:'#b3121a' }, { n:'冰川藍', sw:'#8fc3dc' }] },   // Macan 原廠就有紅色的，只給冰川藍
    { k:'head',  sec:'light', name:'頭燈光色', cam:'front', bind:'yellow', avail:function(){ return true; }, v:[{ n:'白光', sw:'#f4f3ee' }, { n:'黃光', sw:'#e6b422' }, { n:'冰川藍', sw:'#8fc3dc' }] },
    { k:'proj',  sec:'light', name:'車門迎賓投影燈', cam:'proj', avail:hasPart('proj_R'), v:[NONE, { n:'開啟', sw:'#e9e4d2' }] },
    { k:'priv',  sec:'light', name:'後座私密玻璃', cam:'rq', avail:function(){ return hasPart('privacy')() && !opened(); }, v:[OFF, { n:'深黑', sw:'#0b0c0e' }] },

    // 座椅互換：三張椅子都是站上其他台車的原廠座椅（Q50、AMG GT、Mustang），跟輪圈互換同一套做法。X5 的椅子太簡陋、CX-5 的模型沒有椅墊，這兩台預設就換成舒適椅
    { k:'seat',  sec:'seat', name:'座椅造型', inside:'seat', avail:function(){ return !!OPT_SEAT[carKey()]; }, skip:function(i){ return i && i === { q50:1, x5:1, cx5:1, gt43:2, mustang:3 }[carKey()]; }, v:[OFF, { n:'舒適座椅' }, { n:'跑車座椅' }, { n:'桶形座椅' }] },
    { k:'center',sec:'seat', name:'中央椅面', ui:'sw', inside:'seat', avail:hasPart('belts'), v:[NONE, { n:'黑', sw:'#1b1b1e' }, { n:'蠟灰', sw:'#a7a9a8' }, { n:'灰杏', sw:'#b9a78a' }, { n:'酒紅', sw:'#5a1a24' }, { n:'暗梅紫', sw:'#4a2a44' }, { n:'暗夜綠', sw:'#1f3b30' }, { n:'龍膽藍', sw:'#22488e' }, { n:'嘉年華紅', sw:'#8e1219' }, { n:'石英白', sw:'#dedbd3' }, { n:'馬鞍棕', sw:'#6b4227' }] },
    { k:'pat',   sec:'seat', name:'椅面車縫', inside:'seat', avail:hasPart('belts'), need:'center', v:[{ n:'打孔', f:'perf' }, { n:'菱格', f:'quilt' }, { n:'麂皮', f:'suede' }] },
    { k:'st',    sec:'seat', name:'對比色縫線', ui:'sw', inside:'seat', avail:hasPart('stitch'), v:[NONE].concat(THREAD) },
    { k:'belt',  sec:'seat', name:'安全帶顏色', ui:'sw', inside:'seat', avail:hasPart('belts'), v:[OFF, { n:'嘉年華紅', sw:'#a3161d' }, { n:'賽車黃', sw:'#d3a81d' }, { n:'灰杏', sw:'#b9a78a' }, { n:'石墨灰', sw:'#6d7175' }, { n:'龍膽藍', sw:'#22488e' }] },
    { k:'crest', sec:'seat', name:'頭枕印記', inside:'seat', avail:hasPart('belts'), v:[NONE, { n:'前座壓印' }, { n:'全車壓印' }, { n:'前座自發光' }] },
    { k:'sback', sec:'seat', name:'椅背', inside:'back', look:function(){ return isMx5() && 'hoop'; }, avail:function(){ return hasPart('seat_c')() || hasPart('sback')(); }, skip:function(i){ return i === 2 && isMx5(); }, v:[OFF, { n:'真皮包覆', f:'leather' }, { n:'儲物網袋', f:'net' }] },

    { k:'span',  sec:'seat', name:'座椅側邊面板', inside:'span', avail:function(){ return seatNow() > 0 || hasMat(/^iv_seat_fp/)() || hasPart('sside')(); }, v:[OFF, { n:'真皮 黑', sw:'#1b1b1e', f:'leather' }, { n:'真皮 灰杏', sw:'#a8977b', f:'leather' }, { n:'Race-Tex 黑', sw:'#232326', f:'suede' }] },

    { k:'whl',   sec:'cock', name:'方向盤材質', inside:'drv', avail:hasMat(/^iv_wheel/), v:[OFF, { n:'真皮', f:'leather' }, { n:'真皮＋碳纖', f:'leather', c:1 }, { n:'Race-Tex', f:'suede' }, { n:'Race-Tex＋碳纖', f:'suede', c:1 }] },
    { k:'mark',  sec:'cock', name:'12 點標線', ui:'sw', inside:'drv', avail:hasPart('wmark'), v:[NONE, { n:'黃', sw:'#e0b21c' }, { n:'紅', sw:'#b0151c' }, { n:'白', sw:'#e9e7e1' }] },
    { k:'gauge', sec:'cock', name:'儀表底色', ui:'sw', inside:'drv', avail:hasPart('gauge_l'), v:[OFF, { n:'白', sw:'#e8e7e2' }, { n:'灰杏', sw:'#b9a78a' }, { n:'嘉年華紅', sw:'#8e1219' }, { n:'石墨灰', sw:'#4b5056' }] },
    { k:'pod',   sec:'cock', name:'中控台上方', inside:'dash', avail:hasPart('pod_face'), v:[OFF, { n:'跑車計時碼表' }, { n:'羅盤' }] },
    { k:'hud',   sec:'cock', name:'抬頭顯示器', inside:'drv', avail:hasPart('hud'), v:[NONE, { n:'開啟' }] },

    { k:'deco',  sec:'cab', name:'內裝飾板', inside:'dash', avail:hasPart('deco'), v:[OFF].concat(PAPERS) },
    { k:'dash',  sec:'cab', name:'儀表板與門板真皮', ui:'sw', inside:'dash', avail:hasMat(/^iv_(dash|door)/), v:[OFF, { n:'黑', sw:'#1b1b1e' }, { n:'蠟灰', sw:'#8f9291' }, { n:'灰杏', sw:'#a8977b' }, { n:'酒紅', sw:'#4a1f24' }, { n:'暗夜綠', sw:'#1f3b30' }, { n:'暗梅紫', sw:'#3c2438' }, { n:'馬鞍棕', sw:'#5b3a24' }] },
    { k:'cons',  sec:'cab', name:'中控台側板', ui:'sw', inside:'cons', avail:hasMat(/^iv_cons/), v:[OFF, { n:'真皮 黑', sw:'#1b1b1e' }, { n:'真皮 蠟灰', sw:'#8f9291' }, { n:'真皮 灰杏', sw:'#a8977b' }, { n:'真皮 酒紅', sw:'#5a1a24' }, { n:'真皮 暗夜綠', sw:'#1f3b30' }, { n:'真皮 馬鞍棕', sw:'#5b3a24' }, { n:'Race-Tex 黑', sw:'#232326', f:'suede' }, { n:'Race-Tex 石墨灰', sw:'#55595e', f:'suede' }] },
    { k:'liner', sec:'cab', name:'車頂內襯 Race-Tex', ui:'sw', inside:'up', avail:function(){ return hasPart('liner')() && !opened(); }, v:[OFF, { n:'黑', sw:'#1b1b1e' }, { n:'石墨灰', sw:'#55595e' }, { n:'灰杏', sw:'#b9a78a' }, { n:'酒紅', sw:'#5a1a24' }] },
    { k:'grab',  sec:'cab', name:'車頂把手', inside:'grab', label:function(){ return isMx5() ? '副駕 A 柱把手' : '車頂把手'; }, avail:hasPart('grab'), v:[OFF, { n:'真皮', f:'leather' }, { n:'Race-Tex 麂皮', f:'suede' }] },
    { k:'arm',   sec:'cab', name:'中央扶手字樣', inside:'console', avail:hasPart('armtxt'), v:[NONE, { n:'壓印' }, { n:'銀色' }] },
    { k:'mats',  sec:'cab', name:'腳踏墊', inside:'floor', avail:hasPart('mat_base'), v:[OFF, { n:'黑 灰杏滾邊', sw:'#b9a78a' }, { n:'黑 紅滾邊', sw:'#a3161d' }, { n:'黑 銀滾邊', sw:'#a7a9a8' }] },
    { k:'sill',  sec:'cab', name:'自發光門檻', inside:'sill', avail:hasPart('sill'), v:[OFF, { n:'碳纖', sw:'carbon', f:'carbon' }, { n:'髮絲鋁', sw:'alu', f:'alu' }, { n:'黑髮絲鋁', sw:'blackalu', f:'blackalu' }] },
    { k:'pedal', sec:'cab', name:'不鏽鋼踏板', inside:'floor', avail:hasPart('pedals'), v:[OFF, { n:'不鏽鋼', sw:'alu', f:'alu' }] },

    { k:'cargo', sec:'acc', name:'行李廂遮板', cam:'rearwin', look:function(){ return isMx5() && 'deck'; }, label:function(){ return isMx5() ? '後置物平台' : '行李廂遮板'; }, zero:function(){ return isMx5() ? '原廠' : '無'; }, avail:function(){ return hasPart('cargo')() || (hasMat(/^iv_deck/)() && !opened()); }, v:[NONE, { n:'真皮', f:'leather' }, { n:'Race-Tex 麂皮', f:'suede' }] },
    { k:'extg',  sec:'acc', name:'滅火器', inside:'floorR', avail:hasPart('extg'), v:[NONE, { n:'裝上', sw:'#b0151c' }] },
    { k:'folio', sec:'acc', name:'公事夾', inside:'seatR', avail:hasPart('folio'), v:[NONE, { n:'黑', sw:'#1b1b1e' }, { n:'馬鞍棕', sw:'#6b4227' }] },
    { k:'key',   sec:'acc', name:'鑰匙包', inside:'console', avail:hasPart('keyp'), v:[NONE, { n:'黑', sw:'#1b1b1e' }, { n:'車身同色', sw:'body' }] }
  ];
  var BASE_SEAT = { x5:1, cx5:1 };
  var BY = Object.create(null); OPTS.forEach(function(o){ BY[o.k] = o; });
  window.OPTS = OPTS;
  /* 整套搭配：一次套好幾項（int＝內裝色的序號）；車上沒有的項目會自己略過 */
  var SETS = [
    { n:'跑車外觀', cam:'front', x:{ kit:2, blade:2, wtrim:2, bpil:1, mirc:1, tip:2, badge:2 } },
    { n:'越野外觀', cam:'front', x:{ kit:3, blade:4, wtrim:2, bpil:1, rails:2, tip:2 } },
    { n:'灰杏內裝', inside:'seat', x:{ st:1, center:3, pat:0, belt:3, crest:1, mats:1, deco:8, whl:1 } },
    { n:'紅黑內裝', inside:'seat', x:{ st:5, center:1, pat:0, belt:1, crest:1, mats:2, mark:2, deco:2, whl:4 } },
    { n:'Club 棕內裝', inside:'seat', int:9, x:{ st:1, center:10, pat:1, deco:5, whl:1, mats:1, folio:2 } }
  ];

  /* ---------- 狀態：state.x = { blade:3, wtrim:1 }；存檔和網址寫成 blade3.wtrim1 ---------- */
  function get(k){ var o = BY[k]; if(o && o.bind) return state[o.bind] || 0; var i = state.x && state.x[k]; if(!o || !i || !o.v[i] || !o.avail()) return 0;
    return (o.skip && o.skip(i)) || (o.need && !get(o.need)) ? 0 : i; }   // 這台車不給選的值、缺前提的項目（椅面車縫要先有中央椅面）都當成沒選
  window.optGet = get;
  window.optStr = function(){ return OPTS.filter(function(o){ return !o.bind && get(o.k); }).map(function(o){ return o.k + state.x[o.k]; }).join('.'); };
  window.optParse = function(s){ var x = {}; (''+(s||'')).split('.').forEach(function(p){ var m = /^([a-z]+)(\d+)$/.exec(p); if(m && BY[m[1]] && BY[m[1]].v[+m[2]]) x[m[1]] = +m[2]; }); return x; };
  window.optRandom = function(){ var x = {}; OPTS.forEach(function(o){ if(o.bind || !o.avail() || (o.need && !x[o.need]) || Math.random() > (o.sec==='acc' ? .25 : .45)) return; var i = Math.floor(Math.random()*o.v.length); if(i) x[o.k] = i; }); var old = state.x; state.x = x; Object.keys(x).forEach(function(k){ if(!get(k)) delete x[k]; }); state.x = old; return x; };   // 最後用 get 篩一次：這台車沒有的、缺前提的都拿掉
  window.optSummary = function(){ return OPTS.filter(function(o){ return !o.bind && get(o.k); }).map(function(o){ return [o.label ? o.label() : o.name, o.v[get(o.k)].n]; }); };
  window.optCount = function(){ return OPTS.filter(function(o){ return !o.act && o.avail(); }).map(function(o){ return o.v.filter(function(v, i){ return !(o.skip && o.skip(i)); }).length; }); };

  /* ---------- 載入：用看不見的 model-viewer 讀 glb（跟輪圈庫同一招） ---------- */
  var _glb = {}, _try = {};
  function loadGLB(name){
    if(_glb[name]) return _glb[name];
    return _glb[name] = new Promise(function(res, rej){
      var el = document.createElement('model-viewer'), fail = function(e){ delete _glb[name]; _try[name] = (_try[name] || 0) + 1; el.remove(); rej(e); };   // model-viewer 會記住失敗的網址，重試要換一個
      el.setAttribute('loading','eager'); el.setAttribute('interaction-prompt','none'); el.setAttribute('aria-hidden','true');
      el.addEventListener('load', function(){ var sc = mvScene(el); if(sc && sc._model) res(sc._model); else fail(new Error(name)); }, { once:true });
      el.addEventListener('error', fail, { once:true });
      el.setAttribute('src', 'opts/' + name + '.glb?v=' + OPT_VER + (_try[name] ? '&r=' + _try[name] : ''));
      document.getElementById('rim-lib').appendChild(el);
    });
  }
  var LIBM = null, TexCtor = null, _mat = {};
  function loadMats(){ return LIBM ? Promise.resolve(LIBM) : loadGLB('mats').then(function(root){ var L = {}; root.traverse(function(o){ if(o.isMesh) L[o.material.name] = o.material; });
    // 貼圖一格多大（公尺）：零件的 UV 都是公尺
    var SZ = { carbon:.075, alu:.16, blackalu:.16, walnut:.34, leather:.075, perf:.055, quilt:.16, suede:.12, plastic:.05, net:.13, belt:.05 };
    Object.keys(SZ).forEach(function(n){ var m = L[n]; if(!m) return; ['map','normalMap'].forEach(function(t){ if(m[t]){ m[t] = m[t].clone(); m[t].wrapS = m[t].wrapT = 1000; m[t].repeat.set(1/SZ[n], 1/SZ[n]); m[t].anisotropy = 8; m[t].needsUpdate = true; } }); });
    TexCtor = L.carbon.map.constructor; L.carbonfine = L.carbon.clone(); ['map','normalMap'].forEach(function(t){ var q = L.carbonfine[t]; if(!q) return; q = L.carbonfine[t] = q.clone(); q.repeat.multiplyScalar(2.5); q.needsUpdate = true; });   // 貼著看的小零件用細紋
    L.canvas = L.suede.clone(); L.canvas.map = L.canvas.normalMap = null; L.canvas.roughness = .92; L.canvas.needsUpdate = true;   // 軟頂帆布：素面，麂皮的花紋放大到車頂會像地毯
    L.carpet = L.suede.clone(); L.carpet.color.setRGB(.012, .012, .013);
    var c = document.createElement('canvas'); c.width = 64; c.height = 8; var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(6, 0, 46, 8);
    var t = new TexCtor(c); t.wrapS = t.wrapT = 1000; t.repeat.set(1/.0085, 1); t.flipY = false; t.anisotropy = 8; t.needsUpdate = true; L.thread.map = t; L.thread.transparent = true; L.thread.alphaTest = .12; L.thread.needsUpdate = true;
    return LIBM = L; }); }
  function lin(hex){ return hexToLinear(hex); }
  function mat(slot, type){ var k = slot + '|' + type; if(!_mat[k]){ _mat[k] = LIBM[type === 'chrome2' ? 'silver' : type].clone(); _mat[k].name = 'opt_' + slot; } return _mat[k]; }
  function tinted(slot, type, hex){ var m = mat(slot, type), c = lin(hex); m.color.setRGB(c[0], c[1], c[2]); return m; }
  function lifted(slot, type, hex){ var m = tinted(slot, type, hex); m.color.r = Math.max(m.color.r, .021); m.color.g = Math.max(m.color.g, .021); m.color.b = Math.max(m.color.b, .023); return m; }   // 皮革的黑不是純黑
  function bodyMat(slot){
    var m = mat(slot, 'paint'), b = state.bodyMats.length ? matAt(state.bodyMats[0]) : null; if(!b) return m;
    var p = b.pbrMetallicRoughness, c = p.baseColorFactor, f = FINISHES[state.finish] || { coat:.8 }, mr = (CARS[activeCar]||{}).minRough || 0;
    m.color.setRGB(c[0], c[1], c[2]); m.metalness = p.metallicFactor; m.roughness = p.roughnessFactor; m.clearcoat = f.coat != null ? f.coat : .8; m.clearcoatRoughness = mr ? .2 : .06; return m;
  }
  function finish(slot, v){ return v.f === 'paint' ? bodyMat(slot) : mat(slot, v.f || 'gloss'); }

  /* ---------- 畫在貼片上的字、錶面 ---------- */
  var _tex = {};
  function canvasTex(key, w, h, draw){
    if(_tex[key]) return _tex[key];
    var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    var t = new TexCtor(c); t.flipY = false; t.colorSpace = 'srgb'; t.anisotropy = 8; t.needsUpdate = true; return _tex[key] = t;
  }
  function drawWord(txt, stretch, ital){ return function(g, w, h){ g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; var fs = h * .80; g.font = (ital ? 'italic ' : '') + '700 ' + fs + 'px Arial, "Noto Sans TC", sans-serif';
    if('letterSpacing' in g) g.letterSpacing = Math.round(fs * .06) + 'px'; var tw = g.measureText(txt).width, sx = Math.min(stretch, w * .96 / tw); g.translate(w/2, h/2 + fs*.05); g.scale(sx, 1); g.fillText(txt, 0, 0); }; }
  function decal(slot, tex, hex, mt){ var m = mat(slot, 'decal'), c = lin(hex); m.map = tex; m.color.setRGB(c[0], c[1], c[2]); m.metalness = mt || 0; m.roughness = mt ? .28 : .4; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.needsUpdate = true; return m; }
  function glow(slot, tex, hex, k){ var m = mat(slot, 'glow'), c = lin(hex); m.map = tex; m.emissiveMap = tex; m.emissive.setRGB(c[0], c[1], c[2]); m.emissiveIntensity = k; m.color.setRGB(0, 0, 0); m.depthWrite = false; m.needsUpdate = true; return m; }

  /* ---------- 換材質：把主模型裡某個零件的網格換成材質庫的材質，沒選時換回原本的 ---------- */
  function boxUV(mesh){   // 用位置算出以公尺為單位的 UV，貼圖才不會歪。原本的形狀留在 optG0，換回原廠材質時一起換回去
    var ud = mesh.userData; if(ud.optG1){ mesh.geometry = ud.optG1; return; } var g = mesh.geometry, p = g.attributes.position, n = g.attributes.normal, A = p.array.constructor, out = new Float32Array(p.count*2);
    mesh.updateWorldMatrix(true, false); var root = mvScene()._model; root.updateWorldMatrix(true, false); var M = root.matrixWorld.clone().invert().multiply(mesh.matrixWorld).elements, k = CARS[activeCar].scale || 1;
    for(var i=0;i<p.count;i++){ var x=p.getX(i),y=p.getY(i),z=p.getZ(i), X=(M[0]*x+M[4]*y+M[8]*z+M[12])*k, Y=(M[1]*x+M[5]*y+M[9]*z+M[13])*k, Z=(M[2]*x+M[6]*y+M[10]*z+M[14])*k, a=n.getX(i),b=n.getY(i),c=n.getZ(i);
      var nx=Math.abs(M[0]*a+M[4]*b+M[8]*c), ny=Math.abs(M[1]*a+M[5]*b+M[9]*c), nz=Math.abs(M[2]*a+M[6]*b+M[10]*c);
      if(nx>=ny && nx>=nz){ out[2*i]=Z; out[2*i+1]=Y; } else if(ny>=nz){ out[2*i]=X; out[2*i+1]=Z; } else { out[2*i]=X; out[2*i+1]=Y; } }
    var BA = p.isInterleavedBufferAttribute ? null : p.constructor; if(!BA) return;
    ud.optG0 = g; g = mesh.geometry = ud.optG1 = g.clone(); g.setAttribute('uv', new BA(out, 2));
  }
  function swap(host, re, m, hide, keepMap){
    host.traverse(function(o){ var ud = o.userData; if(!o.isMesh || (ud && (ud.libRim || ud.optPart))) return;
      var m0 = ud.optM0 || o.material; if(!re.test(m0.name || '')) return;
      var use = m || null, own = m && keepMap && m0.map;   // own：沿用原本的貼圖（車尾字樣），只換顏色和光澤
      if(m || hide) ud.optM0 = m0;
      if(own){ use = m0.clone(); use.color.copy(m.color); use.metalness = m.metalness; use.roughness = m.roughness; }
      if(use) use.side = 2;   // 有些模型的面是反的（AMG 後座），原材質是雙面，換上的也要雙面
      if(use && !own && (m.map || m.normalMap)) boxUV(o); else if(ud.optG0) o.geometry = ud.optG0;
      if(ud.optM0) o.material = use || ud.optM0;
      o.visible = !hide; if(!m && !hide) delete ud.optM0; });
  }

  /* CX-5 的廠徽和字樣，陰影是烤在車漆的明暗貼圖裡，零件拿掉還會留一圈黑；刪除字樣時換一張把那四塊補平的 */
  var SHADE = [[126,53,154,68],[19,74,46,89],[233,76,256,88],[644,35,672,47]];
  function badgeShade(host, del){
    var seen = []; host.traverse(function(o){ if(!o.isMesh || (o.userData && o.userData.optPart)) return; var m = o.material; if(!m.aoMap || !/^(Paint_Color|stripe_paint)/.test(m.name || '') || seen.indexOf(m) >= 0) return; seen.push(m); });
    seen.forEach(function(m){ var a0 = m.userData.ao0 || m.aoMap;
      if(!del){ if(m.userData.ao0){ m.aoMap = a0; delete m.userData.ao0; } return; }
      if(m.userData.ao0) return;
      if(!a0.optFlat){ var im = a0.image, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently:true }), k = im.width/1024; c.width = im.width; c.height = im.height; x.drawImage(im, 0, 0);
        SHADE.forEach(function(r){ var X = Math.round(r[0]*k), Y = Math.round(r[1]*k), w = Math.round((r[2]-r[0])*k), h = Math.round((r[3]-r[1])*k), d = x.getImageData(X, Y, w, h), p = d.data, all = [], i, j;
          for(i = 0; i < p.length; i += 4) if(p[i] > 150) all.push(p[i]); all.sort(function(a, b){ return a - b; }); var mid = all[all.length >> 1] || 200;
          for(j = 0; j < h; j++){ var row = []; for(i = 0; i < w; i++) if(p[4*(j*w+i)] > 165) row.push(p[4*(j*w+i)]); row.sort(function(a, b){ return a - b; }); var q = row.length > w*.25 ? row[Math.floor(row.length*.6)] : mid; for(i = 0; i < w; i++){ var n = 4*(j*w+i); if(p[n] < q*.96){ p[n] = p[n+1] = p[n+2] = q; } } }
          x.putImageData(d, X, Y); });
        var t = a0.clone(); t.source = new a0.source.constructor(c); t.needsUpdate = true; a0.optFlat = t; }
      m.userData.ao0 = a0; m.aoMap = a0.optFlat; });
  }

  /* ---------- 套用 ---------- */
  function hostOf(){ var sc = mvScene(), r = null; if(!sc || !sc._model) return null; sc._model.traverse(function(o){ if(!r && o.name === 'RIDE_BODY') r = o; }); return r || sc._model; }
  function groupOf(host, kind){ var g = null; host.children.forEach(function(c){ if(c.userData && c.userData.optKind === kind) g = c; }); return g; }
  function fitTo(M){ M.fromArray(OPT_FIT[carKey()]); if(!/^(w202|gt43)$/.test(carKey())){ var e = M.elements; e[12] += e[8]*.0016667; e[13] += e[9]*.0016667; e[14] += e[10]*.0016667; } }   // 量測檔讀到升降動畫第 1 格，車身低了 1.67 mm，掛上去時補回來
  function mount(host, kind, root){
    var g = groupOf(host, kind); if(g) return g;
    g = root.clone(false); g.name = 'opts_' + kind; g.userData = { optKind:kind }; g.matrixAutoUpdate = false; fitTo(g.matrix); g.matrixWorldNeedsUpdate = true;
    root.children.forEach(function(c){ var o = c.clone(true); o.visible = false; o.traverse(function(q){ q.userData = { optPart:c.name }; if(q.isMesh){ q.userData.slot = q.material.name; q.frustumCulled = false; } }); g.add(o); });
    host.add(g); return g;
  }
  function mountSeats(host, root){
    var g = groupOf(host, 'seats'); if(g) return g; var P = OPT_SEAT[carKey()];
    g = root.clone(false); g.name = 'opts_seats'; g.userData = { optKind:'seats' }; g.matrixAutoUpdate = false; fitTo(g.matrix); g.matrixWorldNeedsUpdate = true;
    [1,-1].forEach(function(sd){ root.children.forEach(function(c){ if(sd < 0 && /_fo$/.test(c.name)) return; var o = c.clone(true); o.visible = false; o.position.set(sd*P[0], P[1], P[2]); o.scale.setScalar(P[3] || 1); if(sd < 0 && !/_cr$/.test(c.name)) o.scale.x *= -1; o.updateMatrix(); o.traverse(function(q){ q.userData = { optPart:c.name }; if(q.isMesh){ q.userData.slot = q.material.name; q.frustumCulled = false; } }); g.add(o); }); });
    host.add(g); return g;
  }
  function show(g, name, mats){   // mats：材質，或 { 零件檔裡的材質名: 材質 }
    g.children.forEach(function(o){ if(o.userData.optPart !== name) return; o.visible = !!mats; if(!mats) return;
      o.traverse(function(q){ if(q.isMesh){ var m = mats.isMaterial ? mats : (mats[q.userData.slot] || mats._); if(m) q.material = m; q.castShadow = true; } }); });
  }
  function val(k){ var i = get(k); return i ? BY[k].v[i] : null; }
  function word(i){ return (OPT_TEXT[carKey()] || ['',''])[i]; }

  function applyExtParts(g){
    var v = val('blade'); show(g, 'blade', v && finish('blade', v));
    v = val('wtrim'); show(g, 'wtrim', v && finish('wtrim', v));
    v = val('bpil'); show(g, 'bpil', v && finish('bpil', v));
    show(g, 'pano', get('pano') && { opt_glossblack:mat('panoF','gloss'), opt_glass:mat('panoG','glass') });
    v = val('rails'); show(g, 'rails', v && finish('rails', v));
    var k = get('kit'); v = val('kit');
    var sport = k===1 || k===2, off = k===3 || k===4;
    show(g, 'sd_lip', sport && finish('lip', v)); show(g, 'sd_skirt', sport && finish('lip', v)); show(g, 'sd_diff', sport && mat('diff','gloss'));
    show(g, 'off_clad', off && finish('clad', v)); show(g, 'off_skid', off && mat('skid','silver'));
    v = val('dtxt'); ['R','L'].forEach(function(s){ show(g, 'txt_door_'+s, v && decal('dtxt', canvasTex('dt'+carKey(), 2048, 256, drawWord(word(0), 1.5, false)), v.sw, v.mt)); });
    v = val('stxt'); var body = v && v.f==='paint' ? bodyMat('tmp') : null, sm = v && decal('stxt', canvasTex('st'+carKey(), 1024, 170, drawWord(word(1), 1.25, true)), v.f ? '#0b0b0c' : v.sw, v.mt);
    if(body){ sm.color.copy(body.color); sm.metalness = body.metalness; sm.roughness = body.roughness; }
    ['R','L'].forEach(function(s){ show(g, 'txt_side_'+s, v && sm); });
    show(g, 'tailbar', get('bar') && mat('bar','light'));
    v = val('top'); var fm = null; if(get('open')){ if(v) fm = tinted('fold','canvas', v.sw); else hostOf().traverse(function(o){ var m0 = o.isMesh && (o.userData.optM0 || o.material); if(m0 && /^soft_top/.test(m0.name || '')) fm = m0; }); } show(g, 'fold', fm);   // 收起來的軟頂跟著軟頂的顏色
    show(g, 'privacy', get('priv') && mat('priv','privacy'));
    ['R','L'].forEach(function(s){ show(g, 'proj_'+s, get('proj') && glow('proj', canvasTex('pj'+carKey(), 1024, 1024, drawProj), '#fff3d6', 1.6)); });
    lights();
  }
  function drawProj(g, w, h){ var c = w/2, r = g.createRadialGradient(c, c, 0, c, c, c); r.addColorStop(0,'rgba(255,255,255,.55)'); r.addColorStop(.62,'rgba(255,255,255,.34)'); r.addColorStop(.86,'rgba(255,255,255,.10)'); r.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = w*.008; g.beginPath(); g.arc(c, c, w*.36, 0, 7); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + w*.15 + 'px Arial, sans-serif'; var t = word(0), tw = g.measureText(t).width, s = Math.min(1.25, w*.60/tw); g.save(); g.translate(c, c); g.scale(s, 1); g.fillText(t, 0, 0); g.restore(); }

  function lights(){   // 燈條跟著發動引擎亮
    if(!LIBM) return; var i = get('bar'); if(!i) return; var m = mat('bar','light'), on = state.lights;
    if(i===2){ m.color.setRGB(on ? .05 : .16, on ? .14 : .24, on ? .20 : .30); m.emissive.setRGB(.14, .56, 1); } else { m.color.setRGB(on ? .7 : .22, .008, .008); m.emissive.setRGB(1, .012, .012); }
    m.emissiveIntensity = on ? (i===2 ? 1.05 : 1.5) : .04;
  }

  var PIPE = '(Stitching|Costuraa_SW|Intcolor1Mtl)$', PIPE_F = new RegExp('^iv_seat_f.*' + PIPE), PIPE_O = new RegExp('^(?!iv_seat_f|Intcolor1Mtl).*' + PIPE);   // 模型本來就有的紅滾邊（Macan）、紅縫線（Q50）：選了縫線顏色就一起換
  function applyMainSwaps(host){
    swap(host, PIPE_O, null); swap(host, PIPE_F, null);
    var v = val('mirc'); swap(host, /^mirror_cap$/, v && mat('mirc','carbon'));
    v = val('tip'); swap(host, /^exhaust_tip/, v && finish('tip', v));
    v = val('top'); var op = !!get('open'); swap(host, /^soft_top/, v && tinted('top','canvas', v.sw), op); swap(host, /^soft_win/, null, op);
    v = val('badge'); swap(host, /^rear_badge/, v && !v.del && finish('badge', v), v && v.del, true); swap(host, /^rear_ink/, null, v && v.del); if(carKey() === 'cx5') badgeShade(host, v && v.del);
    // 車內
    var plain = BASE_SEAT[carKey()] && inUse(), ih = state.intHex || (INTERIOR[state.int] || INTERIOR[0]).hex;   // X5、CX-5 的車內貼圖太糊，坐進去時整個換成皮革
    v = val('whl'); var wh = v ? mat('whl', v.f) : plain && lifted('ivW','leather', '#141416'); swap(host, /^iv_wheel\|/, wh); swap(host, /^iv_wheel2/, v && v.c ? mat('whlC','carbon') : wh);
    swap(host, /^interior_gauges$/, carKey() === 'w202' && get('gauge') && mat('spD','satin'));   // W202 模型的錶做在方向盤下半圈，換底色時蓋掉，不然會變四個錶
    v = val('cons'); swap(host, /^iv_cons/, v ? tinted('cons', v.f || 'leather', v.sw) : plain && lifted('ivC','leather', '#1b1c1f'));
    v = val('span'); var sp = v && tinted('span', v.f, v.sw);
    v = val('bpil'); swap(host, /^iv_hoop/, v && (v.f === 'carbon' ? mat('hoop', 'carbonfine') : finish('bpil', v))); v = val('cargo'); swap(host, /^iv_deck/, v && tinted('cargo', v.f, '#1b1b1e'));
    v = val('dash'); swap(host, /^iv_(dash|door)/, v ? tinted('dash','leather', v.sw) : plain && lifted('ivD','leather', ih));
    var duo = (typeof INTERIOR !== 'undefined' && !state.intHex && INTERIOR[state.int] && INTERIOR[state.int].seat) ? INTERIOR[state.int].seat : null, key = carKey(), sw = seatNow(), hideF = sw > 0;
    swap(host, /^iv_seat_f\|/, duo && !hideF && tinted('seat','leather', duo), hideF); swap(host, /^iv_seat_fp/, !hideF && sp, hideF);
    swap(host, /^iv_void/, null, key === 'cx5' && inUse()); swap(host, /^iv_in/, key === 'cx5' && inUse() && lifted('ivIn','satin', '#1b1c1f'));
    v = val('belt'); swap(host, /^iv_belt/, v && tinted('belt','belt', v.sw));
    swap(host, /^iv_seat_r/, (duo || plain) && lifted('seat','leather', seatHex()));
    v = val('st'); if(v){ swap(host, PIPE_O, tinted('pipe','plain', v.sw)); swap(host, PIPE_F, tinted('pipe','plain', v.sw), hideF); }
  }
  function inUse(){ return (typeof interiorView !== 'undefined' && interiorView) || INT.some(get); }
  function seatNow(){ return get('seat') || (inUse() ? BASE_SEAT[carKey()] || 0 : 0); }   // 現在前座是哪一張：0＝模型原本的
  window.optSeatFrom = function(){ return ['', 'q50', 'gt43', 'mustang'][get('seat') || BASE_SEAT[carKey()] || 0]; };   // 現在的座椅是哪台車的（署名用）
  function seatHex(){ var it = INTERIOR[state.int] || INTERIOR[0]; return state.intHex || it.seat || it.hex; }

  function applyIntParts(g, gs){
    var sw = seatNow(), v = val('span'), sp = v ? tinted('span', v.f, v.sw) : mat('spD','satin'); v = val('center'); var pat = BY.pat.v[get('pat')] || BY.pat.v[0], cm = v && tinted('center', pat.f, v.sw);
    show(g, 'seat_c', cm); show(g, 'seat_cf', !sw && cm);
    v = val('st'); var th = v && tinted('thread','thread', v.sw); show(g, 'stitch', th); show(g, 'stitch_f', !sw && th);
    v = !/^(macan|q50|mazda3|mustang|gt43)$/.test(carKey()) && val('belt'); show(g, 'belts', v && {   // 這五台模型自己就有安全帶，直接換色
      opt_belt:tinted('belt','belt', v.sw), opt_dark:mat('beltD','satin'), opt_silver:mat('extS','silver'), opt_red:tinted('beltR','plain', '#8e1219') });
    var c = get('crest'), ct = c && canvasTex('cr'+carKey(), 512, 128, drawWord(word(0), 1.25, false)), em = c && c < 3 && decal('crest', ct, '#050506', 0);
    if(em){ em.roughness = .75; em.opacity = .9; } if(c === 3) em = glow('crestG', ct, '#ffe9c4', 1.8);
    show(g, 'crest_f', !sw && em); show(g, 'crest_r', c === 2 && em);
    v = val('sback'); var bk = v && v.f !== 'net' && tinted('sback','leather', seatHex()), nt = v && v.f === 'net' && { opt_net:mat('net','net'), opt_dark:mat('spD','satin') };
    show(g, 'sback', !sw && bk); show(g, 'snet', !sw && nt); show(g, 'stitch_b', !sw && bk && th); show(g, 'sbase', sw && sp); show(g, 'sside', !sw && val('span') && { opt_leather:sp, opt_dark:th || tinted('spT','plain', '#3a3b3e') });
    if(gs) for(var n = 1; n < 4; n++){ var on = sw === n, S = 's'+n;
      show(gs, S, on && { opt_leather:lifted('spL','leather', seatHex()), opt_dark:sp, opt_silver:mat('extS','silver'), opt_thread:th || tinted('spT','plain', '#3a3b3e') });
      show(gs, S+'_c', on && cm); show(gs, S+'_st', on && th); show(gs, S+'_cr', on && em); show(gs, S+'_bk', on && bk); show(gs, S+'_bs', on && bk && th); show(gs, S+'_nt', on && nt); }
    var tub = carKey() === 'cx5' && inUse(); show(g, 'tub', tub && mat('carpet','carpet')); show(g, 'tub_con', tub && mat('spD','satin')); show(g, 'tub_seat', tub && lifted('seatR','leather', seatHex()));
    v = val('liner'); show(g, 'liner', v ? tinted('liner','suede', v.sw) : BASE_SEAT[carKey()] && inUse() && tinted('liner','suede', '#3c3d40')); v = val('grab'); show(g, 'grab', v && { opt_leather:tinted('grab', v.f, '#1b1b1e'), opt_dark:mat('spD','satin') });
    v = get('arm'); show(g, 'armtxt', v && decal('arm', canvasTex('cr'+carKey(), 512, 128, drawWord(word(0), 1.25, false)), v === 2 ? '#b9bcc0' : '#050506', v === 2 ? .85 : 0));
    v = val('mark'); show(g, 'wmark', v && tinted('mark','plain', v.sw));
    v = val('gauge') || (carKey() === 'macan' && inUse() && { sw:'#1a1b1d' }); show(g, 'gauge_l', v && dial('gL'+get('gauge'), v.sw, 0)); show(g, 'gauge_r', v && dial('gR'+get('gauge'), v.sw, 1)); show(g, 'gauge_rim', v && mat('spD','satin'));
    var p = get('pod'); show(g, 'pod', p && mat('pod','satin')); show(g, 'pod_face', p && dial('pod'+p, '#0d0e10', p+1));
    show(g, 'hud', get('hud') && glow('hud', canvasTex('hud', 1024, 512, drawHud), '#dff3ff', 1.5));
    v = val('deco'); show(g, 'deco', v && (v.f === 'leather' ? tinted('decoL','leather', v.sw) : finish('deco', v)));
    v = val('mats'); show(g, 'mat_base', v && mat('matB','suede')); show(g, 'mat_edge', v && tinted('matE','leather', v.sw)); show(g, 'mat_txt', v && decal('matT', canvasTex('mt'+carKey(), 512, 128, drawWord(word(0), 1.3, false)), v.sw, 0));
    v = val('sill'); show(g, 'sill', v && mat('sill', v.f)); show(g, 'sill_txt', v && glow('sillT', canvasTex('sl'+carKey(), 1024, 128, function(c, w, h){ c.translate(w, h); c.rotate(Math.PI); drawWord(word(0), 1.5, false)(c, w, h); }), '#eaf6ff', 2));
    v = val('pedal'); show(g, 'pedals', v && { opt_alu:mat('pedal','alu'), opt_dark:mat('pedalD','satin') });
    v = val('cargo'); show(g, 'cargo', v && tinted('cargo', v.f, '#1b1b1e')); show(g, 'cargo_st', v && tinted('cargoS','thread', (val('st')||{}).sw || '#8c8e8f'));
    show(g, 'extg', get('extg') && { opt_red:tinted('extR','paint','#b0151c'), opt_dark:mat('extD','satin'), opt_silver:mat('extS','silver') });
    v = val('folio'); var fo = v && { opt_leather:tinted('folio','leather', v.sw), opt_silver:mat('extS','silver') }; show(g, 'folio', !sw && fo); if(gs) for(n = 1; n < 4; n++) show(gs, 's'+n+'_fo', sw === n && fo);   // 換了椅子就放在換上的那張椅面上
    v = val('key'); show(g, 'keyp', v && { opt_leather:v.sw === 'body' ? bodyMat('key') : tinted('key','leather', v.sw), opt_silver:mat('extS','silver') });
  }
  /* 錶面：0 轉速 1 時速 2 碼表 3 羅盤 */
  function dial(slot, hex, kind){
    var key = slot + hex, tex = canvasTex(key, 512, 512, function(g, w){
      var c = w/2, R = w*.485, light = (function(){ var l = lin(hex); return l[0]*.3+l[1]*.59+l[2]*.11 > .25; })(), ink = light ? '#141517' : '#f2f1ec';
      g.fillStyle = hex; g.beginPath(); g.arc(c, c, R, 0, 7); g.fill(); g.lineWidth = w*.018; g.strokeStyle = '#a9abad'; g.beginPath(); g.arc(c, c, R - w*.009, 0, 7); g.stroke();
      g.strokeStyle = g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = 'round';
      var full = kind >= 2, a0 = full ? -Math.PI/2 : Math.PI*.75, span = full ? Math.PI*2 : Math.PI*1.5, big = [8, 13, 12, 8][kind], sub = [5, 2, 5, 3][kind], n = big*sub;
      for(var i=0;i<=(full ? n-1 : n);i++){ var a = a0 + span*i/n, b = i%sub===0, r0 = R*(b ? .82 : .88), r1 = R*.94; g.lineWidth = w*(b ? .012 : .005); if(kind===0 && i >= n*.82) g.strokeStyle = '#c4161c'; else g.strokeStyle = ink; g.beginPath(); g.moveTo(c+Math.cos(a)*r0, c+Math.sin(a)*r0); g.lineTo(c+Math.cos(a)*r1, c+Math.sin(a)*r1); g.stroke();
        if(b){ var t = kind===0 ? i/sub : kind===1 ? i/sub*20 : kind===2 ? (i ? i/sub*5 : 60) : ['N','NE','E','SE','S','SW','W','NW'][i/sub]; if(kind===1 && (i/sub)%2) continue; g.font = '700 ' + w*(kind===1 ? .066 : kind===3 ? .10 : .088) + 'px Arial, sans-serif'; g.fillText(t, c+Math.cos(a)*R*.66, c+Math.sin(a)*R*.66); } }
      g.font = '500 ' + w*.05 + 'px Arial, sans-serif'; g.fillText(['×1000 r/min','km/h','SPORT CHRONO',''][kind], c, c + R*(kind===2 ? .30 : .34));
      var na = full ? (kind===3 ? -Math.PI*.42 : -Math.PI/2) : a0 + span*(kind===0 ? .10 : 0); g.strokeStyle = kind===3 ? '#c4161c' : '#d3221f'; g.lineWidth = w*.016; g.beginPath(); g.moveTo(c - Math.cos(na)*R*.14, c - Math.sin(na)*R*.14); g.lineTo(c + Math.cos(na)*R*.78, c + Math.sin(na)*R*.78); g.stroke();
      g.fillStyle = '#1a1b1d'; g.beginPath(); g.arc(c, c, R*.09, 0, 7); g.fill(); });
    var m = mat(slot, 'decal'); m.map = tex; m.emissiveMap = tex; m.emissive.setRGB(1, 1, 1); m.emissiveIntensity = kind >= 2 ? .25 : .18; m.color.setRGB(1, 1, 1); m.roughness = .3; m.needsUpdate = true; return m;
  }
  function drawHud(g, w, h){ g.fillStyle = g.strokeStyle = '#fff'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = '700 ' + h*.44 + 'px Arial, sans-serif'; g.fillText('50', w*.06, h*.60); g.font = '500 ' + h*.12 + 'px Arial, sans-serif'; g.fillText('km/h', w*.09, h*.78);
    g.lineWidth = h*.028; g.beginPath(); g.arc(w*.46, h*.43, h*.18, 0, 7); g.stroke(); g.font = '700 ' + h*.17 + 'px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('60', w*.46, h*.49);
    g.lineWidth = h*.07; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w*.66, h*.66); g.lineTo(w*.66, h*.36); g.lineTo(w*.80, h*.36); g.stroke(); g.beginPath(); g.moveTo(w*.79, h*.20); g.lineTo(w*.88, h*.36); g.lineTo(w*.79, h*.52); g.closePath(); g.fill(); g.font = '500 ' + h*.12 + 'px Arial, sans-serif'; g.textAlign = 'left'; g.fillText('200 m', w*.66, h*.82); }

  var EXT = ['open','kit','blade','wtrim','bpil','pano','rails','dtxt','stxt','bar','proj','priv'], INT = ['seat','liner','grab','arm','center','st','belt','crest','sback','mark','gauge','pod','hud','deco','mats','sill','pedal','cargo','extg','folio','key'], _tok = 0;
  window.applyOpts = function(){
    syncOpts(); if(typeof updateCredit === 'function') updateCredit();
    var sc = mvScene(); if(!sc || !sc._model || activeCar < 0 || !OPT_FIT[carKey()]) return Promise.resolve();
    var tok = ++_tok, model = mv.model, host = hostOf(), key = carKey(), it = INTERIOR[state.int], any = OPTS.some(function(o){ return get(o.k); }) || (it && it.seat && !state.intHex);
    if(!any && !(BASE_SEAT[key] && inUse()) && !host.userData.optTouched) return Promise.resolve();
    host.userData.optTouched = true;
    var needE = EXT.some(get), needI = (inUse() && (INT.some(get) || BASE_SEAT[key])) || (hasPart('sside')() && get('span')), needS = !!seatNow();
    var bad = 0, soft = function(p){ return p && p.catch(function(){ bad++; return null; }); };
    var js = [loadMats(), (needE || groupOf(host,'ext')) ? loadGLB(key + '-ext') : null, (needI || groupOf(host,'int')) ? loadGLB(key + '-int') : null, (needS || groupOf(host,'seats')) ? loadGLB('seats-int') : null];
    return Promise.all([js[0]].concat(js.slice(1).map(soft))).then(function(r){
      if(tok !== _tok || mv.model !== model) return;
      applyMainSwaps(sc._model);
      if(r[1]) applyExtParts(mount(host, 'ext', r[1]));
      if(r[2]) applyIntParts(mount(host, 'int', r[2]), r[3] && mountSeats(host, r[3]));
      rerender(); if(bad) fail();
    }, fail);
    function fail(){ if(tok === _tok && typeof toast === 'function') toast('有零件沒載到，請再點一次'); }
  };
  /* X5、CX-5 坐進車內要換上別台的座椅和內裝件，不先載好會看到一片黑：車載完、閒下來就先抓（省流量模式不抓） */
  var _pre = {};
  function preload(){ var k = carKey(); if(!BASE_SEAT[k] || _pre[k] || (navigator.connection && navigator.connection.saveData)) return; Promise.all([loadMats(), loadGLB(k + '-int'), loadGLB('seats-int')]).then(function(){ _pre[k] = true; }, function(){}); }
  mv.addEventListener('load', function(){ setTimeout(preload, 1500); });
  window.optsReady = function(){ var k = carKey(); return !BASE_SEAT[k] || !!_pre[k] || !!(hostOf() && groupOf(hostOf(), 'int')); };
  window.optsRepaint = function(){ if(LIBM && state.x && (activeCar >= 0) && OPTS.some(function(o){ var i = get(o.k); return i && (o.v[i].f === 'paint' || o.v[i].sw === 'body'); })) applyOpts(); };   // 換車色時，跟車身同色的零件一起換
  window.optsLights = function(){ lights(); rerender(); };

  /* ---------- 輪圈尺寸：輪圈半徑每吋加 12.7 mm，胎壁照比例變薄（輪胎外徑不變，跟實車升級一樣） ---------- */
  window.rimPlus = function(){ return get('size') * .0127; };
  window.applyWheelSize = function(host, fit){
    var add = rimPlus(); if(!add && !host.userData.sized) return; host.userData.sized = true; host.updateMatrixWorld(true);
    var inv = host.matrixWorld.clone().invert(), U = fit.up, L = fit.ln, T = fit.lat, k = fit.k;
    function near(p){ var b = null, bd = 1e9; fit.w.forEach(function(w){ var d = Math.hypot(p[U]-w.c[U], p[L]-w.c[L], (p[T]-w.o)*.5); if(d < bd){ bd = d; b = w; } }); return b; }
    var tyres = [], stock = [];
    host.traverse(function(o){
      if(/^stock_rim_/.test(o.name)){ stock.push(o); return; }
      if(!o.isMesh || (o.userData && (o.userData.libRim || o.userData.optPart))) return;
      var inW = false, st = false; for(var p = o; p; p = p.parent){ if(p.name === 'WHEELS') inW = true; if(/^stock_rim_/.test(p.name)) st = true; if(p.userData && p.userData.libRim) st = true; }
      if(!st && (/_tire_/.test(o.name) || (inW && !/disk|disc|calip|callip|brake/i.test(o.material.name)))) tyres.push(o);
    });
    // 原廠輪圈有的四顆合成一塊，所以跟輪胎一樣逐點算：每個點對最近的輪心等比放大
    stock.forEach(function(n){ n.traverse(function(o){ if(o.isMesh && tyres.indexOf(o) < 0){ o.userData.rimMesh = true; tyres.push(o); } }); });
    tyres.forEach(function(o){
      var g0 = o.userData.tyre0 || o.geometry; if(!add){ if(o.userData.tyre0){ o.geometry = o.userData.tyre0; delete o.userData.tyre0; } return; }
      o.userData.tyre0 = g0; var P = g0.attributes.position, n = P.count, M = inv.clone().multiply(o.matrixWorld), Mi = M.clone().invert(), v = o.position.clone(), a = new Float32Array(n*3), H = new Float32Array(n*3), W = new Array(n), Rt = new Map(), i, r;
      for(i = 0; i < n; i++){ v.fromBufferAttribute(P, i).applyMatrix4(M); var p = v.toArray(), w = near(p); r = Math.hypot(p[U]-w.c[U], p[L]-w.c[L]) / k; H.set(p, i*3); W[i] = w; if(r < w.R*1.6) Rt.set(w, Math.max(Rt.get(w) || 0, r)); }
      for(i = 0; i < n; i++){ var q = [H[i*3], H[i*3+1], H[i*3+2]], x = W[i], R = x.R, top = Rt.get(x) || R*1.3; r = Math.hypot(q[U]-x.c[U], q[L]-x.c[L]) / k; var lat = (q[T]-x.o)*x.s/k;
        if(o.userData.rimMesh){ var fr = (R + add) / R; q[U] = x.c[U] + (q[U]-x.c[U])*fr; q[L] = x.c[L] + (q[L]-x.c[L])*fr; }
        else if(r > R*.90 && r < top && lat > -.34){ var r2 = r < R ? R*.90 + (r - R*.90) * (R*.10 + add) / (R*.10) : R + add + (r - R) * (top - R - add) / (top - R), f = r2 / r; q[U] = x.c[U] + (q[U]-x.c[U])*f; q[L] = x.c[L] + (q[L]-x.c[L])*f; }
        v.fromArray(q).applyMatrix4(Mi).toArray(a, i*3); }
      var g = g0.clone(), BA = P.isInterleavedBufferAttribute ? g0.index.constructor : Object.getPrototypeOf(P.constructor.prototype).isBufferAttribute ? Object.getPrototypeOf(P.constructor.prototype).constructor : P.constructor; g.setAttribute('position', new BA(a, 3)); o.geometry = g;
    });
  };

  /* ---------- 介面 ---------- */
  var SW = { carbon:'repeating-linear-gradient(45deg,#1a1b1d 0 4px,#3b3d41 4px 8px)', alu:'linear-gradient(135deg,#e4e6e8,#a9adb1 50%,#d9dbdd)', blackalu:'linear-gradient(135deg,#55585c,#1d1e20 50%,#46484b)', walnut:'linear-gradient(100deg,#4a2b18,#7a4c2c 40%,#53301b 70%,#86583a)', none:'linear-gradient(to top right,#fff 47%,#b0151c 48% 52%,#fff 53%)' };
  function swBg(v){ return v.sw === 'body' ? 'var(--body-sw,#aeb4bb)' : (SW[v.sw] || v.sw || ''); }
  function build(){
    var anchor = document.getElementById('opt-plate'); if(!anchor) return;
    SECS.forEach(function(s){
      var sec = document.createElement('section'); sec.className = 'opt'; sec.id = 'opt-x-' + s[0];
      sec.innerHTML = '<h2><button type="button" class="opt-h" aria-expanded="false" aria-controls="ob-x-'+s[0]+'"><span class="t">'+s[1]+'</span><span class="val" id="val-x-'+s[0]+'"></span><svg class="lic chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 15-6-6-6 6" /></svg></button></h2><div class="opt-b" id="ob-x-'+s[0]+'" hidden></div>';
      var h = sec.querySelector('.opt-h'), b = sec.querySelector('.opt-b');
      h.addEventListener('click', function(){ var on = h.getAttribute('aria-expanded') !== 'true'; h.setAttribute('aria-expanded', on ? 'true' : 'false'); b.hidden = !on; });
      if(s[0] === 'set'){ var row0 = document.createElement('div'); row0.className = 'x-tiles'; row0.setAttribute('role','group'); row0.setAttribute('aria-label','整套搭配');
        SETS.forEach(function(q){ var t = document.createElement('button'); t.type = 'button'; t.className = 'x-tile'; t.innerHTML = '<span>' + q.n + '</span>'; t.onclick = function(){ pickSet(q); }; row0.appendChild(t); }); var g0 = document.createElement('div'); g0.className = 'grp'; g0.appendChild(row0); b.appendChild(g0); }
      OPTS.filter(function(o){ return o.sec === s[0]; }).forEach(function(o){ b.appendChild(groupFor(o)); });
      anchor.parentNode.insertBefore(sec, anchor);
    });
    OPTS.filter(function(o){ return o.into; }).forEach(function(o){ var q = document.querySelector(o.into); if(q) q.parentNode.insertBefore(groupFor(o), q); });
  }
  function groupFor(o){
        var d = document.createElement('div'); d.className = 'grp'; d.id = 'x-' + o.k;
        d.innerHTML = '<div class="grp-h"><span class="nm">' + o.name + '</span> <output></output></div>';
        var row = document.createElement('div'); row.setAttribute('role','group'); row.setAttribute('aria-label', o.name); row.className = o.ui === 'sw' ? 'swatches x-sw' : 'x-tiles';
        o.v.forEach(function(v, i){
          var t = document.createElement('button'); t.type = 'button'; t.dataset.i = i;
          if(o.ui === 'sw'){ t.className = 'swatch' + (v.sw ? '' : ' off'); if(v.sw) t.style.background = swBg(v); t.setAttribute('aria-label', v.n); t.innerHTML = '<span class="tip" aria-hidden="true">' + v.n + '</span>'; }
          else { t.className = 'x-tile'; t.innerHTML = (v.sw ? '<i style="background:' + swBg(v) + '" aria-hidden="true"></i>' : '') + '<span>' + v.n + '</span>'; }
          t.onclick = function(){ pick(o, i); }; row.appendChild(t);
        });
        d.appendChild(row); return d;
  }
  function pickSet(q){
    state.x = Object.assign({}, state.x || {}); Object.keys(q.x).forEach(function(k){ if(q.x[k]) state.x[k] = q.x[k]; else delete state.x[k]; });
    if(q.int != null){ state.int = q.int; state.intHex = null; applyInterior(); }
    applyOpts(); refresh(); if(q.inside && canInside()) lookInside(q.inside); else focusView(q.cam || 'front'); toast('已套用「' + q.n + '」，下面可以逐項調整');
  }
  window.optSets = SETS; window.optSet = function(i){ pickSet(SETS[i]); };
  function pick(o, i){
    if(!state.x) state.x = {}; if(o.bind) state[o.bind] = i; else if(i) state.x[o.k] = i; else delete state.x[o.k];
    if(o.k === 'size') applyRim();
    if(i && o.need && !get(o.need)) state.x[o.need] = 1;                    // 椅面車縫要先有中央椅面
    if(!i && !o.bind) OPTS.forEach(function(q){ if(q.need === o.k) delete state.x[q.k]; });
    if((o.k === 'bar' || o.k === 'head') && i && !state.lights && typeof setLightsOnly === 'function') setLightsOnly(true);   // 燈亮著才看得到顏色
    else if(o.bind && typeof applyLights === 'function') applyLights();
    var p = applyOpts(); refresh();
    var lk = (o.look && o.look()) || o.inside; if(lk && canInside()) lookInside(lk); else focusView(o.cam || 'side');
    if(o.act) o.act(i);
    return p;
  }
  window.optPick = function(k, i){ return pick(BY[k], i); };
  /* 圖卡下方的「開篷／關篷」：有敞篷選項的車才出現（以後加敞篷車會自己出現），跟右欄「車頂」的敞篷是同一個開關；不動鏡頭 */
  var topBtn = document.getElementById('top-btn');
  function syncTop(){ var a = activeCar >= 0 && !!BY.open.avail(); topBtn.hidden = !a; if(a) topBtn.lastChild.textContent = get('open') ? ' 關篷' : ' 開篷'; }
  topBtn.onclick = function(){ if(!state.x) state.x = {}; if(get('open')) delete state.x.open; else state.x.open = 1; applyOpts(); refresh(); };
  function syncOpts(){
    syncTop();
    var box = document.getElementById('opt-x-kit'); if(!box) return;
    if(activeCar < 0){ SECS.forEach(function(s){ document.getElementById('opt-x-' + s[0]).hidden = true; }); OPTS.forEach(function(o){ if(o.into) document.getElementById('x-' + o.k).hidden = true; }); return; }   // 自己拖進來的車模沒有這些零件
    document.documentElement.style.setProperty('--body-sw', state.extHex || EXTERIOR[state.ext].hex);
    function one(o){ var a = !!o.avail(), d = document.getElementById('x-' + o.k), i = get(o.k); if(!d) return 0; d.hidden = !a; if(!a) return -1;
      if(o.label) d.querySelector('.nm').textContent = o.label();
      if(o.zero) d.lastChild.firstChild.lastChild.textContent = o.zero();
      d.querySelector('output').textContent = o.zero && !i ? o.zero() : o.k === 'seat' && !i && BASE_SEAT[carKey()] ? '標準（舒適椅）' : o.v[i].n;
      Array.prototype.forEach.call(d.lastChild.children, function(t){ if(o.skip) t.hidden = !!o.skip(+t.dataset.i); var on = +t.dataset.i === i; t.classList.toggle(o.ui === 'sw' ? 'sel' : 'active', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      return i ? 1 : 0; }
    SECS.forEach(function(s){ var any = 0, vis = s[0] === 'set'; OPTS.forEach(function(o){ if(o.sec !== s[0]) return; var r = one(o); if(r >= 0) vis = true; if(r > 0) any++; });
      document.getElementById('opt-x-' + s[0]).hidden = !vis; document.getElementById('val-x-' + s[0]).textContent = s[0] === 'set' ? SETS.length + ' 組' : any ? '已選 ' + any + ' 項' : '原廠'; });
    OPTS.forEach(function(o){ if(o.into) one(o); });
  }
  window.syncOpts = syncOpts;

  /* 車內各個角度：前座視線往哪看、鏡頭移到哪（公尺，相對眼睛的位置：右、前、上） */
  // 角度是鏡頭相對注視點的仰角：小於 90＝往下看、大於 90＝往上看
  var LOOK = { dash:[0,82,0,0,0], drv:{ drv:1, at:[0,.02,.60], yaw:0, phi:76 }, seat:[158,72,.02,.42,.10], back:{ at:[0,-.62,.52], yaw:36, phi:78 }, span:{ at:[.02,.36,.40], yaw:148, phi:66 }, cons:{ at:[-.30,.02,.52], yaw:46, phi:52 }, up:{ at:[0,.12,.52], yaw:0, phi:140 }, grab:{ at:[-.10,.10,.62], yaw:72, phi:108 }, floor:{ at:[-.03,.12,.60], yaw:-10, phi:40 }, floorR:{ at:[.08,.05,.60], yaw:36, phi:42 }, sill:{ at:[-.60,.36,.52], yaw:-90, phi:20 }, seatR:[82,50,.05,.18,.05], console:[30,46,.10,.10,.02],
    hoop:{ at:[-.08,-.52,.68], yaw:52, phi:74 }, deck:{ at:[0,-.32,.75], yaw:180, phi:48 }
  };   // hoop、deck 是 MX-5 的防滾拱和後置物平台
  function lookInside(k){
    var A = LOOK[k];
    if(A && !Array.isArray(A)){ if(!interiorView) enterInterior(); var P = OPT_SEAT[carKey()], h = hostOf(); if(!P || !h) return; h.updateWorldMatrix(true, false);
      var M = h.matrixWorld.clone(), F = M.clone(); F.fromArray(OPT_FIT[carKey()]); M.multiply(F); var q = h.position.clone().set(A.drv ? -P[0] : A.at[0], P[1] + A.at[1], P[2] + A.at[2]).applyMatrix4(M); mvScene().target.worldToLocal(q);
      var iv0 = CARS[activeCar].iv || { axis:'z', fwd:1 }, b0 = iv0.axis === 'x' ? (iv0.fwd>0 ? 270 : 90) : (iv0.fwd>0 ? 180 : 0);
      mv.cameraTarget = q.x + 'm ' + q.y + 'm ' + q.z + 'm'; mv.cameraOrbit = (b0 - A.yaw) + 'deg ' + A.phi + 'deg 0.03m'; mv.jumpCameraToGoal(); return; }
    if(!interiorView) enterInterior(); var L = LOOK[k]; if(!L) return;
    var car = CARS[activeCar], iv = car.iv || { axis:'z', fwd:1 }, base = iv.axis === 'x' ? (iv.fwd>0 ? 270 : 90) : (iv.fwd>0 ? 180 : 0), t = mv._ivEye; if(!t) return;
    var f = iv.axis === 'x' ? [iv.fwd,0] : [0,iv.fwd], r = [-f[1], f[0]];   // 車頭方向、車右方向（x,z）
    mv.cameraTarget = (t[0] + f[0]*L[3] + r[0]*L[2]) + 'm ' + (t[1] + L[4]) + 'm ' + (t[2] + f[1]*L[3] + r[1]*L[2]) + 'm';
    mv.cameraOrbit = (base - L[0]) + 'deg ' + L[1] + 'deg 0.03m'; mv.jumpCameraToGoal();
  }
  window.optLook = lookInside;
  build();
})();
