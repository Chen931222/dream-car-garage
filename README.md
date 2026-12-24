# dream-car-garage — 夢想車庫

九台車放在同一座車庫裡：一台是我自己的 1993 Mercedes-Benz W202，另外八台是想過的車。
可以看攝影棚的 360 度轉盤、換車色、換輪圈、聽引擎聲，九台都能坐進車內。

線上版：https://dream-car-garage.chenchen931222.workers.dev

## 頁面

`web-deploy/` 是實際部署的內容，用 Cloudflare Workers 的靜態資產服務（設定見 `wrangler.jsonc`）。

| 頁面 | 檔案 | 內容 |
|---|---|---|
| 首頁 | `web-deploy/index.html` | 九台車的攝影棚 360 度轉盤。滾動換車，拖曳旋轉。`/#mx5` 這種網址直接停在那台車 |
| 九台車 | `web-deploy/cars/index.html` | 照車型篩選、照馬力或加速排序、三台並排比規格（`?vs=w202,mx5,x5` 可以分享） |
| 車款介紹 | `web-deploy/cars/<車>.html` | 每台一頁：正側面換色、三段故事配實景照、引擎聲、改裝示範、近拍卡片（點了會帶著同一套配置進配置器）、內裝、標了長寬高的規格 |
| 配置器 | `web-deploy/garage.html` | 即時 3D（`<model-viewer>`）：換色、輪圈、卡鉗、場景、引擎聲、車內視角、分享連結 |
| 輪圈圖鑑 | `web-deploy/wheels.html` | 可以換的輪圈，每顆都能裝在九台車上看 |
| 導覽 | `web-deploy/intro.html` | 每個功能為什麼這樣做 |
| 來源 | `web-deploy/sources.html` | 每台車的模型作者、授權，以及我做了哪些修改 |

其他檔案：

- `web-deploy/*.glb`：Draco 壓縮後的模型，每台 0.7–3.9 MB
- `web-deploy/tt/<車>/000..143.webp`：首頁的轉盤影格，每台 144 張、每 2.5° 一張，1280 寬，3.1–4.3 MB（分批下載，沒拖曳的話每台約載六成）。手機、小筆電、省流量模式用這份
- `web-deploy/tt1920/`、`tt2560/`：同一批影格的大螢幕版，每台 4.6–6.3 MB、6.3–8.5 MB。首頁依「畫面上影格多寬 × 螢幕像素密度」挑一份。這兩份不進版本庫（每重渲一次就多一份），部署時照樣上傳
- `web-deploy/scene/`：車庫場景。`garage.glb`（709 KB，手機用 `garage-m.glb`）是在 Blender 蓋好、光影先算成貼圖的 3D 房間；`garage-scene.js` 負責擺到車的位置、讓開擋住鏡頭的牆、畫地板倒影。選到「車庫」才下載。打包程式是 `tools/pack_garage_v1.mjs`。
- `web-deploy/opts.js`、`web-deploy/opts/`：改裝選項（外觀套件、天窗、座椅、縫線、方向盤等，每台 53 項）。每台車的外觀件和車內件各一個小檔，共用座椅和材質各一個，全部約 8 MB，選到才載入
- `web-deploy/tyres.js`：輪胎花紋和胎壁，照每台車原本輪胎的剖面在瀏覽器裡產生；也負責把改裝輪圈的寬度收在輪胎裡、換圈時把原本的輪轂蓋掉
- `web-deploy/cars/`：車款頁。九個 HTML、`index.html`、`site-data.js`、`sitemap.xml` 和輪圈圖鑑、來源頁的頁尾都由 `tools/build_cars_v1.mjs` 從配置器與首頁的資料產生，改車名、規格、故事後重跑一次，不要直接改產生的檔；`node tools/build_cars_v1.mjs --check` 會檢查有沒有忘記重跑。`cars/img/` 是 Blender 渲染的照片，486 張、33 MB，看到哪載到哪。「近一點看」每張卡片的標題、說明和對應的配置寫在 `tools/car_highlights.json`
- `web-deploy/site.css`、`site.js`：全站共用的選單與頁尾
- `web-deploy/snd-*.mp3`：引擎聲，4–8 秒
- `web-deploy/env-*.hdr`：六張環境光。`env-dark`、`env-white`（暗棚、白棚的燈，1024×512，`tools/build_env_v1.py` 算的）、`env-garage2`（車庫裡的反射，`tools/pack_env_garage_v1.py` 打包）、`env-sunset`、`env-night`，以及 `env-studio`（坐進暗棚、白棚的車內時用，首頁和輪圈圖鑑也用），各約 0.4–0.6 MB
- `web-deploy/scene/gloss.js`：讓配置器的車漆接近車款頁的照片。補畫透明漆（model-viewer 在一般材質上設了也不會畫，原本六台完全沒有）、把反射改成照房間大小算、車底和車內變暗；桌機把畫面放大 1.6 倍再縮回來，跑不動會自動關掉
- `web-deploy/dream-garage-opening-720.mp4`：10.8 秒的短片，1.5 MB，放在導覽頁最後一幕，按了才播（2026-12-23 之前是首頁的開場）
- `web-deploy/_headers`：轉盤影格與影片的快取時間
- `web-deploy/404.html`：網址打錯時顯示的頁面（`wrangler.jsonc` 的 `not_found_handling`）
- `tools/`：處理模型用的腳本，網站本身不需要。`cd tools && npm install` 後可以執行
- 根目錄的 `dream-car.html` 是早期的單檔開發版本，沒有部署

