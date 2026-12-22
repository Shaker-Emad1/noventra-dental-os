// views/patients.js — قائمة المرضى وملف المريض
import * as S from '../store.js';
import * as U from '../ui.js';
import { openPatientModal, openBookModal, openTreatmentModal, openInvoiceModal, openApptModal } from '../forms.js';

/* ---------- القائمة ---------- */

export function patientsView() {
  const t = S.today();
  const all = S.patients().slice().sort((a, b) => a.name.localeCompare(b.name, 'ar'));

  const rows = all.map(p => {
    const bal = S.patientBalance(p.id);
    const next = S.nextApptFor(p.id);
    return `
      <a class="row" href="#/patients/${p.id}" data-search="${U.esc(p.name)} ${U.esc(p.phone)}">
        <span class="avatar">${U.esc(U.initials(p.name))}</span>
        <div class="row__main">
          <strong>${U.esc(p.name)}</strong>
          <span class="ltr" style="display:inline-block">${U.esc(U.fmtPhone(p.phone))}</span>
          <span style="display:inline"> · ${p.age ? p.age + ' سنة' : 'سن غير مسجل'}${next ? ' · ' + U.esc(U.relativeDay(next.date, t)) + ' ' + U.fmtTime(next.time) : ''}</span>
        </div>
        <div class="row__end">
          ${bal > 0 ? `<span class="money money--due">${U.fmtMoney(bal)}</span>` : `<span class="pill pill--ok">مسدد</span>`}
        </div>
      </a>`;
  }).join('');

  const html = `
    <div class="page-head">
      <div>
        <h1>المرضى</h1>
        <div class="sub"><span id="pat-count">${U.fmtNum(all.length)}</span> ملف مريض</div>
      </div>
      <div class="head-actions">
        <button class="btn btn--primary" data-action="new-patient" type="button">${U.ICONS.plus} مريض جديد</button>
      </div>
    </div>
    <div class="toolbar">
      <div class="search">
        ${U.ICONS.search}
        <input id="pat-search" type="search" placeholder="ابحث بالاسم أو الموبايل…" autocomplete="off" aria-label="بحث في المرضى">
      </div>
    </div>
    <div class="card">
      <div class="card__body" id="pat-list">
        ${rows || `<div class="empty"><strong>مفيش مرضى</strong>ابدأ بإضافة أول مريض.</div>`}
      </div>
    </div>`;

  function mount(root) {
    root.addEventListener('click', e => {
      if (e.target.closest('[data-action="new-patient"]')) openPatientModal({});
    });
    const input = root.querySelector('#pat-search');
    const list = root.querySelector('#pat-list');
    const count = root.querySelector('#pat-count');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      list.querySelectorAll('[data-search]').forEach(el => {
        const hit = !q || el.dataset.search.toLowerCase().includes(q);
        el.style.display = hit ? '' : 'none';
        if (hit) shown++;
      });
      count.textContent = U.fmtNum(shown);
      let empty = list.querySelector('.empty--search');
      if (!shown && !empty) {
        empty = document.createElement('div');
        empty.className = 'empty empty--search';
        empty.innerHTML = '<strong>مفيش نتائج</strong>جرّب اسم تاني أو رقم موبايل.';
        list.appendChild(empty);
      } else if (shown && empty) {
        empty.remove();
      }
    });
  }

  return { html, mount };
}

/* ---------- ملف المريض ---------- */

