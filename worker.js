// 壞生蠔 Bad Oyster：連線只轉傳訊息，不算遊戲，遊戲由房主的瀏覽器計算。單人排行榜也在這裡（Board）。
import { DurableObject } from "cloudflare:workers";
const SRC = "https://raw.githubusercontent.com/sunososobro-hub/zero-passenger/main/";
const FILES = { "/": ["index.html", "text/html"], "/sim.js": ["sim.js", "text/javascript"], "/game.js": ["game.js", "text/javascript"] };
/* 單人排行榜。開局領一個號碼，交成績時對時間：實際過的時間比成績還短、快過 MIN_MS、號碼用過，都不收。
   擋得掉亂填的，擋不掉認真改程式的人；真的有人作弊再加。 */
const MIN_MS = 90000, MAX_MS = 420000, SLACK_MS = 3000, RUN_KEEP_MS = 3 * 3600e3, TOP = 20, MAX_BODY = 1024, PER_MIN = 30, NAME_LEN = 10, PEOPLE = 50;
const json = (o, status = 200, age = 0) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json;charset=utf-8", "cache-control": age ? `public,max-age=${age}` : "no-store", "x-content-type-options": "nosniff" } });
const MAX_PLAYERS = 8, MAX_MSG = 16384, MAX_PER_SEC = 60;
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname.startsWith("zero-passenger.") && u.pathname === "/") { u.hostname = u.hostname.replace("zero-passenger.", "bad-oyster."); return Response.redirect(u, 302); }   // 舊網址轉到新名字
    if (u.pathname === "/ws") {
      const code = u.searchParams.get("room") || "";
      if (!/^[A-Z2-9]{4}$/.test(code) || req.headers.get("Upgrade") !== "websocket") return new Response("bad request", { status: 400 });
      return env.ROOM.get(env.ROOM.idFromName(code)).fetch(req);
    }
    if (u.pathname.startsWith("/api/")) return env.BOARD ? env.BOARD.get(env.BOARD.idFromName("solo")).fetch(req) : json({ error: "off" }, 503);
    const f = FILES[u.pathname];
    if (!f) return new Response("not found", { status: 404 });
    const r = await fetch((env.SRC || SRC) + f[0], { cf: { cacheTtl: 60, cacheEverything: true } });
    if (!r.ok) return new Response("遊戲頁面暫時讀不到，等一下再試", { status: 502, headers: { "content-type": "text/plain;charset=utf-8" } });
    return new Response(r.body, { headers: { "content-type": f[1] + ";charset=utf-8", "cache-control": "public,max-age=60", "x-content-type-options": "nosniff" } });
  }
};
export class Room extends DurableObject {
  rate = new Map();
  peers() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()); }
  async fetch(req) {
    const create = new URL(req.url).searchParams.get("create") === "1";
    const [client, ws] = Object.values(new WebSocketPair()), all = this.peers();
    const host = all.find(w => w.deserializeAttachment().host);
    const no = create ? (all.length ? "taken" : 0) : !host ? "none" : all.length >= MAX_PLAYERS ? "full" : 0;
    this.ctx.acceptWebSocket(ws);
    if (no) { ws.send("!" + JSON.stringify({ t: "no", why: no })); ws.close(1000, no); return new Response(null, { status: 101, webSocket: client }); }
    const id = 1 + Math.max(0, ...all.map(w => w.deserializeAttachment().id));
    ws.serializeAttachment({ id, host: create });
    ws.send("!" + JSON.stringify({ t: "hi", id }));
    if (host) host.send("!" + JSON.stringify({ t: "join", id }));
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, m) {
    const a = ws.deserializeAttachment(); if (!a || typeof m !== "string" || m.length > MAX_MSG) return;
    const s = Date.now() / 1000 | 0, k = this.rate.get(a.id);
    if (!k || k.s !== s) this.rate.set(a.id, { s, n: 1 }); else if (++k.n > MAX_PER_SEC * (a.host ? MAX_PLAYERS : 1)) return;
    if (!a.host) { const h = this.peers().find(w => w.deserializeAttachment().host); if (h) h.send(a.id + "|" + m); return; }
    const i = m.indexOf("|"), to = m.slice(0, i), body = m.slice(i + 1);
    for (const w of this.peers()) if (w !== ws && (to === "*" || +to === w.deserializeAttachment().id)) w.send(body);
  }
  webSocketClose(ws) { this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }
  gone(ws) {
    const a = ws.deserializeAttachment(); if (!a) return; ws.serializeAttachment(null);
    const rest = this.peers().filter(w => w !== ws);
    if (a.host) for (const w of rest) { w.send('!{"t":"hostgone"}'); w.serializeAttachment(null); w.close(1000, "host"); }
    else { const h = rest.find(w => w.deserializeAttachment().host); if (h) h.send("!" + JSON.stringify({ t: "leave", id: a.id })); }
    try { ws.close(); } catch {}
  }
}

