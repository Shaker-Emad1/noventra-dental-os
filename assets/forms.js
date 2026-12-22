// forms.js — نوافذ الإدخال المشتركة بين الشاشات
import * as S from './store.js';
import * as U from './ui.js';
import { refresh } from './bus.js';

/* ============ حجز موعد ============ */

export function openBookModal({ patientId = '', date = '', time = '' } = {}) {
  const todayISO = S.today();
  const defaultDate = date || todayISO;
  const defaultTime = time || '10:00';
  const pats = S.patients();

  const body = `
    <form id="book-form" novalidate>
      <div class="field">
        <label for="bk-patient">المريض</label>
        <select id="bk-patient" name="patientId">
          <option value="">— اختر مريض —</option>
          ${U.patientOptions(pats, patientId)}
          <option value="__new">+ مريض جديد</option>
        </select>
      </div>
      <div id="new-patient-box" hidden>
        <div class="field-row">
          <div class="field">
            <label for="bk-new-name">اسم المريض</label>
            <input id="bk-new-name" name="newName" type="text" placeholder="مثال: منى عبد الرحمن" autocomplete="off">
          </div>
          <div class="field">
            <label for="bk-new-phone">الموبايل</label>
            <input id="bk-new-phone" name="newPhone" type="tel" placeholder="01xxxxxxxxx" inputmode="tel" autocomplete="off">
          </div>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="bk-date">التاريخ</label>
          <input id="bk-date" name="date" type="date" value="${defaultDate}">
        </div>
        <div class="field">
          <label for="bk-time">الساعة</label>
          <input id="bk-time" name="time" type="time" value="${defaultTime}" step="900">
        </div>
      </div>
      <div class="field-row field-row--3">
        <div class="field">
          <label for="bk-dur">المدة</label>
          <select id="bk-dur" name="duration">
            <option value="15">15 دقيقة</option>
            <option value="30" selected>30 دقيقة</option>
            <option value="45">45 دقيقة</option>
            <option value="60">ساعة</option>
          </select>
        </div>
        <div class="field">
          <label for="bk-dentist">الطبيب</label>
          <select id="bk-dentist" name="dentistId">${U.dentistOptions(S.clinic().dentists)}</select>
        </div>
        <div class="field">
          <label for="bk-chair">الكرسي</label>
          <select id="bk-chair" name="chair">
            <option value="1">كرسي 1</option>
            <option value="2">كرسي 2</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label for="bk-reason">سبب الزيارة</label>
        <input id="bk-reason" name="reason" type="text" list="reason-list" placeholder="كشف، حشو، متابعة…" value="كشف">
        <datalist id="reason-list">
          <option value="كشف"><option value="حشو"><option value="علاج عصب"><option value="خلع">
          <option value="تنظيف جير"><option value="متابعة"><option value="تركيب تاج"><option value="تقويم">
        </datalist>
      </div>
    </form>`;

  const foot = `
    <button class="btn btn--primary" type="submit" form="book-form">حفظ الموعد</button>
    <button class="btn btn--ghost" type="button" data-close>إلغاء</button>`;

  const { el, close } = U.modal({ title: 'حجز موعد جديد', body, foot });

  const form = el.querySelector('#book-form');
  const sel = form.elements.patientId;
  const box = el.querySelector('#new-patient-box');
  sel.addEventListener('change', () => {
    box.hidden = sel.value !== '__new';
    if (!box.hidden) form.elements.newName.focus();
  });
  if (sel.value === '__new') box.hidden = false;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const dateV = U.fieldValue(form, 'date');
    const timeV = U.fieldValue(form, 'time');
    if (!dateV || !timeV) { U.toast('التاريخ والساعة مطلوبين', 'err'); return; }

    let pid = sel.value;
    if (pid === '__new') {
      const name = U.fieldValue(form, 'newName');
      const phone = U.fieldValue(form, 'newPhone');
      if (!name || !phone) { U.toast('اكتب اسم وموبايل المريض الجديد', 'err'); return; }
      pid = S.addPatient({ name, phone, source: 'حجز موعد' }).id;
    }
    if (!pid) { U.toast('اختر المريض أولاً', 'err'); return; }

    const dentistId = U.fieldValue(form, 'dentistId');
    const chair = U.fieldValue(form, 'chair');
    const duration = Number(U.fieldValue(form, 'duration'));
    if (S.hasConflict({ date: dateV, time: timeV, duration, dentistId, chair })) {
      U.toast('الوقت ده محجوز بالفعل (الطبيب أو الكرسي مشغول) — اختر وقت تاني', 'err');
      return;
    }

    const appt = S.bookAppointment({
      patientId: pid,
      date: dateV,
      time: timeV,
      duration,
      dentistId,
      chair,
      reason: U.fieldValue(form, 'reason') || 'كشف',
    });
    close();
    U.toast(`تم حجز الموعد ${U.fmtDateShort(appt.date)} — ${U.fmtTime(appt.time)}`, 'ok');
    refresh();
  });
}

