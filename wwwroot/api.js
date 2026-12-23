/* NOVENTRA Dental OS — data adapter: binds the design layer to the live API */
(function () {
  var MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var curPatient = null, booted = false;

  function el(id) { return document.getElementById(id); }
  function showErr(msg, form) {
    form = form || document.querySelector(".dash-drawer .book-form");
    if (form) {
      var box = form.querySelector(".inline-err");
      if (!box) {
        box = document.createElement("div");
        box.className = "book-error show inline-err";
        box.setAttribute("role", "alert");
        form.insertBefore(box, form.firstChild);
      }
      box.textContent = msg;
      box.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    toast(msg);
  }
  function setBusy(form, on) {
    if (!form) return;
    var b = form.querySelector('button[type="submit"]');
    if (!b) return;
    if (on) {
      if (!b.getAttribute("data-label")) b.setAttribute("data-label", b.textContent.trim());
      b.disabled = true; b.classList.add("is-busy");
      b.textContent = "جارٍ الحفظ…";
    } else {
      b.disabled = false; b.classList.remove("is-busy");
      var l = b.getAttribute("data-label"); if (l) b.textContent = l;
    }
  }
  function okMsg(form, msg) {
    if (!form) return;
    var box = form.querySelector(".inline-ok");
    if (!box) {
      box = document.createElement("div");
      box.className = "inline-ok";
      box.setAttribute("role", "status");
      box.style.cssText = "margin:0 0 12px;padding:11px 14px;border-radius:12px;background:var(--green-soft,#CDEEDF);color:var(--petrol,#0E3A45);font-weight:700;font-size:15px";
      form.insertBefore(box, form.firstChild);
    }
    box.textContent = msg;
  }
  function clearErr(form) {
    if (!form) return;
    var b = form.querySelector(".inline-err"); if (b) b.remove();
    var o = form.querySelector(".inline-ok"); if (o) o.remove();
  }
  function money(n) { return Number(n || 0).toLocaleString("en-US"); }
  function val(id) { var e = el(id); return e ? e.value : ""; }
  function intv(id) { var v = parseInt(val(id), 10); return isNaN(v) ? null : v; }

  async function api(path, body, method) {
    var r = await fetch(path, {
      method: method || (body ? "POST" : "GET"),
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin"
    });
    if (r.status === 401) { location.href = "/login.html"; throw new Error("unauth"); }
    var j = null;
    try { j = await r.json(); } catch (e) { j = {}; }
    if (!r.ok) throw new Error((j && j.error) || ("HTTP " + r.status));
    return j;
  }

  function apply(s) {
    window.DOCTORS = s.doctors;
    window.DB = {
      doctors: s.doctors, chairs: s.chairs, patients: s.patients, appointments: s.appointments,
      todayISO: s.todayISO, extraCollected: s.extraCollected || 0,
      extraCollectedByMethod: s.extraCollectedByMethod || {}, extraPaymentToday: s.extraPaymentToday || { amount: 0 }
    };
    window.PROC = s.proc; window.PROC_DUR = s.procDur; window.TOOTH_PROCS = s.toothProcs;
    window.APPTS = s.appts; window.TX_CATALOG = s.txCatalog; window.TX_META = s.txMeta;
    window.TX_CATS = s.txCats; window.ST_CATS = s.stCats;
    window.TX_INVOICES = s.txInvoices; window.INVENTORY = s.inventory; window.ST_MOVES = s.stMoves;
    window.PATIENT = s.patient; window.PLAN = s.plan; window.INVOICE = s.invoice;
    window.METRICS = s.metrics; window.REV = s.rev;
    window.__EXPENSES = s.expenses || []; window.__CLINIC = s.clinic;
    curPatient = s.patient.id;
    window.__CUR = curPatient;
  }

  var _dbCollected = window.dbCollected;
  window.dbCollected = function (date) {
    var base = _dbCollected ? _dbCollected(date) : 0;
    if (date === DB.todayISO && METRICS && METRICS.paymentsToday) base += METRICS.paymentsToday;
    return base;
  };

  async function reload(pid) {
    var s = await api("/api/state" + (pid || curPatient ? "?patient=" + encodeURIComponent(pid || curPatient) : ""));
    apply(s);
    var y = window.scrollY;
    renderAll(false);
    window.scrollTo(0, y);
    return s;
  }

  /* ---------- post-render decoration ---------- */
  var MONTHS_AR = MONTHS;
  var DAYS_AR = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  function todayArText() {
    var d = new Date(DB.todayISO + "T00:00:00");
    return "اليوم " + d.getDate() + " " + MONTHS_AR[d.getMonth()];
  }
  function todayFullAr() {
    var d = new Date(DB.todayISO + "T00:00:00");
    return DAYS_AR[d.getDay()] + " " + d.getDate() + " " + MONTHS_AR[d.getMonth()] + " " + d.getFullYear();
  }

  function substitute(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n, changes = 0;
    var targets = [];
    while ((n = walker.nextNode())) {
      var t = n.nodeValue;
      if (t && (t.indexOf("مريم سامي") >= 0 || t.indexOf("P-0148") >= 0 || /\d{1,2} ديسمبر 2026/.test(t) || t.indexOf("22 ديسمبر") >= 0)) targets.push(n);
    }
    targets.forEach(function (n) {
      var t = n.nodeValue;
      if (PATIENT.ar !== "مريم سامي") t = t.split("مريم سامي").join(PATIENT.ar);
      if (PATIENT.id !== "P-0148") t = t.split("P-0148").join(PATIENT.id);
      t = t.replace(/الثلاثاء 22 ديسمبر 2026|22 ديسمبر 2026/g, todayFullAr());
      t = t.split("اليوم 22 ديسمبر").join(todayArText());
      t = t.split("22 ديسمبر").join(todayArText().replace("اليوم ", ""));
      t = t.split("بخطة مريم").join("بخطة " + PATIENT.ar);
      n.nodeValue = t; changes++;
    });
  }

  function patientBar() {
    var stage = el("stage");
    if (!stage || S.screen !== "patient") return;
    if (el("patBar")) return;
    var bar = document.createElement("div");
    bar.id = "patBar";
    bar.className = "pat-bar";
    var opts = DB.patients.map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === curPatient ? " selected" : "") + ">" + esc(p.ar) + " — " + p.id + "</option>";
    }).join("");
    bar.innerHTML = '<span class="pb-label">' + ic("users") + "ملف المريض</span>" +
      '<select id="patSel" aria-label="اختيار المريض">' + opts + "</select>" +
      '<button type="button" class="dash-btn line" id="patNew">' + ic("plus") + "مريض جديد</button>" +
      '<button type="button" class="dash-btn line" id="patEdit">' + ic("file") + "تعديل البيانات</button>" +
      '<button type="button" class="dash-btn line" id="patPlan">' + ic("receipt") + "خطة العلاج</button>";
    stage.insertBefore(bar, stage.firstChild);
    el("patSel").addEventListener("change", function (e) { reload(e.target.value); });
    el("patNew").addEventListener("click", function () { patientDrawer(null); });
    el("patEdit").addEventListener("click", function () { patientDrawer(PATIENT); });
    var pb = el("patPlan"); if (pb) pb.addEventListener("click", planDrawer);
  }

  function logoutBtn() {
    if (window.__DEMO) return;
    var rail = document.querySelector(".dash-rail");
    if (!rail || el("logoutBtn")) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "logoutBtn"; b.className = "dash-btn line";
    b.style.cssText = "margin:14px 12px 18px;width:calc(100% - 24px);justify-content:center";
    b.innerHTML = ic("logout") || "خروج";
    b.appendChild(document.createTextNode(" خروج من النظام"));
    b.addEventListener("click", async function () {
      await api("/api/logout", {});
      location.href = "/login.html";
    });
    rail.appendChild(b);
  }

  function disablePastSlots() {
    var drawer = document.querySelector(".book-drawer");
    if (!drawer || !S.booking) return;
    if (S.booking.date !== DB.todayISO) return;
    var now = new Date();
    var mins = now.getHours() * 60 + now.getMinutes() + 15;
    drawer.querySelectorAll("[data-book-slot]").forEach(function (b) {
      var t = b.getAttribute("data-book-slot") || "";
      var parts = t.split(":");
      var slot = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
      if (slot < mins) {
        b.disabled = true;
        b.setAttribute("title", "الوقت ده عدّى");
      }
    });
  }

  try {
    new MutationObserver(function () { railDrawer(); }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  function postRender() {
    railDrawer();
    patientBar();
    disablePastSlots();
    logoutBtn();
    var stage = el("stage");
    if (stage) substitute(stage);
    var drawer = document.querySelector(".dash-drawer");
    if (drawer) substitute(drawer);
  }

  /* kill the browser's own English validation bubbles inside drawers: we show Arabic messages */
  function noValidateAll() {
    var fs = document.querySelectorAll(".dash-drawer form");
    for (var i = 0; i < fs.length; i++) {
      if (!fs[i].hasAttribute("novalidate")) fs[i].setAttribute("novalidate", "novalidate");
      var m = fs[i].querySelectorAll("[max]");
      for (var j = 0; j < m.length; j++) m[j].removeAttribute("max");
    }
  }
  try {
    new MutationObserver(noValidateAll).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  document.addEventListener("click", function () { noValidateAll(); }, true);

  /* mobile: the rail is an off-canvas drawer behind a menu button */
  function railDrawer() {
    if (document.getElementById("railToggle")) return;
    var btn = document.createElement("button");
    btn.id = "railToggle"; btn.type = "button"; btn.className = "rail-toggle";
    btn.setAttribute("aria-label", "القائمة"); btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    var scrim = document.createElement("div");
    scrim.className = "rail-scrim"; scrim.id = "railScrim";
    document.body.appendChild(btn); document.body.appendChild(scrim);
    function rail() { return document.querySelector(".dash-rail"); }
    function close() { var r = rail(); if (r) r.classList.remove("open"); scrim.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    function open() { var r = rail(); if (r) r.classList.add("open"); scrim.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    btn.addEventListener("click", function () { var r = rail(); if (r && r.classList.contains("open")) close(); else open(); });
    scrim.addEventListener("click", close);
    document.addEventListener("click", function (e) {
      var r = rail();
      if (r && r.classList.contains("open") && e.target.closest && e.target.closest(".dash-nav button")) close();
    }, true);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  var _renderStage = window.renderStage;
  window.renderStage = function (a) { _renderStage(a); postRender(); };
  window.renderAll = function (a) { window.renderStage(a); };

  /* ---------- patient drawer ---------- */
  function patientDrawer(p) {
    var existing = el("patDrawer"); if (existing) existing.remove();
    var isEdit = !!p;
    var wrap = document.createElement("div");
    wrap.id = "patDrawer";
    wrap.innerHTML =
      '<div class="dash-scrim" data-pat-close></div>' +
      '<aside class="dash-drawer" role="dialog" aria-modal="true" aria-label="بيانات المريض">' +
        '<div class="dr-body"><div class="dr-top"><div><h2>' + (isEdit ? "تعديل بيانات المريض" : "مريض جديد") + "</h2>" +
        '<div class="muted3" style="margin-top:7px;font-size:15.5px">' + (isEdit ? "البيانات تُحفظ في قاعدة البيانات وتظهر في كل الشاشات." : "يُسجَّل المريض بملف جديد ويظهر فورًا في البحث والحجز.") + "</div></div>" +
        '<button type="button" class="dash-close" data-pat-close aria-label="إغلاق">' + ic("x") + "</button></div>" +
        '<form class="book-form" id="patForm">' +
          '<div class="book-field"><label for="pfName">' + ic("users") + "اسم المريض</label>" +
          '<input id="pfName" required value="' + (isEdit ? esc(p.ar) : "") + '" placeholder="مثال: مريم سامي"></div>' +
          '<div class="book-2col">' +
            '<div class="book-field"><label for="pfPhone">' + ic("phone") + "الموبايل</label>" +
            '<input id="pfPhone" dir="ltr" style="text-align:end" value="' + (isEdit ? esc(p.phone || "") : "") + '" placeholder="+20 1xx xxx xxxx"></div>' +
            '<div class="book-field"><label for="pfAge">' + ic("calendar") + "السن</label>" +
            '<input id="pfAge" type="number" min="1" max="110" value="' + (isEdit ? (p.age || "") : "") + '"></div>' +
          "</div>" +
          '<div class="book-2col">' +
            '<div class="book-field"><label for="pfBlood">' + ic("activity") + "فصيلة الدم</label>" +
            '<input id="pfBlood" value="' + (isEdit ? esc(p.blood || "") : "") + '" placeholder="O+"></div>' +
            '<div class="book-field"><label for="pfAllergy">' + ic("alert") + "حساسية موثقة</label>" +
            '<input id="pfAllergy" value="' + (isEdit ? esc(p.allergy || "") : "") + '" placeholder="مثال: بنسلين"></div>' +
          "</div>" +
          '<div class="dash-dr-acts" style="margin-top:2px">' +
            '<button type="submit" class="dash-btn solid">' + ic("check") + (isEdit ? "حفظ التعديل" : "إضافة المريض") + "</button>" +
            '<button type="button" class="dash-btn line" data-pat-close>' + ic("x") + "إلغاء</button>" +
          "</div></form></div></aside>";
    (document.querySelector(".dash") || el("stage") || document.body).appendChild(wrap);
    if (window.animateDrawer) animateDrawer();
    wrap.querySelectorAll("[data-pat-close]").forEach(function (b) { b.addEventListener("click", function () { wrap.remove(); }); });
    el("patForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var self = ev.target; clearErr(self); setBusy(self, true);
      var body = { ar: val("pfName").trim(), phone: val("pfPhone").trim(), age: intv("pfAge"), blood: val("pfBlood").trim() || "—", allergy: val("pfAllergy").trim() || null };
      if (!body.ar) { toast("اكتب اسم المريض"); return; }
      try {
        if (isEdit) { await api("/api/patients/" + encodeURIComponent(p.id), body, "PUT"); }
        else { var r = await api("/api/patients", body); curPatient = r.id; }
        wrap.remove();
        await reload(curPatient);
        S.screen = "patient";
        renderAll(false);
        toast(isEdit ? "حُفظت بيانات " + body.ar : "أُضيف المريض " + body.ar + " بملف " + (curPatient || ""));
      } catch (e) { showErr(e.message, self); }
      finally { setBusy(self, false); }
    });
  }

  /* ---------- mutation handlers ---------- */
  var handlers = {};

  handlers.bookForm = async function () {
    var b = S.booking || {};
    var name = (val("bkPatient") || b.patient || "").trim();
    var phone = (val("bkPhone") || b.phone || "").trim();
    if (!name) { toast("اكتب اسم المريض"); return; }
    if (!b.time) { toast("اختر وقتًا متاحًا"); return; }
    var existing = DB.patients.filter(function (p) { return p.ar === name; })[0];
    var r = await api("/api/appointments", {
      patientId: existing ? existing.id : null, patientAr: name, patientEn: name, phone: phone,
      date: b.date || DB.todayISO, time: b.time, proc: b.proc, tooth: b.tooth ? parseInt(b.tooth, 10) : null,
      chair: b.chair, doctorId: b.docId, duration: b.duration || PROC_DUR[b.proc], notes: b.notes || ""
    });
    S.booking = null; S.bookError = "";
    await reload(existing ? existing.id : r.patientId);
    toast("تم حجز موعد " + name + " — " + (b.time) + " · " + procName(b.proc));
  };

  handlers.txTreatForm = async function () {
    var d = S.txDrawer || {};
    var name = val("txName").trim(), price = intv("txPrice"), dur = intv("txDur");
    if (!name || !(price > 0) || !(dur > 0)) { toast("أدخل اسم العلاج وسعرًا ومدة صحيحين"); return; }
    await api("/api/procedures", {
      key: d.type === "edit" ? d.key : null, ar: name, en: name, price: price, duration: dur,
      category: val("txCatSel"), desc: val("txDesc").trim(), active: !!d.active, toothRequired: !!d.toothReq
    });
    S.txDrawer = null;
    await reload();
    toast(d.type === "edit" ? "حُفظ تعديل «" + name + "» بسعر " + price.toLocaleString("en-US") + " ج.م" : "أُضيف «" + name + "» للكتالوج بسعر " + price.toLocaleString("en-US") + " ج.م");
  };

  handlers.txLinkForm = async function () {
    var d = S.txDrawer || {};
    var tooth = intv("txToothIn");
    if (TOOTH_PROCS[d.key] && !(tooth >= 11 && tooth <= 48)) { toast("هذا العلاج مرتبط بسن — أدخل رقم سن صحيح بترقيم FDI"); return; }
    await api("/api/plans", { patientId: curPatient, proc: d.key, tooth: tooth, plannedDate: val("txDateIn") || DB.todayISO, doctorId: parseInt(val("txDocSel"), 10) || 1 });
    S.txDrawer = null;
    await reload();
    toast("أُضيفت خطوة «" + procName(d.key) + (tooth ? " — سن " + tooth : "") + "» إلى خطة " + PATIENT.ar);
  };

  handlers.txPayForm = async function () {
    var d = S.txDrawer || {};
    var amount = intv("txPayAmt");
    var invNow = (window.TX_INVOICES || []).filter(function (x) { return x.no === d.no; })[0];
    var dueNow = null;
    if (invNow && typeof txInvTotals === "function") { try { dueNow = Number(txInvTotals(invNow).due || 0); } catch (e) { dueNow = null; } }
    if (dueNow === null || isNaN(dueNow)) dueNow = Number(d.remaining || 0);
    if (!(amount > 0)) { showErr("أدخل مبلغًا أكبر من صفر", document.getElementById("txPayForm")); return; }
    if (amount > dueNow) { showErr("المبلغ أكبر من المتبقي (" + money(dueNow) + " ج.م)", document.getElementById("txPayForm")); return; }
    var r = await api("/api/payments", { invoiceNo: d.no, amount: amount, method: d.method || "cash" });
    await reload();
    S.txTab = "invoices"; S.txInvFilter = "all";
    txOpenDrawer({ type: "invoice", no: d.no });
    toast("سُجلت دفعة " + amount.toLocaleString("en-US") + " ج.م على فاتورة " + d.no + (r.remaining > 0 ? " — المتبقي " + Number(r.remaining).toLocaleString("en-US") + " ج.م" : " — الفاتورة مدفوعة بالكامل"));
  };

  handlers.txCreateForm = async function () {
    var steps = txPlanSteps();
    var chosen = steps.filter(function (s, i) { return !s.invoiced && S.txCreateSel[i]; });
    if (!chosen.length) { toast("اختر خطوة واحدة على الأقل من خطة العلاج"); return; }
    var discount = intv("txDiscountIn") || 0;
    var r = await api("/api/invoices", {
      patientId: curPatient, due: val("txDueIn") || DB.todayISO, discount: discount,
      items: chosen.map(function (s) { return { planId: s.id, proc: s.proc, tooth: s.tooth || null, qty: 1, price: s.price }; })
    });
    S.txCreateSel = {}; S.txTab = "invoices"; S.txInvFilter = "all"; S.txInvQuery = "";
    await reload();
    txOpenDrawer({ type: "invoice", no: r.no });
    toast("صدرت فاتورة " + r.no + " من خطة " + PATIENT.ar);
  };

  handlers.stMoveForm = async function () {
    var d = S.stDrawer || {};
    var qty = intv("stQty");
    var form = document.getElementById("stMoveForm");
    if (qty === null || qty === 0) { showErr("أدخل كمية أكبر من صفر", form); return; }
    if (qty < 0) { showErr("الكمية لا تكون سالبة — اكتب رقمًا موجبًا", form); return; }
    var item = invById(d.item);
    if (d.mtype === "out" && item && qty > Number(item.qty || 0)) { showErr("الكمية المطلوبة أكبر من المتاح (" + money(item.qty) + ")", form); return; }
    var reason = val("stReason").trim() || (d.mtype === "in" ? "استلام من المورد" : "استهلاك في " + stLinkAr(item));
    var r = await api("/api/inventory/moves", { itemId: d.item, type: d.mtype, qty: qty, reason: reason });
    S.stDrawer = null; S.stTab = "stock";
    await reload();
    toast((d.mtype === "in" ? "سُجل وارد " : "سُجل صادر ") + qty + " — الرصيد الآن " + r.qty);
  };

  handlers.stItemForm = async function () {
    var name = val("stName").trim();
    if (!name) { toast("اكتب اسم الصنف"); return; }
    await api("/api/inventory/items", {
      ar: name, category: val("stCatSel"), unitAr: val("stUnit").trim() || "وحدة",
      qty: intv("stQty0") || 0, min: intv("stMin") || 1, proc: val("stProcSel") || null, expiry: val("stExp").trim() || "—"
    });
    S.stDrawer = null; S.stTab = "stock";
    await reload();
    toast("أُضيف «" + name + "» إلى المخزن");
  };

  document.addEventListener("submit", async function (e) {
    var id = e.target && e.target.id;
    var h = handlers[id];
    if (!h) return;
    e.preventDefault(); e.stopPropagation();
    var form = e.target;
    form.setAttribute("novalidate", "novalidate");
    clearErr(form);
    setBusy(form, true);
    try { await h(); } catch (err) { showErr(err.message || "تعذر حفظ البيانات", form); }
    finally { setBusy(form, false); }
  }, true);

  /* appointment status actions */
  document.addEventListener("click", async function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-appt-action]") : null;
    if (!btn || !S.drawerId) return;
    var appt = DB.appointments.filter(function (a) { return a.id === S.drawerId; })[0];
    if (!appt) return;
    var action = btn.getAttribute("data-appt-action");
    var map = { confirmed: "confirmed", waiting: "waiting", progress: "progress", completed: "completed", noshow: "noshow", cancelled: "cancelled" };
    if (!map[action]) return;
    e.preventDefault(); e.stopPropagation();
    try {
      await api("/api/appointments/" + encodeURIComponent(appt.id) + "/status", { status: map[action] });
      await reload();
      toast("تم تحديث حالة الموعد إلى " + (action === "waiting" ? "وصل" : action === "progress" ? "جارية" : action === "completed" ? "مكتمل" : action === "noshow" ? "لم يحضر" : action === "cancelled" ? "ملغي" : "مؤكد"));
    } catch (err) { showErr(err.message); }
  }, true);

  /* reports: collected money must come from recorded payments, not appointment flags */
  window.repCollected = function (list, r) {
    var total = 0;
    (TX_INVOICES || []).forEach(function (inv) {
      (inv.payments || []).forEach(function (p) {
        if (p.date && p.date >= r.from && p.date <= r.to) total += Number(p.amount) || 0;
      });
    });
    return total;
  };

  /* plan manager: add / remove plan steps with real persistence */
  function planDrawer() {
    var existing = el("planDrawer"); if (existing) existing.remove();
    var rows = (PLAN || []).map(function (st) {
      var price = st.price != null ? st.price : (PROC[st.proc] ? PROC[st.proc].price : 0);
      return '<div class="dash-dr-card" style="display:flex;align-items:center;gap:12px;margin-top:10px">' +
        '<span class="tx-ic aq">' + ic("tooth") + "</span>" +
        '<div style="flex:1;min-width:0"><div style="font-weight:700">' + esc(procName(st.proc)) +
        (st.tooth ? ' — سن <span class="num">' + st.tooth + "</span>" : "") + "</div>" +
        '<div class="muted3" style="font-size:13px">' + (st.state === "done" ? "مكتملة" : st.state === "now" ? "جارية" : "معتمدة") +
        " · " + esc(st.dateAr || st.date || "") + " · " + (st.invoiced ? "مفوترة" : "غير مفوترة") + "</div></div>" +
        '<span class="num" style="font-weight:700">' + Number(price).toLocaleString("en-US") + " ج.م</span>" +
        (st.invoiced ? "" : '<button type="button" class="dash-btn line" data-plan-del="' + st.id + '">' + ic("x") + "حذف</button>") +
        "</div>";
    }).join("");
    var total = (PLAN || []).reduce(function (s2, st) { return s2 + Number(st.price != null ? st.price : (PROC[st.proc] ? PROC[st.proc].price : 0)); }, 0);
    var wrap = document.createElement("div");
    wrap.id = "planDrawer";
    wrap.innerHTML = '<div class="dash-scrim" data-plan-close></div>' +
      '<aside class="dash-drawer" role="dialog" aria-modal="true" aria-label="خطة العلاج">' +
      '<div class="dr-body"><div class="dr-top"><div><h2>خطة علاج ' + esc(PATIENT.ar) + "</h2>" +
      '<div class="muted3" style="margin-top:7px;font-size:15.5px">مجموع الخطة <span class="num">' + Number(total).toLocaleString("en-US") + "</span> ج.م · " + (PLAN || []).length + " خطوة. الخطوات المفوترة لا تُحذف.</div></div>" +
      '<button type="button" class="dash-close" data-plan-close aria-label="إغلاق">' + ic("x") + "</button></div>" +
      (rows || '<div class="tx-empty" style="margin-top:18px"><div class="t">لا خطوات بعد</div><div class="s">اربط علاجًا من الكتالوج ليبدأ العلاج.</div></div>') +
      '<div class="dash-dr-acts" style="margin-top:18px"><button type="button" class="dash-btn line" data-plan-close>' + ic("x") + "إغلاق</button></div></div></aside>";
    (document.querySelector(".dash") || el("stage") || document.body).appendChild(wrap);
    if (window.animateDrawer) animateDrawer();
    wrap.querySelectorAll("[data-plan-close]").forEach(function (b) { b.addEventListener("click", function () { wrap.remove(); }); });
    wrap.querySelectorAll("[data-plan-del]").forEach(function (b) {
      b.addEventListener("click", async function () {
        try {
          await api("/api/plans/" + b.getAttribute("data-plan-del"), null, "DELETE");
          wrap.remove();
          await reload(curPatient);
          toast("حُذفت الخطوة من الخطة");
        } catch (e) { showErr(e.message); }
      });
    });
  }

  /* reports range patch: use the live date instead of the demo month */
  window.repRange = function () {
    var t = DB.todayISO;
    if (S.repPeriod === "week") return { from: addDaysISO(t, -6), to: t, label: "آخر 7 أيام — حتى اليوم" };
    if (S.repPeriod === "quarter") return { from: addDaysISO(t, -89), to: t, label: "آخر 3 أشهر حتى اليوم" };
    return { from: addDaysISO(t, -29), to: t, label: "آخر 30 يومًا حتى اليوم" };
  };

  /* boot */
  (async function boot() {
    try {
      try { var me = await api("/api/me"); window.__DEMO = !!(me && me.demoMode); } catch (e) { window.__DEMO = false; }
      var s = await api("/api/state");
      apply(s);
      S.apptDate = DB.todayISO;
      S.dashFilter = "all";
      booted = true;
      renderAll(true);
      postRender();
    } catch (e) {
      if (String(e.message) !== "unauth") console.error(e);
    }
  })();
})();
