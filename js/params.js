"use strict";
/* ---------- parameter list ---------- */
function paramListHtml() {
  const m = S.model, q = S.pq.trim().toLowerCase();
  let ps = D[m].P.filter(p => (!S.pgroup || gKey(p[0]) === S.pgroup) && (!q || p[0].toLowerCase().startsWith(q) || p[1].toLowerCase().includes(q) || (q.length > 3 && p[3].toLowerCase().includes(q))));
  const capped = ps.length > 300; if (capped) ps = ps.slice(0, 300);
  let last = "";
  const html = ps.map(p => { const g = groupName(m, p[0]); const h = g !== last ? `<div class="g">${esc(g)}</div>` : ""; last = g; const nm = p[7] ? p[7].map(v => v[1]).filter((x, i, a) => a.indexOf(x) === i).join(" / ") : p[1];
    return h + `<button type="button" data-p="${esc(p[0])}"><span class="pno">${esc(p[0])}</span><span>${esc(nm)}</span><span class="dv">${esc(!p[7] && p[2] && p[2] !== "-" ? p[2] : "")}</span></button>`; }).join("");
  return (html || `<div class="empty">ไม่พบ</div>`) + (capped ? `<div class="empty">แสดง 300 ตัวแรก – พิมพ์เพิ่มหรือเลือกกลุ่ม</div>` : "");
}
function renderParam() {
  const m = S.model, groups = Object.entries(D[m].groups).sort((a, b) => +a[0] - +b[0]);
  $("#main").innerHTML = `<section class="card"><div class="hd"><button class="btn sm" type="button" data-tab="set">‹ ตั้งค่าไดร์ฟ</button><h2>รายการพารามิเตอร์ – ${m}</h2><span class="muted" style="font-size:13px">${D[m].P.length} ตัว · ค่าโรงงานอยู่ทางขวา</span></div>
    ${docLine(m)}<div class="filters"><input class="input" id="pq" type="search" placeholder="เลขหรือชื่อ เช่น 22.11, acceleration" value="${esc(S.pq)}" aria-label="ค้นหาพารามิเตอร์">
      <select class="input" id="pgroup" style="flex:1 1 220px" aria-label="กลุ่ม"><option value="">ทุกกลุ่ม</option>${groups.map(([k, v]) => `<option value="${k}" ${S.pgroup === k ? "selected" : ""}>${k.padStart(2, "0")} ${esc(v)}</option>`).join("")}</select></div>
    <div class="list p" id="plist">${paramListHtml()}</div></section>`;
  const inp = $("#pq"); inp.addEventListener("input", () => { S.pq = inp.value; $("#plist").innerHTML = paramListHtml(); });
  $("#pgroup").addEventListener("change", e => { S.pgroup = e.target.value; $("#plist").innerHTML = paramListHtml(); });
}
// selections and bits as printed in the manual ("Reserved" codes shown dimmed: they cannot be selected)
function optTables(opts) {
  const sel = opts.filter(o => !/^Bit /.test(o[0])), bits = opts.filter(o => /^Bit /.test(o[0]));
  const rows = list => list.map(o => `<tr class="${/^reserved$/i.test(o[1]) ? "rsv" : ""}"><td class="c">${esc(o[0].replace(/^Bit /, ""))}</td><td>${esc(o[1])}</td></tr>`).join("");
  return (sel.length ? `<div><div class="sub">ค่าที่เลือกได้</div><div class="scroll"><table class="otable"><thead><tr><th>ค่า</th><th>ชื่อ</th></tr></thead><tbody>${rows(sel)}</tbody></table></div></div>` : "")
    + (bits.length ? `<div><div class="sub">บิต</div><div class="scroll"><table class="otable"><thead><tr><th>บิต</th><th>ชื่อ</th></tr></thead><tbody>${rows(bits)}</tbody></table></div></div>` : "");
}
function openParam(m, n) {
  const p = pOf(m, n); if (!p) { toast(`ไม่พบ ${n} ใน ${m}`); return; }
  const used = RECIPES.filter(r => (r.steps[fam(m)] || []).some(st => st.p === n));
  const variants = p[7] || [], note = p[8] || "", mdef = macroDefault(m, n);
  $("#drawer-root").innerHTML = `<div class="scrim" data-close></div><aside class="drawer" role="dialog" aria-modal="true" aria-label="${esc(n)} ${esc(p[1])}">
    <header><span class="pno big">${esc(n)}</span><div style="min-width:0"><h2>${esc(p[1])}</h2><div class="muted" style="font-size:13px">${esc(m)} · ${esc(groupName(m, n))}</div></div><button class="x" type="button" data-close>ปิด</button></header>
    <div class="content">
      <dl class="kv">${fam(m) === "a" && n.includes(".") ? `<dt>บนจอ</dt><dd>${esc(n.replace(".", ""))}</dd>` : ""}${variants.length ? "" : mdef ? `<dt>ค่าเริ่มต้นเครื่อง</dt><dd><b>${esc(mdef)}</b><div class="vwhen">มาโคร ABB standard (ตารางมาโครในคู่มือ) · ตารางพารามิเตอร์ (Factory macro) ระบุ ${esc(p[2])}</div></dd>` : `<dt>ค่าโรงงาน</dt><dd><b>${esc(p[2] || "–")}</b></dd>`}${!variants.length && p[6] ? `<dt>ช่วงค่า</dt><dd>${esc(p[6])}${note ? `<div class="vnote">ตาราง Additional parameter data ในคู่มือเล่มเดียวกันระบุ ${esc(note)}</div>` : ""}</dd>` : ""}<dt>คู่มือ</dt><dd>${pdfLink(m, p[4])}</dd></dl>
      ${variants.length ? `<div class="vars"><div class="sub">พารามิเตอร์นี้ขึ้นกับโมดูลที่ติดตั้ง</div>${variants.map(v => `<section class="var"><div class="vwhen">เมื่อ ${esc(v[0] || "–")}</div><b>${esc(v[1])}</b>
        <dl class="kv"><dt>ค่าโรงงาน</dt><dd>${esc(v[2])}</dd>${v[4] ? `<dt>ช่วงค่า</dt><dd>${esc(v[4])}</dd>` : ""}</dl>${optTables(v[3])}</section>`).join("")}</div>` : optTables(p[5])}
      <div class="muted" style="font-size:13px">คำอธิบายเต็มของพารามิเตอร์นี้อยู่ในคู่มือ ABB ตามลิงก์ด้านบน</div>
      ${used.length ? `<div><div class="sub">ใช้ในงานตั้งค่า</div><div class="chips">${used.map(r => `<button class="btn sm" type="button" data-usefn="${r.id}">${esc(r.title)}</button>`).join("")}</div></div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap">${SIM_MODELS.includes(m) ? `<button class="btn pri" type="button" data-simgo="${esc(n)}">เปิดในจอจำลอง ${esc(m)}</button>` : ""}<button class="btn" type="button" data-copy="${esc(n + " " + p[1])}">คัดลอก “${esc(n)} ${esc(p[1])}”</button></div>
    </div></aside>`;
  document.body.style.overflow = "hidden";
}
function closeDrawer() { $("#drawer-root").innerHTML = ""; document.body.style.overflow = ""; }
document.addEventListener("click", e => {
  if (e.target.closest("[data-close]")) { closeDrawer(); return; }
  const u = e.target.closest("[data-usefn]"); if (u) { closeDrawer(); S.fn = u.dataset.usefn; setTab("set"); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#drawer-root").innerHTML) closeDrawer(); });