/* ============ مريض جديد / تعديل ============ */

export function openPatientModal({ patientId = null } = {}) {
  const p = patientId ? S.patient(patientId) : null;
  const body = `
    <form id="pat-form" novalidate>
      <div class="field">
        <label for="pt-name">الاسم بالكامل</label>
        <input id="pt-name" name="name" type="text" value="${U.esc(p ? p.name : '')}" placeholder="الاسم ثلاثي" autocomplete="off">
      </div>
      <div class="field-row">
        <div class="field">
          <label for="pt-phone">الموبايل</label>
          <input id="pt-phone" name="phone" type="tel" inputmode="tel" value="${U.esc(p ? p.phone : '')}" placeholder="01xxxxxxxxx">
        </div>
        <div class="field">
          <label for="pt-age">السن</label>
          <input id="pt-age" name="age" type="number" inputmode="numeric" min="1" max="120" value="${p && p.age ? p.age : ''}" placeholder="مثال: 34">
        </div>
      </div>
      <div class="field">
        <label for="pt-gender">النوع</label>
        <select id="pt-gender" name="gender">
          <option value="أنثى" ${p && p.gender === 'أنثى' ? 'selected' : ''}>أنثى</option>
          <option value="ذكر" ${p && p.gender === 'ذكر' ? 'selected' : ''}>ذكر</option>
        </select>
      </div>
      <div class="field">
        <label for="pt-notes">ملاحظات طبية</label>
        <textarea id="pt-notes" name="notes" placeholder="حساسية، أمراض مزمنة، تفضيلات…">${U.esc(p ? p.notes : '')}</textarea>
        <span class="hint">تظهر في ملف المريض وفوق أي إجراء طبي.</span>
      </div>
    </form>`;

  const foot = `<button class="btn btn--primary" type="submit" form="pat-form">${p ? 'حفظ التعديلات' : 'إضافة المريض'}</button>
    <button class="btn btn--ghost" type="button" data-close>إلغاء</button>`;

  const { el, close } = U.modal({ title: p ? 'تعديل بيانات المريض' : 'مريض جديد', body, foot });
  const form = el.querySelector('#pat-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = U.fieldValue(form, 'name');
    const phone = U.fieldValue(form, 'phone');
    if (!name) { U.toast('اسم المريض مطلوب', 'err'); return; }
    if (!phone) { U.toast('رقم الموبايل مطلوب', 'err'); return; }
    const data = {
      name, phone,
      age: U.fieldValue(form, 'age') || null,
      gender: U.fieldValue(form, 'gender'),
      notes: U.fieldValue(form, 'notes'),
    };
    if (p) {
      S.updatePatient(p.id, data);
      U.toast('تم تحديث بيانات المريض', 'ok');
    } else {
      const created = S.addPatient(data);
      U.toast('تمت إضافة المريض', 'ok');
      location.hash = '#/patients/' + created.id;
    }
    close();
    refresh();
  });
}

/* ============ تفاصيل الموعد ============ */

