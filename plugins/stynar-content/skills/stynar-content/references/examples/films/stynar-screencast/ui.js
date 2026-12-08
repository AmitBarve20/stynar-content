// Pure 2D redraw of the Claude desktop app (light theme) and Stynar's approval window. state → HTML string (deterministic).
// Claude's labels follow Anthropic's help pages (Customize → Connectors, + Add → Add custom connector, Continue, Authentication,
// OAuth client, Add, Connect; in a chat: + → Connectors → toggle). Where the docs give no label, the UI stays plain.
export const WIN = { x: 40, y: 96, w: 1000, h: 1176 };
const st = (o = {}) => { let s = ''; if (o.op !== undefined && o.op < 1) s += `opacity:${Math.max(0, o.op).toFixed(3)};`;
  if (o.tf) s += `transform:${o.tf};`; return s; };
// the real Stynar logo (img/stynar-logo.png, made from the user's logo file). The mark is the word's S, so the lockup is mark + "tynar".
const LOCKUP = (px, a = '') => `<span ${a ? `data-a="${a}"` : ''} style="display:inline-flex;align-items:center;font-weight:800;font-size:${px}px;letter-spacing:-.03em;color:#16231B;line-height:1"><img src="img/stynar-logo.png" style="width:${px * 1.25}px;height:${px * 1.25}px;margin-right:${-px * .14}px;flex:none;display:block">tynar</span>`;
// inside Claude, a custom connector shows Claude's plain connector icon next to the name the user typed
const CICON = (sz = 22) => `<span style="width:${sz}px;height:${sz}px;border-radius:${sz * .28}px;background:#fff;box-shadow:inset 0 0 0 1px var(--line);display:grid;place-items:center;flex:none"><img src="img/stynar-logo.png" style="width:${sz * .82}px;height:${sz * .82}px;display:block"></span>`;   /* connector icon: the Stynar mark on a white tile */
const SMARK = (sz = 22, a = '') => `<img src="img/stynar-logo.png" ${a ? `data-a="${a}"` : ''} style="width:${sz}px;height:${sz}px;flex:none;display:block">`;
const PLUGIC = '<svg width="18" height="18" viewBox="0 0 18 18"><path d="M6 2v4M12 2v4M4 6h10v3a5 5 0 0 1-10 0zM9 14v3" fill="none" stroke="#85827A" stroke-width="1.6" stroke-linecap="round"/></svg>';

