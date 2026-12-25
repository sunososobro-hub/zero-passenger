# 規則

- 改 `index.html`、`sim.js`、`game.js`：合進 main 約 1 到 5 分鐘後自動生效，**不用部署**。
- 只有改 `worker.js` 或 `wrangler.jsonc` 才要部署 Cloudflare。
- 殭屍一律比逃跑的人慢；活人翻得過陽台隔板，殭屍不行。
- 開空櫃子沒有懲罰（試過，沒意義，已拿掉）。
- 玩家翻躲藏點要 0.65 秒（`FLIP`），翻開才判定；`s.flip` 是翻了幾秒，-1 是關著，連線用訊息裡的 `f` 同步。
- 翻開的畫面：`game.js` 的 `LIDS` 一種家具一列（模型、鏡頭、裡面的人在哪、什麼姿勢、哪些零件怎麼動），`fold` 掀布。平常照舊批次畫，翻的那一個才換成單獨一份。底下本來看得穿的家具（床、賭桌、躺椅）另外圍一圈布，見 `SKIRT`。
- 加一種躲藏點：`sim.js` 的 `spot` 或 `more` 擺位置，`game.js` 的 `KIT`、`FB`、`LIDS`、`SEE` 各加一筆，用 `tools/flip.mjs` 拍圖看。不要擋到門（`node bot.js` 會抓）。
- 手下只有親眼看到人躲進去、或聽到咳嗽，才會去撞躲藏點。
- 改了規則或地圖，先跑 `node bot.js`：完全不動手的那組應該幾乎都輸，另外兩組多半贏、時間約 3.5 到 6 分鐘。
- 單人排行榜：`worker.js` 的 `Board`（一個 Durable Object，不用另開資料庫）。開局 `/api/run` 領號碼，贏了自動 `/api/score`、輸了 `/api/lose` 記一筆匿名的（榜先比感染人數，同人數比時間），之後才問名字（`/api/name`），伺服器對實際時間；每台裝置只留最好的一筆。主選單的榜一打開就在（先寫「讀取中」，讀不到就講），遊戲照玩；沒有伺服器的版本（非 `ONLINE`）才藏起來。改規則讓通關變快時，記得看 `MIN_MS`。
- 多人連線先不開放：按鈕藏著，網址加 `?multi` 才出來。程式都還在，不要刪。
- 使用者輸入的名字一律用 textContent 顯示。
- 統計已接：`index.html` 的 `count.js` 那一行就是全部，數字在 https://game.jovenven.com/numbers.html 。玩完一場叫 `window.gameStats?.event('end', 'win' 或 'lose')`，不要另外做統計。
- 船有四層（`DECKN`），全放在同一張格子圖：第 d 層從第 `d*DH` 列起。兩點距離用 `dist`／`far`，不要自己算 hypot；畫面位置用 `P3`。
- 走樓梯不跳位置：`portal` 把樓梯頂那格接到上一層同一個位置，`heightAt` 給高度。樓梯兩側和背面要是實心，不然會從旁邊被傳走。
- 船和家具的模型在 meshmoor，版本看它的 `games/zero-passenger/version.json`；`game.js` 的 `KIT` 是「地圖上的東西 → 零件」對照表，`FB` 是抓不到模型時的方塊。
- 操作、暫停、自動畫質、載模型（R2）、批次繪圖、室內燈光都用 partmoor 的零件，開頁時線上載入；要改去 partmoor 改，不要在這裡重寫。`index.html` 裡的 `loadPartmoor` 是複製品，`pin` 是讀不到版本檔時用的那一版。
- 模型用檔名找（`store.load('round_table')`），不寫細分的資料夾；但 `createModelStore` 的 `folder`（題材那層）和 `store.texture` 的 `tex/` 會跟著 meshmoor 搬家壞掉，換版本前先看 `docs/next.md`。
- 燈光開場時逐格算好乘進零件（`lit`），不要加即時燈，手機會跑不動。
- 人物：`whoIs` 決定誰長哪樣，`act` 決定做什麼動作，骨架和遠近版本由 partmoor 的 `crowd` 管。模型和動作（`people_clips`）在 meshmoor；載不到就留著方塊人，所以兩套都要能動。
- 零號病人開場跟其他乘客長得一樣，不要給他專屬造型，連線時會穿幫。
- 遊戲叫「壞生蠔 Bad Oyster」（原名零號乘客，因為太容易撞名而改）。倉庫、模型庫資料夾、紀錄的存檔名仍是 `zero-passenger`，不要改，改了玩家紀錄和模型會不見。舊網址 `zero-passenger.sunososobro.workers.dev` 跑同一份 `worker.js`，只負責轉到新網址；改 `worker.js` 只要部署 `bad-oyster`。
- 下一步要做什麼、測試工具怎麼跑：`docs/next.md`。

## 先抽零件，再自己寫

動手前先看 https://github.com/sunososobro-hub/partmoor/blob/main/PARTS.md （聲音、操作、人群、特效、連線、排行榜……，還有怎麼找 meshmoor 的模型、貼圖、音效）。
- 有現成的就用；差一點的去共用倉庫補，再拿來用；別款也會用到的，做成零件放進去。
- 只有這款用得到的才自己寫。跟現成零件同類的，在 PR 內文（沒有 PR 就寫 commit）留一行 `自己寫 <零件名>：<為什麼現成的不行>`。
- 不要為了這條重寫已經能跑的舊程式。