export function openApptModal(apptId) {
  const a = S.appointments().find(x => x.id === apptId);
  if (!a) return;
  const p = S.patient(a.patientId);
  const doc = S.dentist(a.dentistId);
  const endTime = U.addMinutes(a.time, a.duration);

  const body = `
    <div class="spread" style="align-items:flex-start">
      <div class="inline" style="gap:12px">
        <span class="avatar">${U.esc(U.initials(p ? p.name : '؟'))}</span>
        <div>
          <div style="font-weight:600;font-size:16px">${U.esc(p ? p.name : 'مريض محذوف')}</div>
          <div class="muted small">${U.esc(p ? U.fmtPhone(p.phone) : '')}</div>
        </div>
      </div>
      ${U.apptPill(a.status)}
    </div>
    <div class="dl" style="margin-top:16px">
      <div><dt>التاريخ</dt><dd>${U.fmtDate(a.date)}</dd></div>
      <div><dt>الوقت</dt><dd class="num">${U.fmtTime(a.time)} — ${U.fmtTime(endTime)}</dd></div>
      <div><dt>الطبيب</dt><dd>${U.esc(doc.name)}</dd></div>
      <div><dt>الكرسي</dt><dd>كرسي ${a.chair}</dd></div>
      <div style="grid-column:1/-1"><dt>سبب الزيارة</dt><dd>${U.esc(a.reason || '—')}</dd></div>
    </div>`;

  const flow = {
    booked: ['confirmed', 'تأكيد الحجز'],
    confirmed: ['arrived', 'تسجيل وصول'],
    arrived: ['in_progress', 'بدء الكشف'],
    in_progress: ['completed', 'إنهاء الزيارة'],
  };
  const next = flow[a.status];
  const actions = [];
  if (next) actions.push(`<button class="btn btn--primary" data-set="${next[0]}" type="button">${U.ICONS.check} ${next[1]}</button>`);
  if (a.status === 'completed') actions.push(`<button class="btn" data-act="treat" type="button">${U.ICONS.tooth} تسجيل علاج / فاتورة</button>`);
  if (a.status !== 'completed' && a.status !== 'cancelled') {
    actions.push(`<button class="btn" data-act="reschedule" type="button">تأجيل</button>`);
  }
  if (p) {
    actions.push(`<a class="btn" href="#/patients/${p.id}">ملف المريض</a>`);
    actions.push(`<a class="btn" href="#/chart/${p.id}">الشجرة</a>`);
  }
  if (a.status !== 'cancelled' && a.status !== 'completed') {
    actions.push(`<button class="btn btn--danger" data-act="cancel" type="button">إلغاء الموعد</button>`);
  }
  if (a.status === 'cancelled') {
    actions.push(`<button class="btn" data-set="booked" type="button">إرجاع كمحجوز</button>`);
  }

  const foot = `${actions.join('')}<span class="spacer"></span><button class="btn btn--ghost" type="button" data-close>إغلاق</button>`;
  const { el, close } = U.modal({ title: 'تفاصيل الموعد', body, foot });

  el.addEventListener('click', async e => {
    const setBtn = e.target.closest('[data-set]');
    if (setBtn) {
      S.setApptStatus(a.id, setBtn.dataset.set);
      U.toast(U.APPT_STATUS[setBtn.dataset.set].label, 'ok');
      close(); refresh();
      return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'cancel') {
      const ok = await U.confirmDialog({ title: 'إلغاء الموعد', message: 'هل تريد إلغاء هذا الموعد؟ يمكن حجزه من جديد في أي وقت.', confirmLabel: 'إلغاء الموعد', danger: true });
      if (ok) { S.setApptStatus(a.id, 'cancelled'); U.toast('تم إلغاء الموعد'); close(); refresh(); }
    }
    if (act === 'reschedule') { close(); openRescheduleModal(a.id); }
    if (act === 'treat') { close(); openTreatmentModal({ patientId: a.patientId, appointmentId: a.id }); }
  });
}

export function openRescheduleModal(apptId) {
  const a = S.appointments().find(x => x.id === apptId);
  if (!a) return;
  const body = `
    <form id="res-form" novalidate>
      <div class="field-row">
        <div class="field">
          <label for="rs-date">التاريخ الجديد</label>
          <input id="rs-date" name="date" type="date" value="${a.date}">
        </div>
        <div class="field">
          <label for="rs-time">الساعة</label>
          <input id="rs-time" name="time" type="time" value="${a.time}" step="900">
        </div>
      </div>
      <div class="field">
        <label for="rs-dur">المدة</label>
        <select id="rs-dur" name="duration">
          ${[15, 30, 45, 60].map(m => `<option value="${m}" ${a.duration === m ? 'selected' : ''}>${m === 60 ? 'ساعة' : m + ' دقيقة'}</option>`).join('')}
        </select>
      </div>
      <p class="muted small" style="margin:2px 0 0">الحالة ترجع «محجوز» بعد التأجيل.</p>
    </form>`;
  const foot = `<button class="btn btn--primary" type="submit" form="res-form">تأكيد التأجيل</button>
    <button class="btn btn--ghost" type="button" data-close>إلغاء</button>`;
  const { el, close } = U.modal({ title: 'تأجيل الموعد', body, foot });
  el.querySelector('#res-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const date = U.fieldValue(f, 'date'), time = U.fieldValue(f, 'time');
    if (!date || !time) { U.toast('التاريخ والساعة مطلوبين', 'err'); return; }
    S.rescheduleAppt(a.id, date, time, U.fieldValue(f, 'duration'));
    close();
    U.toast('تم تأجيل الموعد', 'ok');
    refresh();
  });
}