export class Board extends DurableObject {
  hits = new Map();   // 每分鐘次數，只放記憶體，不存 IP
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS run(id TEXT PRIMARY KEY,t0 INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS best(pid TEXT PRIMARY KEY,name TEXT NOT NULL,ms INTEGER NOT NULL,bites INTEGER NOT NULL,at INTEGER NOT NULL)");
    // got 是感染人數；加這欄之前的紀錄都是贏的，預設全船
    if (!this.sql.exec("SELECT 1 FROM pragma_table_info('best') WHERE name='got'").toArray().length) this.sql.exec(`ALTER TABLE best ADD COLUMN got INTEGER NOT NULL DEFAULT ${PEOPLE}`);
    this.sql.exec("CREATE INDEX IF NOT EXISTS best_rank ON best(got DESC,ms,at)");
  }
  busy(ip) {
    const m = Date.now() / 60000 | 0; if (this.min !== m) { this.min = m; this.hits.clear(); }
    const n = (this.hits.get(ip) || 0) + 1; this.hits.set(ip, n); return n > PER_MIN;
  }
  top() { return { top: this.sql.exec("SELECT name,ms,bites,got FROM best ORDER BY got DESC,ms,at LIMIT ?", TOP).toArray(), total: this.sql.exec("SELECT count(*) n FROM best").one().n }; }
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (req.method === "GET" && path === "/api/top") return json(this.top(), 200, 10);
    if (req.method !== "POST") return json({ error: "method" }, 405);
    const from = req.headers.get("origin"); if (from && new URL(from).host !== new URL(req.url).host) return json({ error: "origin" }, 403);
    if (this.busy(req.headers.get("cf-connecting-ip") || "")) return json({ error: "slow" }, 429);
    const now = Date.now();
    if (path === "/api/run") {
      this.sql.exec("DELETE FROM run WHERE t0<?", now - RUN_KEEP_MS);
      const id = crypto.randomUUID(); this.sql.exec("INSERT INTO run VALUES(?,?)", id, now); return json({ id });
    }
    if (path !== "/api/score" && path !== "/api/lose" && path !== "/api/name") return json({ error: "not found" }, 404);
    const raw = await req.text(); if (raw.length > MAX_BODY) return json({ error: "big" }, 413);
    let b; try { b = JSON.parse(raw); } catch { return json({ error: "json" }, 400); }
    const ms = Math.round(b?.ms), bites = Math.round(b?.bites), pid = String(b?.pid || "");
    const name = [...String(b?.name || "").replace(/[\p{C}\s]+/gu, " ").trim()].slice(0, NAME_LEN).join("");
    if (!/^[0-9a-f]{32}$/.test(pid)) return json({ error: "bad" }, 400);
    if (path === "/api/name") {   // 上榜之後才問名字；號碼 pid 只有那台裝置知道，榜上不會給出去
      if (!name) return json({ error: "bad" }, 400);
      if (!this.sql.exec("UPDATE best SET name=? WHERE pid=? RETURNING pid", name, pid).toArray().length) return json({ error: "none" }, 404);
      return json(this.mine(pid));
    }
    const lost = path === "/api/lose", got = lost ? Math.round(b?.got) : PEOPLE;   // 輸的走另一個網址，舊版伺服器才不會當成贏
    if (!(ms >= MIN_MS && ms <= MAX_MS + SLACK_MS) || !(got >= 1 && got <= (lost ? PEOPLE - 1 : PEOPLE)) || !(bites >= (lost ? 0 : 1) && bites <= got)) return json({ error: "bad" }, 400);
    const run = this.sql.exec("SELECT t0 FROM run WHERE id=?", String(b.id || "")).toArray()[0];
    if (!run || now - run.t0 + SLACK_MS < ms) return json({ error: "run" }, 409);
    this.sql.exec("DELETE FROM run WHERE id=?", String(b.id));
    this.sql.exec("INSERT INTO best(pid,name,ms,bites,at,got) VALUES(?1,?2,?3,?4,?5,?6) ON CONFLICT(pid) DO UPDATE SET name=iif(?2='',name,?2),bites=iif(?6>got OR (?6=got AND ?3<ms),?4,bites),at=iif(?6>got OR (?6=got AND ?3<ms),?5,at),ms=iif(?6>got OR (?6=got AND ?3<ms),?3,ms),got=max(got,?6)", pid, name, ms, bites, now, got);
    return json(this.mine(pid));
  }
  mine(pid) {
    const me = this.sql.exec("SELECT ms,at,got FROM best WHERE pid=?", pid).one();
    const rank = 1 + this.sql.exec("SELECT count(*) n FROM best WHERE got>?3 OR (got=?3 AND (ms<?1 OR (ms=?1 AND at<?2)))", me.ms, me.at, me.got).one().n;
    return { rank, ms: me.ms, got: me.got, ...this.top() };
  }
}
