# 壞生蠔 Bad Oyster

郵輪上的反向躲貓貓。你是零號病人，直升機到之前把全船 50 人變成殭屍。船有四層：員工層、大街、客房層、頂樓。單人比最快，連線 2–8 人。

玩：https://bad-oyster.sunososobro.workers.dev

- `sim.js`：遊戲規則與 AI，不碰畫面。地圖、速度、躲藏點都在這裡
- `game.js`：3D 畫面、操作、聲音、連線
- `index.html`：頁面與樣式
- `worker.js`：Cloudflare 上的轉傳站，房主的瀏覽器算遊戲
- `bot.js`：平衡測試，`node bot.js`