## 幾個做法

- **首頁用預先渲染的影格，配置器用即時 3D。** 首頁是用來看的，所以每台車在 Blender 的攝影棚場景裡渲染 144 張，有真的地板倒影。配置器要能換色，所以用即時 3D。
- **一頁不能放超過三個 `<model-viewer>`。** 每個都會建立自己的 WebGL context，超過瀏覽器上限會卡死。配置器一次只實體化一台車。
- **模型不能簡化過頭。** W202 和 MX-5 的車漆原本被簡化掉八成多，攝影棚一打光，車身反光就一塊一塊的。後來換回原始模型的車身，只簡化一半。Q50 是整台被簡化掉六成，車門皺掉、保桿破洞，平滑處理救不回來，最後用原檔重新壓縮、完全不簡化（`tools/rebuild_from_original.mjs`）。
- **環境光不用 1024 寬。** 配置器的環境光原本是 1024×512、每張 1.4–1.7 MB，幾乎跟一台車的模型一樣重。縮成 512×256 後，同角度截圖比對平均只差 1–2 個色階（滿分 255），768 和 512 的結果完全一樣，表示 `model-viewer` 內部用不到那麼高的解析度。
- **兩層疊在一起的表面要刪掉一層。** Macan 的儀表板上有一層白色的面跟內裝的面疊在同一個位置，兩層互相搶著顯示，變成紅白花紋。`tools/fix_interior_v1.mjs` 把貼在內裝表面 0.5 mm 以內的白色三角形刪掉。
- **Blender 匯入的玻璃會折射過頭。** 這些模型的玻璃在 glTF 裡是不折射的薄片，Blender 匯入後卻當成一整塊實心玻璃。Mazda 3 的擋風玻璃因此把視線折到攝影棚的頂燈上，車停著的角度出現一大片白；Q50、X5、Mustang 也有，比較輕。渲染時把那片玻璃的折射率改成 1.0。
- **硬邊燈條會放大車身的不平。** MX-5 車門上一塊塊的白斑，取樣數從 96 拉到 512 都還在，一盞一盞關燈才找到是右側那條燈條：它照在不夠平的車門上，反光的邊緣被扭成碎塊。攝影棚的做法是邊緣漸暗的柔光箱，這裡把三條燈換成邊緣漸層的發光平面，總功率不變。Macan、CX-5 的車門也一起變乾淨。
- **影格要照螢幕給。** 原本只有 1280×720，在 1080p 螢幕上被放大 1.3 倍、MacBook 上將近 2 倍，看起來是糊的。改成 2560×1440 渲染再縮成三份。渲染時連 CPU 一起算反而比較慢：三條渲染同時跑，CPU 吃滿、GPU 只用到六成；改成只用 GPU、降噪也放 GPU，每張從 10 秒降到 6 秒。
- **轉盤要夠密才不會卡。** 一開始每台 36 張（每 10°），換車時的進場只用到 4 張圖，等於每秒 5 格。加密到 144 張後進場用 25 張。圖分五層下載：停留的那張、進場掃過的 60°、每 10°、每 5°，最細的一層等使用者動手拖才載。
- **設了參數不代表有畫出來。** 車漆的透明漆層一直有設，但 three.js 的基本材質會忽略它，九台有六台從來沒有那層光澤，跟 Blender 照片放在一起才看出來。`scene/gloss.js` 把它接回去，測法是把漆層開關各拍一張，看像素有沒有變。
- **入口照片和配置器要是同一台車。** 首頁是紅色 MX-5，按「開始配置」進去卻是一台銀色的，九台有七台這樣，光澤修好了還是有落差。現在每台的預設車色、內裝跟首頁和照片一樣（`garage.html` 的 `realColor`、`intIdx`），色票最上面多一格可以選回來。
- **車高滑桿每台能降多少，是量出來的。** 輪子以外的零件掛到同一個節點，烘一段往下降 40 mm 的動畫（`tools/add_ride_v1.mjs`，W202 是更早用 Blender 做的）。能降多少照輪胎頂端到外面看得到的車身（烤漆、外飾板）的縫隙，扣 5 mm：Macan 只有 16.5 mm，所以只到 10；X5 外圍的黑色塑膠輪拱 30.6 mm，到 25；AMG 原廠高度就只差 1.4 mm，不做。輪拱裡面的黑色內襯不算，實車降低後輪胎吃進內襯很常見，從外面看不到。Macan、CX-5 的輪胎跟全車的黑色零件合成一塊，是把網格拆成一塊一塊、找「碰地、接近正圓」的那塊認出來的。
- **改裝品要先套上去看，不能只看材質名稱。** 窗戶隔熱紙（原廠、淺色、深色）原本以為九台都能做，逐台截圖後只開放四台：Mustang、CX-5 原廠車窗就是深的，套了沒差；X5 的頭燈燈罩跟車窗同一個材質，會一起變暗；Q50、Mazda 3 的車窗是透射玻璃，調深之後某些角度會浮出一片白霧，而且只從一側看得到，第一輪只拍了另一側才漏掉。黑化套件也試過：五台有鍍鉻材質，但頭燈裡的反射罩也用同一個，一黑化頭燈就像壞掉，所以沒做。
- **客製車牌（打字＋底色）是在模型裡加一片薄板，不是改原本的車牌。** W202、MX-5 原本的車牌沒有貼圖座標，上面的字還是立體幾何（模型作者的廣告），印不了字。九台都在車牌前面加一片有 UV 的薄板（`tools/add_plate_quads_v1.mjs`、`v2.mjs`），網頁再把訪客打的字畫成貼圖貼上去。位置是在瀏覽器裡量的：用顏色找出車牌外框，沿中線打射線拿到 3D 座標；原本沒有車牌的車，照實車掛車牌的位置放標準尺寸。車牌座是弧面（AMG）或前面有凸出的邊（Mazda 3 水箱罩下緣）時，平的薄板會被吃掉一半，要往外推到原本的表面前面（AMG 用 `tools/plate_amg_front_v1.mjs` 再推一次，W202、MX-5 用 `tools/plate_center_v1.mjs` 補滿寬度）。字和底色在網址是 `plate=`、`pb=`。
- **參考 Porsche 配置器加選項，先問「這台模型做得出來嗎」。** 官網有上百個選項，大多是模型裡沒有的零件（座椅通風、天窗、方向盤材質）。最後只做四項：車色分四個色系、後視鏡車身色／亮黑、黑化套件、輪圈顏色，而且要九台都有。後視鏡外殼在七台是車漆的一部分、兩台是黑色塑膠，都是左右各一塊 20 公分上下的獨立零件，照大小和位置挑出來（`tools/mods_split_v1.mjs`）；Macan、CX-5 的輪圈跟輪胎同材質，照圓的直徑分開；Macan、CX-5 的亮面飾條照螢幕上量到的位置切。
- **版面照 Porsche 配置器排：車在左邊一張圖卡，選項全在右欄。** 原本選項疊在 3D 畫面上，加到第五排就開始蓋到車，手機還得分兩頁切換。改成左圖右欄以後，選項再多也只是右欄變長；場景只換圖卡的底，頁面維持白紙。代價是改裝和車牌要往下捲才看得到。
- **車頂從車漆裡切出來，先量再切。** 每台車把車漆裡朝上的三角形照「離最高點多深」4 公分一格算面積（`tools/roof_probe_v1.mjs`）：車頂那幾格面積大，接著一段幾乎是零（只剩車柱），再往下才是引擎蓋。切點就放在斷層裡（`tools/roof_split_v1.mjs`，各車 13–21 公分）。MX-5 的車漆最高點只到擋風玻璃框，車頂是帆布，所以不做。切完以後車頂要跟車身用同一個透明漆層設定，不然 Q50、Mazda 3 車頂的高光會跟車身不一樣亮。
- **條紋要沿平面切，不能照三角形挑。** 照三角形中心點挑，邊會跟著三角形鋸齒。`tools/clip_split_v1.mjs` 讓每個三角形依序被四個平面切（Sutherland–Hodgman），新頂點照比例內插位置、法向量、UV、頂點色，切完每一小塊都在平面的同一邊，邊就是直的。兩個坑：Mustang 車頂有兩個同名材質，新材質要照材質物件分、不能照名字；量化格改成整台車共用（`quantizationVolume: 'scene'`）在 W202、MX-5 反而出錯（模型是公分再加一層縮放），維持每塊各自量化。
- **換輪圈造型：先用真的輪圈，不要自己畫。** 第一版在 Blender 用程式產生三款，本人一看就說太假。第二版改用九台車模自己的原廠輪圈互換：`tools/extract_rim_v1.mjs` 抽出一顆輪圈、轉成「原點＝外緣中心、+X 往外、公尺」的獨立檔（`web-deploy/wheels/`），網頁另開一個 2px 的 model-viewer 載入，把網格複製四份掛到主模型的輪位，半徑照原廠縮放、卡鉗那段太深就往內壓扁。坑：抽頂點時每種屬性要用自己長度的暫存陣列，共用的話貼圖座標會多塞一個數、整個錯位（Q50 的 AO 貼圖因此全黑）。原廠輪圈在主模型裡拆到 `stock_rim_N`，新輪圈裝好才藏。AR 改成只用 WebXR 和 Quick Look。尾翼、前下巴只在 Q50 試做過，沒上線。
- **改裝件照每台車的表面量出來。** 前下巴、刀刃飾板、門檻、縫線這些要貼著車身或座椅，九台的形狀都不同。做法是把九台統一成同一套座標（公尺、地面 0、兩軸中點為原點），從外面往車身打射線量出表面，再沿著量到的面長出零件。同一支腳本跑九台，只有起點位置分車填。座椅跟輪圈一樣走互換：Q50、AMG GT、Mustang 的原廠座椅抽出來，照各車座椅的位置擺。
- **車內視角的上下角度有上限。** `max-camera-orbit` 在外觀限制成 89°（不讓鏡頭鑽到地下），坐進車內也跟著生效，抬頭看頂篷會被卡在平視。進車內時放寬、出來時收回。
- **按住看原廠只動材質，不動存檔。** 按下時把車色、輪圈、改裝全部套回這台車剛換上時的值，放開照存下的值還原；不呼叫 `refresh()`，所以不會寫進上次的配置、也不會改分享連結。測試逐材質比對：按著跟原廠完全相同，放開跟改裝後完全相同。
- **進車內前要把轉盤歸零。** `model-viewer` 的自動旋轉轉的是模型本身，不是鏡頭；沒歸零的話，車內視角的方向會跟著跑掉。
- **AR 要真實尺寸，畫面上卻看不出來。** 配置器的鏡頭照車的外框自動取景，模型單位錯了照樣好看。AR 不一樣，它照原尺寸把車擺進房間。九台裡六台的單位不是公尺：W202、MX-5 是公分，會變成 454 公尺長；X5、Mazda 3、Mustang 小了 100 倍，只有 5 公分；Macan 的單位不明。現在 `garage.html` 每台車設 `scale` 換成公尺，再把 iPhone 會收到的 USDZ 拆開量，九台車長都在 3.9–4.9 公尺。少數走 Scene Viewer 的 Android 手機會直接讀原始模型檔，尺寸還是錯的。
- **放進 `<model-viewer>` 插槽的按鈕，位置以 3D 畫框為準。** 手機版的 AR 按鈕原本照整個螢幕算位置，實際上它被裝在 3D 畫框裡，落在畫框上方被裁掉，iPhone 實測才發現。現在 AR 入口改放控制列。

