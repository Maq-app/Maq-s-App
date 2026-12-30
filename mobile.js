/* Writer's Desk — โหมดมือถือ (เฉพาะจอสัมผัสกว้างไม่เกิน 760px)
 * เน้น: การเงิน/อยากซื้อ · ใบเสนอราคา · อาหาร-นอน-อารมณ์ · ปฏิทิน/วันนี้ · To do
 * ซ่อนที่เหลือ (โหลโคลเวอร์ ตัวนับคำ Pomodoro สถิติ คลังงาน ฯลฯ)
 * ทดสอบบนคอม: เปิดลิงก์ต่อท้ายด้วย ?m=1 */
(function () {
  "use strict";
  var root = document.documentElement;
  var forced = /[?&]m=1\b/.test(location.search);
  var mq = window.matchMedia("(max-width:760px) and (pointer:coarse)");
  function isM() { return forced || mq.matches; }
  function apply() { root.classList.toggle("wd-m", isM()); if (!isM()) root.classList.remove("m-day"); }
  apply();
  if (mq.addEventListener) mq.addEventListener("change", apply);

  var css =
    "#wdBar{display:none}" +
    ".wd-m body{overflow:auto}" +
    ".wd-m .app{display:block;height:auto;min-height:100vh;min-height:100dvh;min-width:0;padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}" +
    ".wd-m .col-in{height:auto;overflow:visible;padding:12px}" +
    /* ซ่อนคอลัมน์ซ้ายทั้งหมด (วันที่ สถิติคำ ขนาดตัวอักษร โหลโคลเวอร์) — ปุ่มเมนูเดิมยังอยู่ใน DOM ให้แถบล่างเรียกใช้ */
    ".wd-m .left{display:none}" +
    /* หน้าแรก: เหลือ 7 วันข้างหน้า → To do → ปฏิทิน */
    ".wd-m #main.fit{overflow:visible;display:block}" +
    ".wd-m #kpiBox,.wd-m #homeSum,.wd-m details.addc,.wd-m section.prog{display:none!important}" +
    ".wd-m .hgrid{display:flex;flex-direction:column;gap:14px}" +
    ".wd-m .hl,.wd-m .hr{display:contents}" +
    ".wd-m .agc{order:1}.wd-m #todoBox{order:2}.wd-m #calBox{order:3}" +
    /* หน้าอื่นๆ: ซ่อนแท็บ “พวกก้อน” */
    ".wd-m .ptabs button[data-page=chibi]{display:none}" +
    /* คอลัมน์ขวา = หน้า “วันนี้” (อาหาร/นอน/รู้สึก) แสดงเฉพาะตอนเลือกแท็บนั้น */
    ".wd-m .right{display:none}" +
    ".wd-m.m-day .right{display:block}" +
    ".wd-m.m-day .app>main{display:none}" +
    ".wd-m .right .col-in{display:flex;flex-direction:column;align-items:stretch}" +
    ".wd-m .right .col-in>*{min-width:0;max-width:100%}" +
    ".wd-m #pomo{display:none}" +
    ".wd-m .tabs button[data-t=words]{display:none}" +
    /* ไม่ให้ของลอยทับแถบล่าง */
    ".wd-m .toast{bottom:calc(76px + env(safe-area-inset-bottom,0px));right:12px}" +
    ".wd-m #wdSync{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:12px;left:auto;bottom:auto}" +
    ".wd-m #wdMenu{position:absolute;top:calc(58px + env(safe-area-inset-top,0px));right:12px;left:auto;bottom:auto}" +
    ".wd-m body:has(#toast.on) .app{padding-bottom:calc(250px + env(safe-area-inset-bottom,0px))}" +
    /* แถบเมนูล่าง */
    ".wd-m #wdBar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:40;gap:4px;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px));background:var(--lav);border-top:2px solid var(--deep)}" +
    "#wdBar button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:48px;padding:3px 2px;border:2px solid transparent;border-radius:12px;background:transparent;color:var(--ink);font:600 11px Prompt,'Noto Sans Thai',sans-serif;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}" +
    "#wdBar button span{font-size:19px;line-height:1.1}" +
    "#wdBar button.on{background:var(--butter);border-color:var(--deep);box-shadow:2px 2px 0 var(--deep)}";
  var st = document.createElement("style");
  st.id = "wd-mobile"; st.textContent = css;
  document.head.appendChild(st);

  /* ลำดับปุ่มเมนูเดิม (#navW): 0 Home · 1 ปฏิทิน · 2 สถิติ · 3 การเงิน · 4 สุขภาพ · 5 ตั้งค่า */
  var ITEMS = [["0", "🏠", "หน้าแรก"], ["1", "📅", "ปฏิทิน"], ["day", "📝", "วันนี้"], ["3", "💰", "การเงิน"], ["4", "🌷", "สุขภาพ"], ["5", "⚙️", "ตั้งค่า"]];
  var bar;

  function navBtns() { return document.querySelectorAll("#navW button"); }

  function setOn() {
    if (!bar) return;
    var day = root.classList.contains("m-day"), navs = navBtns();
    Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) {
      var k = b.getAttribute("data-i"), on;
      if (k === "day") on = day;
      else { var n = navs[+k]; on = !day && !!n && n.classList.contains("on"); }
      b.classList.toggle("on", on);
      b.setAttribute("aria-current", on ? "page" : "false");
    });
  }

  function toTop() { window.scrollTo(0, 0); var m = document.getElementById("main"); if (m) m.scrollTop = 0; }

  function showDay() { root.classList.add("m-day"); setOn(); toTop(); ensureMeals(); }

  /* แท็บเริ่มต้นของการ์ดรายวันเป็น “คำ” → บนมือถือให้เริ่มที่ “อาหาร” */
  function ensureMeals() {
    if (!isM()) return;
    var on = document.querySelector(".tabs button.on");
    if (!on || on.getAttribute("data-t") === "words") {
      var m = document.querySelector(".tabs button[data-t=meals]");
      if (m) m.click();
    }
  }

  function build() {
    bar = document.createElement("nav");
    bar.id = "wdBar"; bar.setAttribute("aria-label", "เมนูหลัก");
    bar.innerHTML = ITEMS.map(function (it) {
      return "<button type='button' data-i='" + it[0] + "'><span>" + it[1] + "</span>" + it[2] + "</button>";
    }).join("");
    document.body.appendChild(bar);

    bar.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("button");
      if (!b) return;
      var k = b.getAttribute("data-i");
      if (k === "day") { showDay(); return; }
      root.classList.remove("m-day");
      var n = navBtns()[+k];
      if (n) n.click();
      setOn(); toTop();
    });

    /* กดวันที่/ลิงก์ที่ต้องไปกรอกรายวัน (ในปฏิทิน หน้าสุขภาพ) → สลับไปหน้า “วันนี้” */
    document.addEventListener("click", function (ev) {
      if (!isM()) return;
      var t = ev.target.closest && ev.target.closest("[data-act=edit-day],[data-act=sleep-edit],[data-act=sleep-go]");
      if (t) setTimeout(showDay, 0);
    });

    var nav = document.getElementById("navW");
    if (nav) new MutationObserver(setOn).observe(nav, { childList: true, subtree: true });
    var right = document.getElementById("rightW");
    if (right) new MutationObserver(ensureMeals).observe(right, { childList: true, subtree: true });

    mq.addEventListener && mq.addEventListener("change", function () { apply(); setOn(); ensureMeals(); });
    setOn(); ensureMeals();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