/* ============ تسجيل علاج ============ */

export function openTreatmentModal({ patientId = '', appointmentId = null, tooth = '' } = {}) {
  const p = S.patient(patientId);
  const procs = S.clinic().procedures;
  const body = `
    <form id="trt-form" novalidate>
      ${p ? `<div class="inline" style="margin-bottom:14px">
        <span class="avatar">${U.esc(U.initials(p.name))}</span>
        <div><div style="font-weight:600">${U.esc(p.name)}</div><div class="muted small">${U.esc(U.fmtPhone(p.phone))}</div></div>
      </div>` : `<div class="field"><label for="trt-patient">المريض</label>
        <select id="trt-patient" name="patientId">${U.patientOptions(S.patients(), patientId)}</select></div>`}
      <div class="field">
        <label for="trt-proc">الإجراء</label>
        <select id="trt-proc" name="procedureId">${U.procedureOptions(procs)}</select>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="trt-tooth">السن (إن وجد)</label>
          <select id="trt-tooth" name="tooth">${U.toothOptions(tooth)}</select>
        </div>
        <div class="field">
          <label for="trt-price">السعر (ج.م)</label>
          <input id="trt-price" name="price" type="number" inputmode="numeric" min="0" step="50" value="${procs[0].price}">
        </div>
      </div>
      <div class="field">
        <label for="trt-notes">ما تم عمله</label>
        <textarea id="trt-notes" name="notes" placeholder="تفاصيل قصيرة تظهر في تاريخ العلاج"></textarea>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="trt-date">التاريخ</label>
          <input id="trt-date" name="date" type="date" value="${S.today()}">
        </div>
        <div class="field">
          <label for="trt-follow">متابعة</label>
          <select id="trt-follow" name="follow">
            <option value="">بدون متابعة</option>
            <option value="7">بعد أسبوع</option>
            <option value="14" selected>بعد أسبوعين</option>
            <option value="30">بعد شهر</option>
            <option value="180">بعد 6 شهور</option>
          </select>
        </div>
      </div>
      <label class="inline" style="gap:8px;font-size:13.5px;margin-top:2px">
        <input type="checkbox" name="makeInvoice" checked style="width:18px;height:18px">
        إنشاء فاتورة بالبند تلقائياً
      </label>
    </form>`;

  const foot = `<button class="btn btn--primary" type="submit" form="trt-form">حفظ العلاج</button>
    <button class="btn btn--ghost" type="button" data-close>إلغاء</button>`;

  const { el, close } = U.modal({ title: 'تسجيل علاج', body, foot, wide: true });
  const form = el.querySelector('#trt-form');
  const procSel = form.elements.procedureId;
  procSel.addEventListener('change', () => {
    const pr = S.procedure(procSel.value);
    if (pr) form.elements.price.value = pr.price;
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const pid = p ? p.id : U.fieldValue(form, 'patientId');
    if (!pid) { U.toast('اختر المريض', 'err'); return; }
    const procId = U.fieldValue(form, 'procedureId');
    const proc = S.procedure(procId);
    const tooth = U.fieldValue(form, 'tooth') || null;
    const price = Number(U.fieldValue(form, 'price') || 0);
    const notes = U.fieldValue(form, 'notes');
    const date = U.fieldValue(form, 'date') || S.today();

    const t = S.addTreatment({ patientId: pid, procedureId: procId, tooth, price, notes, date, appointmentId });

    if (form.elements.makeInvoice.checked) {
      S.createInvoice({
        patientId: pid,
        date,
        appointmentId,
        items: [{ desc: `${proc ? proc.name : 'إجراء'}${tooth ? ' — سن ' + tooth : ''}`, qty: 1, price, tooth }],
        note: notes,
      });
    }

    const follow = U.fieldValue(form, 'follow');
    if (follow) {
      S.addRecall({
        patientId: pid,
        dueDate: S.addDays(date, Number(follow)),
        type: 'متابعة',
        note: `${proc ? proc.name : 'إجراء'}${tooth ? ' — سن ' + tooth : ''}`,
      });
    }

    if (appointmentId) S.setApptStatus(appointmentId, 'completed');

    close();
    U.toast('تم تسجيل العلاج' + (form.elements.makeInvoice.checked ? ' وإصدار الفاتورة' : ''), 'ok');
    refresh();
  });
}

