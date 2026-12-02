"use strict";
/* ---------- faults ---------- */
const tipFor = name => TIPS.find(t => t.rx.test(name));
const fName = f => f[2].split(" · ")[0];
function faultListHtml() {
  const m = S.model, fs = (S.fq.trim() ? faultHits(S.fq, m).map(h => h.f) : D[m].F).filter(f => S.fk === "all" || f[0] === S.fk);
  const cur = S.fsel;
  return fs.length ? fs.map(f => `<button type="button" data-fsel="${esc(f[1] + "|" + f[0])}" aria-current="${cur === f[1] + "|" + f[0]}"><span class="pno">${esc(f[1])}</span><span>${esc(fName(f))}</span><span class="tag ${f[0]}">${f[0] === "F" ? "Fault" : ["o", "a"].includes(fam(m)) ? "Alarm" : "Warning"}</span></button>`).join("")
    : `<div class="empty">ไม่พบรหัสนี้ใน ${m}</div>`;
}
function renderFault() {
  const m = S.model, f = S.fsel && D[m].F.find(x => x[1] + "|" + x[0] === S.fsel);
  $("#main").innerHTML = `<div class="split">
    <aside class="card side ${f ? "hide-m" : ""}"><div class="filters"><input class="input" id="fq" type="search" placeholder="รหัสบนจอ เช่น 2310, A2B1 หรือชื่อ" value="${esc(S.fq)}" aria-label="Search code">
      <div class="seg">${[["all", "ทั้งหมด"], ["F", "Fault"], ["W", ["o", "a"].includes(fam(m)) ? "Alarm" : "Warning"]].map(([k, l]) => `<button type="button" data-fk="${k}" aria-pressed="${S.fk === k}">${l}</button>`).join("")}</div></div>
      <div class="list" id="flist">${faultListHtml()}</div></aside>
    <section class="${f ? "fdetail" : "card hide-m"}">${f ? faultView(f) : `<div class="hd"><h2>ค้นหา Fault – ${m}</h2></div>${docLine(m)}<div class="bd"><p class="muted" style="margin:0">พิมพ์รหัสที่ขึ้นบนจอไดร์ฟ (พิมพ์ F2310 หรือ Fault 2310 ก็ได้) แล้วเลือกจากรายการ · แต่ละรหัสแบ่งเป็น 2 กรอบ: ข้อมูลจากคู่มือ ABB และคำแนะนำจาก TG Control</p></div>`}</section></div>`;
  const inp = $("#fq"); inp.addEventListener("input", () => { S.fq = inp.value; $("#flist").innerHTML = faultListHtml(); });
}
function faultView(f) {
  const m = S.model, t = tipFor(f[2]);
  // second line facts from the manual's name cell: the text can be edited by the user, the parameter that sets the action
  const extra = f[2].split(" · ").slice(1).map(x => x === "Editable message text" ? "ข้อความบนจอผู้ใช้เปลี่ยนได้ (Editable message text) – ลูกค้าอาจเห็นข้อความอื่น ให้ยึดรหัสเป็นหลัก"
    : x.startsWith("Programmable ") ? `ตั้งการทำงานได้ที่ ${linkify(x.replace(/^Programmable \w+:\s*/, ""), m)}` : esc(x));
  const kind = f[0] === "F" ? "Fault" : ["o", "a"].includes(fam(m)) ? "Alarm" : "Warning";
  // two boxes, so it is clear what is printed in ABB's manual and what is TG Control's own advice
  return `<div class="bd fview">
    <button class="back" type="button" data-fback>‹ กลับ</button>
    <section class="fbox man" aria-label="ข้อมูลจากคู่มือ ABB">
      <div class="fbox-h">ข้อมูลจากคู่มือ ABB</div>
      <div class="fcode"><span class="pno big">${esc(f[1])}</span><span class="tag ${f[0]}">${kind.toUpperCase()}</span></div>
      <h1>${esc(fName(f))}</h1>
      ${extra.length ? `<div class="ffacts">${extra.map(x => `<div>${x}</div>`).join("")}</div>` : ""}
      <div class="fsrc">${pdfLink(m, f[5])}</div>
    </section>
    <section class="fbox tg" aria-label="คำแนะนำจาก TG Control">
      <div class="fbox-h"><img src="img/tg-control.png" alt="" width="34" height="18">คำแนะนำจาก TG Control</div>
      ${t ? `<div><div class="sub">สาเหตุที่พบบ่อย</div><div>${esc(t.why)}</div></div>
      ${t.ask.length ? `<div><div class="sub">ถามลูกค้า</div><ul>${t.ask.map(a => `<li>${esc(a)}</li>`).join("")}</ul></div>` : ""}
      ${t.do.length ? `<div><div class="sub">ตรวจ / แก้ไข</div><ol>${t.do.map(a => `<li>${linkify(a, m)}</li>`).join("")}</ol></div>` : ""}
      <div class="fnote">เรียบเรียงจากงานบริการของ TG Control ไม่ใช่ข้อความในคู่มือ – ถ้าขัดกัน ให้ยึดคู่มือ ABB</div>`
      : `<div class="muted">ยังไม่มีคำแนะนำสำหรับรหัสนี้ – ดูสาเหตุและวิธีแก้ในคู่มือ ABB (ลิงก์ในกรอบด้านบน)</div>`}
    </section>
    <div><button class="btn" type="button" data-copy="${esc(`${m} ${kind} ${f[1]} ${fName(f)}`)}">คัดลอกรหัสและชื่อ</button></div>
  </div>`;
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-fback]")) { S.fsel = null; renderFault(); return; }
  const b = e.target.closest("[data-fsel]"); if (b) { S.fsel = b.dataset.fsel; if (S.tab !== "fault") setTab("fault"); else { renderFault(); if (innerWidth <= 900) window.scrollTo(0, 0); } return; }
  const k = e.target.closest("[data-fk]"); if (k) { S.fk = k.dataset.fk; renderFault(); }
});