- **車款頁的顏色是渲染好的照片，不是即時 3D。** 每個顏色各渲染一張正側面、一張正面（每台 14 或 15 色），換色只是換圖，手機也順。選到的顏色會跟著「開始配置」帶進配置器。
- **換頁動畫只在車款頁之間用。** `@view-transition` 要兩頁都開才有效，去配置器那種沒開的頁面，瀏覽器會中途取消並丟出錯誤，所以離開車款頁時先主動跳過（`site.js` 的 `pageswap`）。
- **長寬高的線要對得上照片裡的車。** 正側面和正面兩張照片用同一個比例排，線的位置用照片裡車身的實際邊界算（`tools/build_car_assets_v1.py` 會把邊界寫進 `car_assets.json`）。數字是從 3D 模型量的，頁面上有寫不是原廠數據。
- **掃描模型的輪子要拆開才能換輪圈。** CX-5 的輪圈蓋、螺絲、碟盤跟輪胎是同一塊網格，換上別的輪圈會被原廠的蓋子擋住。`tools/hub_split_v1.mjs` 把它們切成兩個零件：一個跟著原廠輪圈收掉，一個當碟盤用。`tools/front_fix_v1.mjs` 是同樣的做法，處理 Macan 車頭那顆純白的鏡片。

## 部署

