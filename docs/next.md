# 下一步：更多地方躲，翻開才看得到人

做這件事的人看這份和 `CLAUDE.md` 就夠。做完把這份刪掉。

## 要做什麼（作者的話，2026-12-25）

> 船上多一點地方可以躲。玩家不是用戳的，而是去翻起來，然後看到裡面有個人這樣。

拆成兩件：

- **A1 翻開**：玩家搜躲藏點時，手去掀、去拉，東西真的打開，看到裡面有人縮著，再咬下去。沒人就看到是空的。
- **A2 更多躲藏點**：四層都加，種類也多一點，不要只是同一種多擺幾個。

先做 A1 的兩三種（衣櫃、床底、桌巾），拍圖給作者看，點頭再鋪到全部。

## 進度（2026-12-25）

- A1 做好衣櫃（closet、wardrobe）、床底、桌巾三種，等作者看圖點頭。分支：這裡 `flip-open`，meshmoor `cruise-hide`。
- 其他種類照做：`sim.js` 的 `FLIPS` 加名字、`game.js` 的 `LIDS` 加一列，用 `tools/flip.mjs` 拍圖看。勝率各跑 150 局（兩種機器人合計 300 局）：改之前 85%，現在三種 77%，全部種類都要花時間 83%，差別不大，不用補時間。
- 新動作：`Cower`（坐著縮）、`CowerLow`（趴跪，桌底）、`CowerFlat`（趴平，床底）。重做動作只要 `python3 tools/cruise/people.py clips`。
- meshmoor 還沒合 main，也還沒換版本檔。沒有新模型時床裙是方塊、衣櫃和桌子整個抬起來，能玩。

## 現在怎麼寫的

- 躲藏點在 `sim.js` 的 `spotDefs`，開場變成 `G.spots`：`k` 種類、`x,y` 自己那格、`ax,ay` 站在哪一格搜、`who` 裡面是誰。現在 132 個、21 種；四層是 32／33／42／25（員工層、大街、客房層、頂樓）。
- 玩家按左鍵：`bite(p)` → `aim(p)` 回 `{k:'s',o:躲藏點}` → `s.shake=.5`，有人就**立刻** `infect`，沒人就送 `empty` 事件。所以現在只有東西晃一下、手往前戳。
- 活人玩家按同一個鍵是躲進去（`use`）。
- 手下撞躲藏點是另一條路：`n.dig`，每 1.4 秒撞一次，`hp` 撞完才咬到。這個先不動。
- 畫面在 `game.js`：`KIT` 是種類 → 模型；`spotI[i]` 是它在批次繪圖裡的編號，`batch.set(id,{tilt,hidden})` 只能整個晃或藏。手的動作是 `lun`。
- 躲著的人（`st==='hide'`）現在完全不畫。
- 連線：房主算規則，客人送 `b`；躲藏點只同步 `shake`（訊息裡的 `w`）。打開的動作要讓其他人也看到，要加欄位，舊欄位別改意思。

## 建議做法

- 規則加「正在翻」：約 0.5 到 0.7 秒，期間不能走，翻開的那一刻才判定。**`node bot.js` 要重跑**，因為搜一次變慢，時間可能要補回來。
- 畫面：翻的時候把那一個 `hidden`，換成單獨一份能動的模型，門、蓋子、布另外轉，關回去再換回批次。這樣平常不會多花效能。
- 裡面的人用 `crowd` 現有的角色，要一個新動作「縮著、抬頭看你」，加在 meshmoor 的 `tools/cruise/people.py` 的 `motions()`。只加新動作，舊名字不改。
- 會動的部分要在 meshmoor 的模型裡拆成獨立、有名字的節點，做法照 `cabin_door`（門扇是單獨的節點）。同一個模型別的遊戲也會用，不要改名或改原點。

| 種類 | 翻法 |
|---|---|
| closet wardrobe locker cupboard | 拉開門 |
| bed lounger seat | 蹲下，掀床單或看底下 |
| table buffet roulette | 掀桌巾 |
| shower curtain rack | 撥開布或衣服 |
| crate laundry towel | 掀蓋子、翻毛巾 |
| cage lifeboat | 拉開網門、掀帆布 |
| counter bar bookcase | 探頭看後面 |

A2 可以加的地方：鋼琴底下、行李堆、垃圾車、盆栽後面、泳池更衣間、機房管線後、扭蛋機旁的看板。

## 不能踩的

- 開空的沒有懲罰（試過，拿掉了）。
- 手下只有親眼看到或聽到咳嗽才會去撞。
- 抓不到模型時退回方塊，也要能玩。
- 不要加即時燈；手機要跑得動。手機至今沒在真機上測過。
- **meshmoor 把資料夾搬了**：`styles/modern-realistic/` 變成 `styles/modern/realistic/`。線上的遊戲鎖在搬家前的版本，所以現在沒事；但第一次換新版本時，`game.js` 裡 `createModelStore` 的 `folder` 要跟著改，兩邊差幾分鐘上線會有一段抓不到模型。安全做法：先讓 `game.js` 看清單裡有哪個資料夾就用哪個，上線後再換版本。
- meshmoor 的 main 在 2026-12-25 重寫過歷史。**重新 clone**，不要拿舊的本機分支合進去，會把刪掉的模型帶回來。遠端的 `cruise-people` 分支是舊歷史，不要用（可以刪，我沒權限）。
- 上線順序：partmoor → meshmoor（等 R2 複製完）→ 這裡。上線前先問作者。

## 作者還沒決定的

- 要不要把人數從 50 加到 100。規則試算過 500 人沒問題，畫面沒測，7 分鐘的時限要重調。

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
node tools/mp.mjs; node tools/mpflip.mjs                 # 雙人，要先跑上面那行
```

`play.mjs` 和 `ppl.mjs` 用本機的 meshmoor，新模型要先 `git add` 才看得到。