export function patientView(id) {
  const p = S.patient(id);
  if (!p) {
    return { html: `<div class="empty"><strong>المريض غير موجود</strong><a href="#/patients">ارجع لقائمة المرضى</a></div>`, mount() {} };
  }
  const t = S.today();
  const trts = S.treatmentsForPatient(p.id);
  const invs = S.invoicesForPatient(p.id);
  const appts = S.apptsForPatient(p.id);
  const balance = S.patientBalance(p.id);
  const paid = S.patientSpent(p.id);
  const upcoming = appts.filter(a => a.date >= t && (a.status === 'booked' || a.status === 'arrived'))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const past = appts.filter(a => !upcoming.includes(a));

  const trtRows = trts.length ? trts.map(tr => `
    <div class="row">
      <div class="row__time">${U.fmtDateShort(tr.date)}<small>${U.parseISO(tr.date).getFullYear()}</small></div>
      <div class="row__main">
        <strong>${U.esc(tr.procedureName)}${tr.tooth ? ` <span class="pill pill--muted" style="margin-inline-start:4px">سن ${U.esc(tr.tooth)}</span>` : ''}</strong>
        <span>${tr.notes ? U.esc(tr.notes) : 'بدون ملاحظات'}</span>
      </div>
      <div class="row__end"><span class="money">${U.fmtMoney(tr.price)}</span></div>
    </div>`).join('') : `<div class="empty">مفيش علاجات مسجّلة بعد.</div>`;

  const invRows = invs.length ? invs.map(inv => {
    const tot = S.invoiceTotals(inv);
    return `
      <a class="row" href="#/invoices/${inv.id}">
        <div class="row__main">
          <strong>${U.esc(inv.number)}</strong>
          <span>${U.fmtDateShort(inv.date)} · ${inv.items.length} بند</span>
        </div>
        <div class="row__end">
          <span class="money">${U.fmtMoney(tot.total)}</span>
          ${U.invoicePill(tot.status)}
        </div>
      </a>`;
  }).join('') : `<div class="empty">مفيش فواتير.</div>`;

  const apptRow = a => `
    <div class="row" data-open="${a.id}" role="button" tabindex="0">
      <div class="row__time">${U.fmtTime(a.time)}<small>${U.relativeDay(a.date, t)}</small></div>
      <div class="row__main">
        <strong>${U.esc(a.reason || 'زيارة')}</strong>
        <span>${U.fmtDate(a.date)} · ${U.esc(S.dentist(a.dentistId).name)}</span>
      </div>
      <div class="row__end">${U.apptPill(a.status)}</div>
    </div>`;

  const html = `
    <div class="inline" style="margin-bottom:12px">
      <a class="btn btn--sm btn--ghost" href="#/patients">${U.ICONS.chevR} كل المرضى</a>
    </div>

    <div class="card">
      <div class="patient-head">
        <span class="avatar avatar--lg">${U.esc(U.initials(p.name))}</span>
        <div class="patient-head__id">
          <h1>${U.esc(p.name)}</h1>
          <div class="meta">
            <span class="ltr">${U.esc(U.fmtPhone(p.phone))}</span>
            <span>${p.age ? p.age + ' سنة' : 'سن غير مسجل'}</span>
            <span>${U.esc(p.gender)}</span>
            <span>أول زيارة ${U.fmtDateShort(p.firstVisit || p.createdAt)}</span>
          </div>
        </div>
        <div class="patient-head__stats">
          <div><span>مستحق</span><strong style="color:${balance > 0 ? 'var(--danger)' : 'var(--ok)'}">${U.fmtMoney(balance)}</strong></div>
          <div><span>إجمالي مدفوع</span><strong>${U.fmtMoney(paid)}</strong></div>
          <div><span>زيارات</span><strong>${U.fmtNum(trts.length)}</strong></div>
        </div>
      </div>
      <div class="card__foot no-print" style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn--primary btn--sm" data-action="book" type="button">${U.ICONS.cal} حجز موعد</button>
        <a class="btn btn--sm" href="#/chart/${p.id}">${U.ICONS.tooth} شجرة الأسنان</a>
        <button class="btn btn--sm" data-action="treat" type="button">${U.ICONS.plus} تسجيل علاج</button>
        <button class="btn btn--sm" data-action="invoice" type="button">${U.ICONS.receipt} فاتورة جديدة</button>
        <a class="btn btn--sm" href="${U.waLink(p.phone, `أهلاً ${p.name}، معك ${S.clinic().name}.`)}" target="_blank" rel="noopener">${U.ICONS.whatsapp} واتساب</a>
        <a class="btn btn--sm" href="${U.telLink(p.phone)}">${U.ICONS.phone} اتصال</a>
        <span class="spacer" style="flex:1"></span>
        <button class="btn btn--sm btn--ghost" data-action="edit" type="button">${U.ICONS.edit} تعديل</button>
      </div>
    </div>

    <div class="grid grid--2 mt-2">
      <div class="card">
        <div class="card__head"><h2>بيانات وملاحظات</h2></div>
        <div class="card__body card__body--pad">
          <dl class="dl">
            <div><dt>الموبايل</dt><dd class="ltr" style="text-align:start">${U.esc(U.fmtPhone(p.phone))}</dd></div>
            <div><dt>السن</dt><dd>${p.age ? p.age + ' سنة' : '—'}</dd></div>
            <div><dt>النوع</dt><dd>${U.esc(p.gender)}</dd></div>
            <div><dt>مصدر التسجيل</dt><dd>${U.esc(p.source || 'استقبال')}</dd></div>
          </dl>
          <div class="mt-2">
            <div class="muted small" style="margin-bottom:6px">ملاحظات طبية</div>
            <div class="note-box">${p.notes ? U.esc(p.notes) : 'مفيش ملاحظات مسجلة.'}</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card__head"><h2>المواعيد الجاية</h2><span class="hint">${upcoming.length}</span></div>
        <div class="card__body">
          ${upcoming.length ? upcoming.slice(0, 4).map(apptRow).join('') : `<div class="empty">مفيش مواعيد قادمة.</div>`}
        </div>
      </div>
    </div>

    <div class="card mt-2">
      <div class="card__head">
        <h2>شجرة الأسنان</h2>
        <a class="hint" href="#/chart/${p.id}">فتح الشجرة ←</a>
      </div>
      <div class="card__body card__body--pad">
        <div class="chart-summary">
          ${Object.keys(S.chartSummary(p.id)).length
            ? S.TOOTH_CONDITIONS.filter(c => S.chartSummary(p.id)[c.key]).map(c => `<span class="pill pill--navy">${c.label} <b class="num">${S.chartSummary(p.id)[c.key]}</b></span>`).join('')
            : '<span class="pill pill--ok">كل الأسنان سليمة</span>'}
        </div>
        <div class="muted small mt-1">${Object.keys(S.patientChart(p.id)).length ? Object.keys(S.patientChart(p.id)).length + ' سن مسجّل على الشجرة' : 'لسه مفيش حالات مسجّلة'} — افتح الشجرة لتسجيل تسوس، حشو، تاج، أو علاج عصب على أي سن.</div>
      </div>
    </div>

    <div class="card mt-2">
      <div class="card__head">
        <h2>تاريخ العلاج</h2>
        <button class="btn btn--sm no-print" data-action="treat" type="button">+ علاج</button>
      </div>
      <div class="card__body">${trtRows}</div>
    </div>

    <div class="card mt-2">
      <div class="card__head">
        <h2>الفواتير</h2>
        <button class="btn btn--sm no-print" data-action="invoice" type="button">+ فاتورة</button>
      </div>
      <div class="card__body">${invRows}</div>
    </div>

    <div class="card mt-2">
      <div class="card__head"><h2>المواعيد السابقة</h2><span class="hint">${past.length}</span></div>
      <div class="card__body">
        ${past.length ? past.slice(0, 6).map(apptRow).join('') : `<div class="empty">مفيش زيارات سابقة.</div>`}
      </div>
    </div>`;

  function mount(root) {
    root.addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (btn) {
        const a = btn.dataset.action;
        if (a === 'book') openBookModal({ patientId: p.id });
        if (a === 'treat') openTreatmentModal({ patientId: p.id });
        if (a === 'invoice') openInvoiceModal({ patientId: p.id });
        if (a === 'edit') openPatientModal({ patientId: p.id });
        return;
      }
      const open = e.target.closest('[data-open]');
      if (open) openApptModal(open.dataset.open);
    });
  }

  return { html, mount };
}