```bash
npx wrangler deploy
```

## 素材來源與授權

**這個倉庫沒有統一的授權。** 模型、聲音、貼圖各自屬於原作者，授權如下；有四台車只能非商業使用。
我寫的程式碼與頁面可以自由參考。

### 3D 模型（Sketchfab，授權於 2026 年 9 月查核，12 月再逐台核對上傳頁面）

倉庫裡的 `.glb` 都是原模型的改作：重新上色、Draco 壓縮、遮蔽車牌；W202、MX-5、AMG GT 另外重做了內裝材質；X5、W202、MX-5 的儀表台、方向盤、中控、門板是照實車照片重新建模的，CX-5 的車內先換成 Mazda 3 的（`tools/xplant_v1.mjs`），再重做儀表台和方向盤（四台都用 `tools/cab_bake_v1.mjs` 裝進車裡；尺寸看照片估的，不是原廠圖面）；九台都把內裝切成可以分別換材質的區域。`opts/seats-int.glb` 裡的三張座椅來自 Q50、AMG GT（CC BY 4.0）和 Mustang（CC BY-NC-SA 4.0，只能非商業使用）。

| 車 | 模型 | 上傳者 | 標示的授權 |
|---|---|---|---|
| Mercedes-Benz W202 C220 | [Mercedes-Benz C-Class (W202) sedan](https://sketchfab.com/3d-models/mercedes-benz-c-class-w202-sedan-c0630f02413745ff80a83ceecdd3a79e) | Nieve5677 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Mazda MX-5（ND） | [Mazda MX-5 (ND) 2014](https://sketchfab.com/3d-models/mazda-mx-5-nd-2014-3ea94405f9c04abfa7bc32865831b3cc) | Nieve5677 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Porsche Macan | [2022 Porsche Macan](https://sketchfab.com/3d-models/2022-porsche-macan-f0270f8ae1db4d7b909417e07492043a) | jwustina | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| BMW X5（F15） | [2015 BMW X5](https://sketchfab.com/3d-models/2015-bmw-x5-a2e7d663902e4be7bd170fdb9f333ad8) | Ddiaz Design | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| Infiniti Q50 Red Sport 400 | [2021 Infiniti Q50 Red Sport 400 (inaccurate)](https://sketchfab.com/3d-models/2021-infiniti-q50-red-sport-400-inaccurate-e91aeee80d1b4dd2b385ca2b951ca5e2) | Ddiaz Design | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Mazda 3 掀背 | [2020 Mazda 3 Hatchback](https://sketchfab.com/3d-models/2020-mazda-3-hatchback-a72de3f3c1604409a7e6fc6be9854c9d) | Ddiaz Design | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| Ford Mustang GT | [2024 Ford Mustang GT](https://sketchfab.com/3d-models/2024-ford-mustang-gt-16f0753d26a04a089223f2d9107a777f) | Ddiaz Design | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| Mercedes-AMG GT 63 S 4-Door | [Mercedes-Benz AMG GT 4-Door Coupe (X290)](https://sketchfab.com/3d-models/mercedes-benz-amg-gt-4-door-coupe-x290-fe00234b5af84539ade55c31ca6639e3) | ZapupaNekra | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Mazda CX-5 | [Mazda CX-5 2020](https://sketchfab.com/3d-models/mazda-cx-5-2020-ea176c6ebe814be3b06641bf038f8642) | ItsDiyor（車身）；座椅、門板、鞍座取自上面 Ddiaz Design 的 Mazda 3 | 車身原檔 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，合併後 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |

**標了公開授權，不代表上傳的人就是原作者。** 查到的疑慮如下，車子目前保留：

- W202、MX-5：上傳者的帳號簡介寫著「I did not make any of these models」，原作者未知。
- X5、Mazda 3、Mustang：上傳頁面寫明根據遊戲裡的模型（Need For Speed Edge/Online、Racing Master、CSR2）。CX-5 的座椅、門板取自這台 Mazda 3。
- Q50：上傳者把來源記在另一個人的 3D Warehouse 帳號，原本的授權未知。
- AMG GT：原檔裡有 41 個零件名稱來自賽車遊戲 BeamNG 的 ETK 800，上傳者未必有權授權這些零件。
- CX-5 車身、Macan：上傳頁面沒寫怎麼做的，沒查到疑點，也沒辦法證實沒問題。

要拿這些車模去用，請先自己查清楚來源。

標 CC BY 的模型，修改版沿用 CC BY 4.0。標 CC BY-NC-SA 的四台（X5、Mazda 3、Mustang，和車內用了 Mazda 3 的 CX-5），修改版同樣以 CC BY-NC-SA 4.0 提供，只能非商業使用。

### 其他素材

- **環境光與內裝貼圖**：Poly Haven，CC0。暗棚、白棚的燈和車庫的反射是自己算的。
- **引擎聲**：Freesound 與 Wikimedia Commons 上的 CC0、CC BY、公有領域錄音。只有 W202 錄的是同款車，其他八台是同系列或同類型的引擎。每一段的作者與連結列在 [來源頁](https://dream-car-garage.chenchen931222.workers.dev/sources)。
- **短片與首頁轉盤影格**：我在 Blender 用上面的模型渲染的。短片裡的行人是 Renderpeople 的真人掃描模型，只出現在渲染好的畫面裡，倉庫沒有散布模型檔。

原始未壓縮模型與中間產物（`*-raw.glb`、`glb-backup-nodraco/`）不進版本庫。