/* ============ فاتورة جديدة ============ */

export function openInvoiceModal({ patientId = '' } = {}) {
  const procs = S.clinic().procedures;
  const body = `
    <form id="inv-form" novalidate>
      <div class="field">
        <label for="iv-patient">المريض</label>
        <select id="iv-patient" name="patientId">
          <option value="">— اختر مريض —</option>
          ${U.patientOptions(S.patients(), patientId)}
        </select>
      </div>
      <div class="field">
        <label for="iv-quick">إضافة بند من قائمة الأسعار</label>
        <select id="iv-quick">
          <option value="">— اختر إجراء لإضافته —</option>
          ${procs.map(p => `<option value="${p.id}">${U.esc(p.name)} — ${U.fmtNum(p.price)} ج.م</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label>بنود الفاتورة</label>
        <div id="iv-items" class="stack"></div>
        <button class="btn btn--sm mt-1" type="button" id="iv-add">+ بند مخصص</button>
      </div>
      <div class="field">
        <label for="iv-note">ملاحظة</label>
        <input id="iv-note" name="note" type="text" placeholder="اختياري">
      </div>
      <div class="totals">
        <div class="totals__row totals__row--sum"><span>الإجمالي</span><span class="money" id="iv-total">0 ج.م</span></div>
      </div>
    </form>`;

  const foot = `<button class="btn btn--primary" type="submit" form="inv-form">إصدار الفاتورة</button>
    <button class="btn btn--ghost" type="button" data-close>إلغاء</button>`;

  const { el, close } = U.modal({ title: 'فاتورة جديدة', body, foot, wide: true });
  const form = el.querySelector('#inv-form');
  const itemsBox = el.querySelector('#iv-items');

  const recalc = () => {
    let sum = 0;
    itemsBox.querySelectorAll('.inv-item').forEach(row => {
      const qty = Number(row.querySelector('[name=qty]').value || 1);
      const price = Number(row.querySelector('[name=price]').value || 0);
      sum += qty * price;
    });
    el.querySelector('#iv-total').textContent = U.fmtMoney(sum);
  };

  const addRow = (desc = '', price = 0, qty = 1) => {
    const row = document.createElement('div');
    row.className = 'inv-item inline';
    row.style.cssText = 'gap:6px;align-items:flex-start';
    row.innerHTML = `
      <input name="desc" type="text" value="${U.esc(desc)}" placeholder="وصف البند" style="flex:1 1 140px;min-width:0;height:38px;border:1px solid var(--line);border-radius:9px;padding:0 10px">
      <input name="qty" type="number" min="1" value="${qty}" inputmode="numeric" style="width:62px;height:38px;border:1px solid var(--line);border-radius:9px;padding:0 8px">
      <input name="price" type="number" min="0" step="10" value="${price}" inputmode="numeric" style="width:92px;height:38px;border:1px solid var(--line);border-radius:9px;padding:0 8px">
      <button class="icon-btn" type="button" data-del aria-label="حذف البند" style="height:38px;width:38px">${U.ICONS.x}</button>`;
    itemsBox.appendChild(row);
    row.addEventListener('input', recalc);
    row.querySelector('[data-del]').addEventListener('click', () => { row.remove(); recalc(); });
    recalc();
  };

  addRow();
  el.querySelector('#iv-quick').addEventListener('change', e => {
    const pr = S.procedure(e.target.value);
    if (!pr) return;
    const empty = itemsBox.querySelector('.inv-item');
    if (empty && !empty.querySelector('[name=desc]').value) {
      empty.querySelector('[name=desc]').value = pr.name;
      empty.querySelector('[name=price]').value = pr.price;
      recalc();
    } else {
      addRow(pr.name, pr.price);
    }
    e.target.value = '';
  });
  el.querySelector('#iv-add').addEventListener('click', () => addRow());

  form.addEventListener('submit', e => {
    e.preventDefault();
    const pid = U.fieldValue(form, 'patientId');
    if (!pid) { U.toast('اختر المريض', 'err'); return; }
    const items = [...itemsBox.querySelectorAll('.inv-item')].map(row => ({
      desc: row.querySelector('[name=desc]').value.trim() || 'بند',
      qty: Number(row.querySelector('[name=qty]').value || 1),
      price: Number(row.querySelector('[name=price]').value || 0),
    })).filter(it => it.price > 0);
    if (!items.length) { U.toast('أضف بند واحد على الأقل بسعر', 'err'); return; }
    const inv = S.createInvoice({ patientId: pid, items, note: U.fieldValue(form, 'note') });
    close();
    U.toast('تم إصدار الفاتورة ' + inv.number, 'ok');
    location.hash = '#/invoices/' + inv.id;
    refresh();
  });
}

/* ============ دفعة ============ */

export function openPaymentModal({ invoiceId } = {}) {
  const inv = S.invoice(invoiceId);
  if (!inv) return;
  const t = S.invoiceTotals(inv);
  const p = S.patient(inv.patientId);
  const body = `
    <form id="pay-form" novalidate>
      <div class="spread" style="margin-bottom:14px">
        <div>
          <div style="font-weight:600">${U.esc(p ? p.name : '')}</div>
          <div class="muted small">فاتورة ${U.esc(inv.number)}</div>
        </div>
        <div style="text-align:end">
          <div class="muted small">المتبقي</div>
          <div class="money" style="font-size:18px;font-weight:600;color:var(--danger)">${U.fmtMoney(t.due)}</div>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="py-amount">المبلغ المدفوع (ج.م)</label>
          <input id="py-amount" name="amount" type="number" min="1" step="1" inputmode="numeric" value="${t.due}">
        </div>
        <div class="field">
          <label for="py-method">طريقة الدفع</label>
          <select id="py-method" name="method">
            <option>كاش</option><option>فودافون كاش</option><option>انستاباي</option>
            <option>فيزا / ماستر</option><option>تحويل بنكي</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label for="py-date">التاريخ</label>
        <input id="py-date" name="date" type="date" value="${S.today()}">
      </div>
      <div class="field">
        <label for="py-note">ملاحظة</label>
        <input id="py-note" name="note" type="text" placeholder="اختياري">
      </div>
    </form>`;
  const foot = `<button class="btn btn--primary" type="submit" form="pay-form">تسجيل الدفعة</button>
    <button class="btn btn--ghost" type="button" data-close>إلغاء</button>`;
  const { el, close } = U.modal({ title: 'تسجيل دفعة', body, foot });
  el.querySelector('#pay-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const amount = Number(U.fieldValue(f, 'amount'));
    if (!amount || amount <= 0) { U.toast('اكتب مبلغ صحيح', 'err'); return; }
    S.addPayment(inv.id, {
      amount,
      method: U.fieldValue(f, 'method'),
      date: U.fieldValue(f, 'date') || S.today(),
      note: U.fieldValue(f, 'note'),
    });
    close();
    U.toast('تم تسجيل ' + U.fmtMoney(amount), 'ok');
    refresh();
  });
}

/* ============ متابعة ============ */

export function openRecallModal({ patientId = '' } = {}) {
  const body = `
    <form id="rec-form" novalidate>
      <div class="field">
        <label for="rc-patient">المريض</label>
        <select id="rc-patient" name="patientId">
          <option value="">— اختر مريض —</option>
          ${U.patientOptions(S.patients(), patientId)}
        </select>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="rc-type">النوع</label>
          <select id="rc-type" name="type">
            <option>متابعة</option><option>تنظيف دوري</option><option>تركيب</option>
            <option>تقويم</option><option>تأكيد موعد</option>
          </select>
        </div>
        <div class="field">
          <label for="rc-date">تاريخ الاستحقاق</label>
          <input id="rc-date" name="dueDate" type="date" value="${S.addDays(S.today(), 7)}">
        </div>
      </div>
      <div class="field">
        <label for="rc-note">ملاحظة</label>
        <textarea id="rc-note" name="note" placeholder="سبب المتابعة"></textarea>
      </div>
    </form>`;
  const foot = `<button class="btn btn--primary" type="submit" form="rec-form">إضافة المتابعة</button>
    <button class="btn btn--ghost" type="button" data-close>إلغاء</button>`;
  const { el, close } = U.modal({ title: 'متابعة جديدة', body, foot });
  el.querySelector('#rec-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const pid = U.fieldValue(f, 'patientId');
    if (!pid) { U.toast('اختر المريض', 'err'); return; }
    S.addRecall({
      patientId: pid,
      type: U.fieldValue(f, 'type'),
      dueDate: U.fieldValue(f, 'dueDate'),
      note: U.fieldValue(f, 'note'),
    });
    close();
    U.toast('تمت إضافة المتابعة', 'ok');
    refresh();
  });
}