export function desk(D) {
  let h = `<div id="wall"></div><div id="menubar"><b>Claude</b><span>File</span><span>Edit</span><span>View</span><span>Window</span><span>Help</span><span class="r">Mon 9:41</span></div>`;
  if (D.end && D.end > 0) {
    const k = D.end, u = D.url || 0;
    h += `<div class="wtext" style="top:300px;opacity:${k};transform:translateY(${(1 - k) * 24}px)">${LOCKUP(118, 'e-word')}</div>`;
    h += `<div class="wtext" style="top:520px;opacity:${k};font-family:News;font-size:48px;font-weight:380;color:#1F3A2A">Cold email, run from Claude.</div>`;
    h += `<div class="wtext" style="top:630px;opacity:${u};transform:scale(${.94 + .06 * u})"><span data-a="e-url" style="display:inline-block;background:#fff;border-radius:999px;padding:14px 34px;font-size:40px;font-weight:700;color:#14201A;box-shadow:0 8px 24px rgba(20,60,40,.14);border:2px solid #2E9A5B">stynar.com/mcp</span></div>`;
  }
  if (D.dock) h += `<div class="dock" style="${st({ op: D.dock })}"><i style="background:linear-gradient(#7FB3E8,#4C86C9)"></i><i style="background:linear-gradient(#F4F1EA,#DCD6C8)"></i><i style="background:linear-gradient(#FFD27A,#F2A93B)"></i><i data-a="dock-claude" style="background:linear-gradient(#EFE9DF,#D9CFBE)"></i><i data-a="dock-stynar" style="background:#fff;display:grid;place-items:center">${SMARK(50)}</i></div>`;
  return h;
}
function sidebar(A) {
  const it = (k, ic, label, cls = '') => `<div class="si ${cls} ${A.sideOn === k ? 'on' : ''} ${A.sideHov === k ? 'hov' : ''}" data-a="sb-${k}"><span class="ic">${ic}</span>${label}</div>`;
  return `<div class="side">${it('new', '＋', 'New chat', 'new')}${it('chats', '◌', 'Chats')}${it('projects', '▢', 'Projects')}${it('customize', '⚙', 'Customize')}
    <div class="sect">Recents</div><div class="rec">Q4 outbound ideas</div><div class="rec">Pricing page copy</div><div class="rec">Weekly team notes</div></div>`;
}
function promptBox(P, top) {
  let pop = '';
  if (P.menu && P.menu.p > 0) {
    const m = P.menu;
    pop += `<div class="pop" data-a="pmenu" style="left:0;bottom:118px;width:260px;${st({ op: Math.min(1, m.p * 1.6), tf: `scale(${.94 + .06 * m.p})` })};transform-origin:10% 100%">
      <div class="it">📎&nbsp; Add files or photos</div><div class="it ${m.hl ? 'hl' : ''}" data-a="pm-conn">${PLUGIC} Connectors<span class="ar">›</span></div></div>`;
    if (m.sub > 0) pop += `<div class="pop" data-a="psub" style="left:268px;bottom:60px;width:300px;${st({ op: Math.min(1, m.sub * 1.6), tf: `scale(${.95 + .05 * m.sub})` })};transform-origin:0 100%">
      <div class="it" data-a="pr-stynar">${CICON()} Stynar<span class="tog" data-a="tog" style="background:${m.on ? 'var(--g)' : 'var(--line2)'}"><i style="left:${m.on ? 17.5 : 2.5}px"></i></span></div>
      <div class="sep"></div><div class="it">Tool access<span class="ar">›</span></div><div class="it">Manage connectors</div></div>`;
  }
  return `<div class="pb ${P.focus ? 'focus' : ''}" data-a="pb" style="top:${top}px"><div class="txt">${P.text || '<span class="ph">How can I help you today?</span>'}${P.caret ? '<span class="caret" data-a="caret"></span>' : ''}</div>
    <div class="row"><span class="plus ${P.menu && P.menu.p > 0 ? 'on' : ''}" data-a="plus">＋</span><span class="model">Opus 5.5 ▾</span>
    <span class="send ${P.text ? '' : 'idle'}" data-a="send"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg></span></div>${pop}</div>`;
}
function msg(m) {
  const s = st(m);
  if (m.k === 'u') return `<div class="u" data-a="${m.id || ''}" style="${s}">${m.html}</div>`;
  if (m.k === 'tool') return `<div class="tool" data-a="${m.id || ''}" style="${s}">${CICON(18)}<b>Stynar</b><code>${m.name}</code>${m.done ? '<span style="color:var(--ok);font-weight:700">✓</span>' : '<span style="color:var(--faint)">…</span>'}</div>`;
  if (m.k === 't') return `<div class="a" data-a="${m.id || ''}" style="${s}">${m.html}</div>`;
  if (m.k === 'leads') return `<div class="leads" data-a="leads" style="${s}"><div class="h"><span>Name</span><span>Role</span><span>Company</span></div>${m.rows.map((r, i) =>
    `<div data-a="lr-${i}" style="${st({ op: r.op })}"><span>${r.n}</span><span>${r.r}</span><span>${r.c}</span></div>`).join('')}</div>`;
  if (m.k === 'mail') return `<div class="mail" data-a="mail" style="${s}"><div class="sb">Quick idea for Lumen's pipeline</div>Hi Priya, saw Lumen just opened its Berlin office. Congrats on the move…<div class="fu">+ 2 follow-ups · from your mailbox</div></div>`;
  if (m.k === 'ask') return `<div class="a" style="${s}"><span class="ask" data-a="ask">Start the campaign now? Nothing sends until you say yes.</span></div>`;
  return '';
}
function page(A) {
  if (A.page === 'home') return `<div class="greet" data-a="greet">Good morning</div>${promptBox(A.prompt || {}, 400)}`;
  if (A.page === 'customize') return `<div class="pg"><div class="hdr"><h1>Customize</h1></div><div class="card">
      <div class="crow ${A.hovConn ? 'hov' : ''}" data-a="row-conn"><span class="cic">${PLUGIC}</span>Connectors<span class="r" style="color:var(--mute)">›</span></div></div></div>`;
  if (A.page === 'connectors') {
    let h = `<div class="pg"><div class="hdr"><h1 data-a="h-conn">Connectors</h1><span style="margin-left:auto" class="btn ${A.addHot ? 'hot' : ''}" data-a="add">＋ Add</span></div>`;
    if (A.addMenu > 0) h += `<div class="pop" data-a="addmenu" style="right:44px;top:96px;width:250px;${st({ op: Math.min(1, A.addMenu * 1.6), tf: `scale(${.94 + .06 * A.addMenu})` })};transform-origin:90% 0">
      <div class="it">Browse connectors</div><div class="it ${A.addHl ? 'hl' : ''}" data-a="mi-custom">Add custom connector</div></div>`;
    if (A.row) h += `<div class="card" style="${st({ op: A.row.op, tf: `translateY(${(1 - (A.row.op ?? 1)) * 10}px)` })}"><div class="crow" data-a="row-stynar">${CICON(36)}Stynar <span class="tg">Custom</span><span class="r">${A.row.connected
      ? '<span class="btn" data-a="row-more">⋯</span>' : `<span class="btn ${A.row.hot ? 'hot' : ''}" data-a="connect">Connect</span>`}</span></div></div>`;
    return h + '</div>';
  }
  if (A.page === 'chat') return `<div class="msgs" data-a="msgs" style="transform:translateY(${A.scroll || 0}px)">${(A.msgs || []).map(msg).join('')}</div>${promptBox(A.prompt || {}, WIN.h - 46 - 168)}`;
  return '';
}
function dialog(D) {
  const k = D.p, top = 230;
  let body;
  if (D.step === 1) body = `<h2>Add custom connector</h2>
    <div class="lab">Name</div><div class="inp ${D.focus === 'name' ? 'focus' : ''}" data-a="f-name">${D.name || '<span class="ph">Name</span>'}${D.focus === 'name' && D.caret ? '<span class="caret"></span>' : ''}</div>
    <div class="lab">Remote MCP server URL</div><div class="inp ${D.focus === 'url' ? 'focus' : ''}" data-a="f-url">${D.url || '<span class="ph">https://</span>'}${D.focus === 'url' && D.caret ? '<span class="caret"></span>' : ''}</div>
    <div class="foot"><span class="btn">Cancel</span><span class="btn pri ${D.hot ? 'hot' : ''}" data-a="d-continue">Continue</span></div>`;
  else body = `<h2>Add custom connector</h2>
    <div class="grp">Authentication</div><div class="rad on" data-a="r-now"><i></i>Sign in now</div><div class="rad"><i></i>Sign in when needed</div><div class="rad"><i></i>No sign in</div>
    <div class="grp" style="margin-top:16px">OAuth client</div><div class="rad on ${D.hov ? 'hov' : ''}" data-a="r-id"><i></i>Use Claude's published identity (Recommended)</div><div class="rad"><i></i>Register automatically</div><div class="rad"><i></i>Use your own OAuth client</div>
    <div class="foot"><span class="btn">Back</span><span class="btn pri ${D.hot ? 'hot' : ''}" data-a="d-add">Add</span></div>`;
  return `<div class="dim" style="${st({ op: k })}"></div><div class="dlg" data-a="dlg" style="top:${top}px;transform:translateX(-50%) scale(${.96 + .04 * k});${st({ op: k })}">${body}</div>`;
}
function stynarWin(S) {
  const k = S.p;
  return `<div class="sw" data-a="sw" style="left:150px;top:200px;width:720px;height:760px;${st({ op: k, tf: `translateY(${(1 - k) * 30}px) scale(${.97 + .03 * k})` })}">
    <div class="url"><span class="lights"><i></i><i></i><i></i></span><b>🔒 mcp.stynar.com</b></div>
    <div class="in" data-a="sw-in"><div>${LOCKUP(30)}</div>
    <h3>Claude wants to connect to your Stynar account</h3><p>Signed in as <b style="color:#14201A">you@yourcompany.com</b></p>
    <div style="margin-top:20px;font-size:14px;font-weight:700;color:#334">What can Claude do?</div>
    <div class="acc ${S.choice === 'read' ? 'on' : ''}" data-a="acc-read"><span class="rd"></span><div><b>Read</b><small>See your account, campaigns, leads, replies and stats.</small></div></div>
    <div class="acc ${S.choice === 'write' ? 'on' : ''}" data-a="acc-write"><span class="rd"></span><div><b>Make changes</b><small>Also search Lead Finder, save leads, build and edit campaigns, send replies and start campaigns.</small></div></div>
    <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:26px"><span class="obtn">Cancel</span><span class="gbtn ${S.hot ? 'hot' : ''}" data-a="approve">Approve</span></div></div></div>`;
}
export function appWin(A) {
  const W = WIN;
  const main = page(A) + (A.dlg && A.dlg.p > 0 ? dialog(A.dlg) : '');
  return `<div class="win" data-a="win" style="left:${W.x}px;top:${W.y}px;width:${W.w}px;height:${W.h}px;${st(A.winSt || {})}">
    <div class="tbar"><div class="lights"><i></i><i></i><i></i></div><div class="seg"><span class="on">Chat</span><span>Cowork</span><span>Code</span></div></div>
    <div class="body">${sidebar(A)}<div class="main" data-a="main">${main}</div></div></div>` + (A.sw && A.sw.p > 0 ? stynarWin(A.sw) : '');
}
