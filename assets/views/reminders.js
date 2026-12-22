// views/reminders.js — المتابعات والاستدعاءات
import * as S from '../store.js';
import * as U from '../ui.js';
import { openRecallModal, openBookModal } from '../forms.js';

export function remindersView() {
  const t = S.today();
  const open = S.openRecalls().sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const overdue = open.filter(r => r.dueDate < t);
  const todayList = open.filter(r => r.dueDate === t);
  const week = open.filter(r => r.dueDate > t && r.dueDate <= S.addDays(t, 7));
  const later = open.filter(r => r.dueDate > S.addDays(t, 7));

  const row = r => {
    const p = S.patient(r.patientId);
    if (!p) return '';
    const msg = `أهلاً ${p.name}، معك ${S.clinic().name}. بنفكرك بـ${r.type}${r.note ? ' — ' + r.note : ''}. تحب نحجزلك ميعاد؟`;
    return `
      <div class="row">
        <span class="avatar">${U.esc(U.initials(p.name))}</span>
        <div class="row__main">
          <strong>${U.esc(p.name)} <span class="pill pill--muted" style="margin-inline-start:4px">${U.esc(r.type)}</span></strong>
          <span>${r.note ? U.esc(r.note) : 'بدون ملاحظات'} · <span class="num">${U.relativeDay(r.dueDate, t)}</span></span>
        </div>
        <div class="row__end">
          <a class="icon-btn" href="${U.waLink(p.phone, msg)}" target="_blank" rel="noopener" aria-label="واتساب">${U.ICONS.whatsapp}</a>
          <a class="icon-btn" href="${U.telLink(p.phone)}" aria-label="اتصال">${U.ICONS.phone}</a>
          <button class="btn btn--xs" data-done="${r.id}" type="button">تم</button>
          <button class="btn btn--xs" data-book="${p.id}" type="button">حجز</button>
        </div>
      </div>`;
  };

  const group = (title, list, tone = '') => list.length ? `
    <div class="card mt-2">
      <div class="card__head">
        <h2>${title}</h2>
        <span class="pill ${tone}">${U.fmtNum(list.length)}</span>
      </div>
      <div class="card__body">${list.map(row).join('')}</div>
    </div>` : '';

  const done = S.recalls().filter(r => r.status === 'done').sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || '')).slice(0, 5);

  const html = `
    <div class="page-head">
      <div>
        <h1>المتابعات</h1>
        <div class="sub">${U.fmtNum(open.length)} متابعة مفتوحة · ${U.fmtNum(overdue.length)} متأخرة</div>
      </div>
      <div class="head-actions">
        <button class="btn btn--primary" data-action="new-recall" type="button">${U.ICONS.plus} متابعة جديدة</button>
      </div>
    </div>

    ${overdue.length ? `<div class="card" style="border-color:#f0d7d5;background:var(--danger-soft)">
      <div class="card__body card__body--pad inline" style="gap:8px;color:var(--danger);font-size:13.5px">
        ${U.ICONS.alert} فيه ${U.fmtNum(overdue.length)} متابعة عدّت ميعادها — الأفضل الاتصال بيهم النهاردة.
      </div>
    </div>` : ''}

    ${group('متأخرة', overdue, 'pill--danger')}
    ${group('النهاردة', todayList, 'pill--accent')}
    ${group('خلال الأسبوع', week, 'pill--warn')}
    ${group('بعد كده', later, 'pill--muted')}

    ${!open.length ? `<div class="card mt-2"><div class="empty"><strong>مفيش متابعات مفتوحة</strong>أي علاج بتسجله بيضيف متابعة تلقائي لو اخترت.</div></div>` : ''}

    ${done.length ? `<div class="card mt-2">
      <div class="card__head"><h2>اتعملت مؤخراً</h2><span class="hint">آخر ${done.length}</span></div>
      <div class="card__body">
        ${done.map(r => {
          const p = S.patient(r.patientId);
          return `<div class="row">
            <div class="row__main"><strong>${U.esc(p ? p.name : '—')}</strong><span>${U.esc(r.type)} · ${U.esc(r.note || '')}</span></div>
            <div class="row__end"><span class="pill pill--ok">تم ${r.doneAt ? U.fmtDateShort(r.doneAt) : ''}</span></div>
          </div>`;
        }).join('')}
      </div>
    </div>` : ''}`;

  function mount(root) {
    root.addEventListener('click', e => {
      if (e.target.closest('[data-action="new-recall"]')) { openRecallModal({}); return; }
      const doneBtn = e.target.closest('[data-done]');
      if (doneBtn) {
        S.closeRecall(doneBtn.dataset.done);
        U.toast('تم إغلاق المتابعة', 'ok');
        window.__asnanRefresh && window.__asnanRefresh();
        return;
      }
      const bookBtn = e.target.closest('[data-book]');
      if (bookBtn) openBookModal({ patientId: bookBtn.dataset.book });
    });
  }

  return { html, mount };
}
