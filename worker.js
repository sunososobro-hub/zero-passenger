// 壞生蠔 Bad Oyster：只轉傳訊息，不算遊戲。遊戲由房主的瀏覽器計算。
import { DurableObject } from "cloudflare:workers";
const SRC = "https://raw.githubusercontent.com/sunososobro-hub/zero-passenger/main/";
const FILES = { "/": ["index.html", "text/html"], "/sim.js": ["sim.js", "text/javascript"], "/game.js": ["game.js", "text/javascript"] };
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
