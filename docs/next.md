# 下一步

## 已上線（2026-12-25）

28 種、173 個躲藏點都能翻開。模型版本要換回去：meshmoor 的 `games/zero-passenger/version.json` 用 `e3f9aa911a293da07749978aadc468e7cd16a08d`。

## 作者還沒決定的

- 多人連線要不要也上榜（撐了多久）。作者說先做單人（2026-12-25）。
- 要不要把人數從 50 加到 100。規則試算過 500 人沒問題，畫面沒測，7 分鐘的時限要重調。
- 手機至今沒在真機上測過。

## 不能踩的

- meshmoor 的 main 在 2026-12-25 重寫過歷史，拿舊的本機分支合進去會把刪掉的模型帶回來。重新 clone。

## 測試工具

在 `tools/`。三個倉庫 clone 在同一層，另外要 three r128 和 Playwright：

```sh
mkdir -p ../three-r128 && npm i --prefix ../three-r128 three@0.128.0
export PLAYWRIGHT=<playwright 的路徑>
node bot.js                                              # 平衡
node tools/play.mjs tools/out/a 960x540 menu 26,34,90,.22  # 遊戲畫面：格子 x,y,轉向,抬頭。TOUCH=1 手機，NOMODELS=1 沒模型
node tools/ppl.mjs tools/out/q 960x540                   # 人物排一排：站、跑、倒地、殭屍
node tools/view.mjs tools/out/v.jpg "0,.05,1;.8,.1,1" characters/guest_3   # 單看模型
node tools/flip.mjs tools/out/f 960x540 closet:1:.2,.6 bed:0:.6   # 翻躲藏點：種類:有沒有人:第幾秒[:編號[:第幾個]]
node tools/ctl.mjs; node tools/walk.mjs                  # 鍵盤觸控暫停；每座樓梯
python3 -m http.server 8791 & npx wrangler dev --port 8790 --var SRC:http://127.0.0.1:8791/ &
node tools/board.mjs                                     # 排行榜，要先跑上面那行，約 2 分鐘
node tools/mp.mjs; node tools/mpflip.mjs                 # 雙人，要先跑上面那行
```

`play.mjs` 和 `ppl.mjs` 用本機的 meshmoor，新模型要先 `git add` 才看得到。
