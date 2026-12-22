// views/appointments.js — تقويم المواعيد (يوم / أسبوع)
import * as S from '../store.js';
import * as U from '../ui.js';
import { openBookModal, openApptModal } from '../forms.js';

let mode = 'day';
let anchor = null;

export function appointmentsView() {
  const t = S.today();
  if (!anchor) anchor = t;

  const head = `
    <div class="page-head">
      <div>
        <h1>المواعيد</h1>
        <div class="sub">احجز، تأجّل، أو سجّل وصول المريض في ثواني.</div>
      </div>
      <div class="head-actions">
        <button class="btn btn--primary" data-action="new-appt" type="button">${U.ICONS.plus} موعد جديد</button>
      </div>
    </div>`;

  const bar = `
    <div class="daybar">
      <div class="tabs" id="mode-tabs">
        <button type="button" data-mode="day" class="${mode === 'day' ? 'is-active' : ''}">يوم</button>
        <button type="button" data-mode="week" class="${mode === 'week' ? 'is-active' : ''}">أسبوع</button>
      </div>
      <button class="icon-btn" data-nav="-1" type="button" aria-label="السابق">${U.ICONS.chevR}</button>
      <div class="daybar__date">${mode === 'day' ? U.fmtDate(anchor) : U.fmtDateShort(S.startOfWeek(anchor)) + ' — ' + U.fmtDateShort(S.addDays(S.startOfWeek(anchor), 6))}</div>
      <button class="icon-btn" data-nav="1" type="button" aria-label="التالي">${U.ICONS.chevL}</button>
      <button class="btn btn--sm" data-nav="0" type="button">النهاردة</button>
    </div>`;

  let body = '';

  if (mode === 'day') {
    const list = S.apptsOn(anchor);
    const rows = list.length ? list.map(a => {
      const p = S.patient(a.patientId);
      const doc = S.dentist(a.dentistId);
      const end = U.addMinutes(a.time, a.duration);
      let actions = '';
      const flow = { booked: ['confirmed', 'تأكيد'], confirmed: ['arrived', 'وصول'], arrived: ['in_progress', 'بدء'], in_progress: ['completed', 'تم'] };
      if (flow[a.status]) actions = `<button class="btn btn--xs btn--primary" data-set="${flow[a.status][0]}" data-id="${a.id}" type="button">${flow[a.status][1]}</button>`;
      else if (a.status === 'completed') actions = `<button class="btn btn--xs" data-act="treat" data-id="${a.id}" type="button">فاتورة</button>`;
      return `
        <div class="row" data-open="${a.id}" role="button" tabindex="0">
          <div class="row__time">${U.fmtTime(a.time)}<small>${U.fmtTime(end)}</small></div>
          <span class="avatar">${U.esc(U.initials(p ? p.name : '؟'))}</span>
          <div class="row__main">
            <strong>${U.esc(p ? p.name : 'مريض محذوف')}</strong>
            <span>${U.esc(a.reason || 'زيارة')} · ${U.esc(doc.name)} · كرسي ${a.chair}</span>
          </div>
          <div class="row__end">${U.apptPill(a.status)}${actions}</div>
        </div>`;
    }).join('') : `<div class="empty"><strong>اليوم فاضي</strong>اضغط «موعد جديد» لحجز أول موعد في ${U.fmtDate(anchor)}.</div>`;

    const free = countFreeSlots(anchor);
    body = `
      <div class="card">
        <div class="card__head">
          <h2>${U.fmtDateLong(anchor)}${anchor === t ? ' <span class="pill pill--accent" style="margin-inline-start:6px">النهاردة</span>' : ''}</h2>
          <span class="hint">${list.length} موعد · ${free} فاضي</span>
        </div>
        <div class="card__body">${rows}</div>
      </div>`;
  } else {
    const start = S.startOfWeek(anchor);
    const days = Array.from({ length: 7 }, (_, i) => S.addDays(start, i));
    const cols = days.map(day => {
      const list = S.apptsOn(day).filter(a => a.status !== 'cancelled');
      const slots = list.length ? list.map(a => {
        const p = S.patient(a.patientId);
        const cls = a.status === 'completed' ? 'is-done' : (a.status === 'arrived' || a.status === 'in_progress') ? 'is-arrived' : a.status === 'cancelled' ? 'is-cancelled' : '';
        return `<button class="week__slot ${cls}" data-open="${a.id}" type="button"><b>${U.fmtTime(a.time)}</b>${U.esc(p ? p.name.split(' ')[0] + ' ' + (p.name.split(' ')[1] || '') : '')}</button>`;
      }).join('') : `<div class="week__empty">—</div>`;
      return `
        <div class="week__day ${day === t ? 'is-today' : ''}">
          <div class="week__head">
            <strong>${U.weekdayShort(day)}</strong>
            <span>${U.dayNum(day)} ${U.monthName(day).slice(0, 4)}</span>
          </div>
          ${slots}
          <button class="btn btn--xs" data-add="${day}" type="button" style="width:100%;margin-top:4px;color:var(--muted)">+ موعد</button>
        </div>`;
    }).join('');
    body = `<div class="week">${cols}</div>`;
  }

  const html = head + bar + body;

  function mount(root) {
    root.addEventListener('click', e => {
      const nav = e.target.closest('[data-nav]');
      if (nav) {
        const step = Number(nav.dataset.nav);
        if (step === 0) anchor = S.today();
        else anchor = S.addDays(anchor, mode === 'day' ? step : step * 7);
        window.__asnanRefresh && window.__asnanRefresh();
        return;
      }
      const tab = e.target.closest('[data-mode]');
      if (tab) { mode = tab.dataset.mode; window.__asnanRefresh && window.__asnanRefresh(); return; }

      if (e.target.closest('[data-action="new-appt"]')) { openBookModal({ date: anchor }); return; }

      const add = e.target.closest('[data-add]');
      if (add) { openBookModal({ date: add.dataset.add }); return; }

      const setBtn = e.target.closest('[data-set]');
      if (setBtn) {
        e.stopPropagation();
        S.setApptStatus(setBtn.dataset.id, setBtn.dataset.set);
        U.toast(U.APPT_STATUS[setBtn.dataset.set].label, 'ok');
        window.__asnanRefresh && window.__asnanRefresh();
        return;
      }
      const act = e.target.closest('[data-act]');
      if (act) {
        e.stopPropagation();
        if (act.dataset.act === 'treat') { openApptModal(act.dataset.id); return; }
        return;
      }

      const open = e.target.closest('[data-open]');
      if (open) openApptModal(open.dataset.open);
    });
  }

  return { html, mount };
}

function countFreeSlots(dateISO) {
  // من 10 ص لـ 9 م، شرائح نص ساعة، على عدد الكراسي
  const chairs = S.clinic().chairs || 2;
  let total = 0;
  for (let m = 10 * 60; m < 21 * 60; m += 30) total += chairs;
  const booked = S.apptsOn(dateISO).filter(a => a.status !== 'cancelled' && a.status !== 'noshow')
    .reduce((n, a) => n + Math.ceil(a.duration / 30), 0);
  return Math.max(0, total - booked);
}
