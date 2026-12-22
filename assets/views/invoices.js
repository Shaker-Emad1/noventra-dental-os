// views/invoices.js — الفواتير والمدفوعات
import * as S from '../store.js';
import * as U from '../ui.js';
import { openInvoiceModal, openPaymentModal } from '../forms.js';

/* ---------- القائمة ---------- */

export function invoicesView() {
  const t = S.today();
  const all = S.invoices().slice().sort((a, b) => (b.date + b.number).localeCompare(a.date + a.number));
  const open = all.map(i => ({ inv: i, tot: S.invoiceTotals(i) }));
  const totalDue = open.reduce((s, x) => s + x.tot.due, 0);
  const todayCash = S.collectedOn(t);
  const openCount = open.filter(x => x.tot.due > 0).length;

  const rows = open.map(({ inv, tot }) => {
    const p = S.patient(inv.patientId);
    return `
      <a class="row" href="#/invoices/${inv.id}" data-status="${tot.status}" data-search="${U.esc(inv.number)} ${U.esc(p ? p.name : '')} ${U.esc(p ? p.phone : '')}">
        <span class="avatar" style="background:${tot.status === 'paid' ? 'var(--ok-soft)' : tot.status === 'partial' ? 'var(--warn-soft)' : 'var(--danger-soft)'};color:${tot.status === 'paid' ? 'var(--ok)' : tot.status === 'partial' ? 'var(--warn)' : 'var(--danger)'}">${U.esc(U.initials(p ? p.name : '؟'))}</span>
        <div class="row__main">
          <strong>${U.esc(p ? p.name : 'مريض محذوف')}</strong>
          <span>${U.esc(inv.number)} · ${U.fmtDateShort(inv.date)} · ${inv.items.length} بند</span>
        </div>
        <div class="row__end" style="gap:10px">
          <span class="money" style="font-weight:600">${U.fmtMoney(tot.total)}</span>
          ${U.invoicePill(tot.status)}
        </div>
      </a>`;
  }).join('');

  const html = `
    <div class="page-head">
      <div>
        <h1>الفواتير</h1>
        <div class="sub">إجمالي مستحق ${U.fmtMoney(totalDue)} على ${U.fmtNum(openCount)} فاتورة · محصّل النهاردة ${U.fmtMoney(todayCash)}</div>
      </div>
      <div class="head-actions">
        <button class="btn btn--primary" data-action="new-invoice" type="button">${U.ICONS.plus} فاتورة جديدة</button>
      </div>
    </div>
    <div class="toolbar">
      <div class="search">
        ${U.ICONS.search}
        <input id="inv-search" type="search" placeholder="ابحث برقم الفاتورة أو اسم المريض…" autocomplete="off" aria-label="بحث في الفواتير">
      </div>
      <div class="chip-row" id="inv-filter">
        <button class="chip is-active" data-f="all" type="button">الكل <small>${all.length}</small></button>
        <button class="chip" data-f="unpaid" type="button">غير مدفوعة</button>
        <button class="chip" data-f="partial" type="button">جزئي</button>
        <button class="chip" data-f="paid" type="button">مدفوعة</button>
      </div>
    </div>
    <div class="card">
      <div class="card__body" id="inv-list">${rows || `<div class="empty"><strong>مفيش فواتير</strong>أصدر أول فاتورة من هنا.</div>`}</div>
    </div>`;

  function mount(root) {
    root.addEventListener('click', e => {
      if (e.target.closest('[data-action="new-invoice"]')) openInvoiceModal({});
    });

    const input = root.querySelector('#inv-search');
    const list = root.querySelector('#inv-list');
    let filter = 'all';
    const apply = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      list.querySelectorAll('[data-status]').forEach(el => {
        const okF = filter === 'all' || el.dataset.status === filter;
        const okQ = !q || el.dataset.search.toLowerCase().includes(q);
        const show = okF && okQ;
        el.style.display = show ? '' : 'none';
        if (show) shown++;
      });
      let empty = list.querySelector('.empty--search');
      if (!shown && !empty) {
        empty = document.createElement('div');
        empty.className = 'empty empty--search';
        empty.innerHTML = '<strong>مفيش فواتير مطابقة</strong>غيّر الفلتر أو كلمة البحث.';
        list.appendChild(empty);
      } else if (shown && empty) empty.remove();
    };
    input.addEventListener('input', apply);
    root.querySelector('#inv-filter').addEventListener('click', e => {
      const chip = e.target.closest('[data-f]');
      if (!chip) return;
      filter = chip.dataset.f;
      root.querySelectorAll('#inv-filter .chip').forEach(c => c.classList.toggle('is-active', c === chip));
      apply();
    });
  }

  return { html, mount };
}

/* ---------- تفاصيل فاتورة ---------- */

export function invoiceView(id) {
  const inv = S.invoice(id);
  if (!inv) {
    return { html: `<div class="empty"><strong>الفاتورة غير موجودة</strong><a href="#/invoices">ارجع للفواتير</a></div>`, mount() {} };
  }
  const p = S.patient(inv.patientId);
  const tot = S.invoiceTotals(inv);
  const clinic = S.clinic();

  const items = inv.items.map(it => `
    <div class="invoice-line">
      <div class="desc">
        ${U.esc(it.desc)}
        ${it.tooth ? `<small>سن ${U.esc(it.tooth)}</small>` : (it.qty > 1 ? `<small>${it.qty} × ${U.fmtMoney(it.price)}</small>` : '')}
      </div>
      <div class="amt">${U.fmtMoney(it.price * it.qty)}</div>
    </div>`).join('');

  const payments = inv.payments.length ? inv.payments.map(pay => `
    <div class="row">
      <div class="row__main">
        <strong>${U.fmtMoney(pay.amount)}</strong>
        <span>${U.esc(pay.method)} · ${U.fmtDateShort(pay.date)}${pay.note ? ' · ' + U.esc(pay.note) : ''}</span>
      </div>
      <div class="row__end"><span class="pill pill--ok">تم الاستلام</span></div>
    </div>`).join('') : `<div class="empty">مفيش دفعات على الفاتورة دي.</div>`;

  const html = `
    <div class="inline no-print" style="margin-bottom:12px">
      <a class="btn btn--sm btn--ghost no-print" href="#/invoices">${U.ICONS.chevR} كل الفواتير</a>
    </div>

    <div class="card">
      <div class="card__head">
        <div>
          <h2>فاتورة ${U.esc(inv.number)}</h2>
          <div class="hint">${U.fmtDateLong(inv.date)}</div>
        </div>
        <div class="inline" style="gap:8px">
          ${U.invoicePill(tot.status)}
        </div>
      </div>
      <div class="card__body card__body--pad">
        <div class="spread" style="align-items:flex-start;flex-wrap:wrap;gap:12px">
          <div>
            <div class="muted small">الطبيب / العيادة</div>
            <div style="font-weight:600">${U.esc(clinic.name)}</div>
            <div class="muted small">${U.esc(clinic.address)}</div>
          </div>
          <div>
            <div class="muted small">المريض</div>
            <div style="font-weight:600">${p ? `<a href="#/patients/${p.id}">${U.esc(p.name)}</a>` : '—'}</div>
            <div class="muted small ltr">${p ? U.esc(U.fmtPhone(p.phone)) : ''}</div>
          </div>
        </div>

        <div class="mt-2">${items}</div>

        <div class="totals">
          <div class="totals__row"><span>الإجمالي</span><span class="money">${U.fmtMoney(tot.total)}</span></div>
          <div class="totals__row"><span>المدفوع</span><span class="money">${U.fmtMoney(tot.paid)}</span></div>
          <div class="totals__row totals__row--sum"><span>المتبقي</span><span class="money ${tot.due > 0 ? 'money--due' : ''}">${U.fmtMoney(tot.due)}</span></div>
        </div>

        ${inv.note ? `<div class="note-box mt-2">${U.esc(inv.note)}</div>` : ''}
      </div>
      <div class="card__foot no-print" style="display:flex;gap:8px;flex-wrap:wrap">
        ${tot.due > 0 ? `<button class="btn btn--primary btn--sm" data-action="pay" type="button">${U.ICONS.cash} تسجيل دفعة</button>` : ''}
        <button class="btn btn--sm" data-action="print" type="button">${U.ICONS.print} طباعة</button>
        ${tot.due > 0 && p ? `<a class="btn btn--sm" target="_blank" rel="noopener" href="${U.waLink(p.phone, `أهلاً ${p.name}، تذكير بفاتورة ${inv.number} بمبلغ ${U.fmtMoney(tot.total)}، المتبقي ${U.fmtMoney(tot.due)}. شكراً — ${clinic.name}`)}">${U.ICONS.whatsapp} تذكير واتساب</a>` : ''}
      </div>
    </div>

    <div class="card mt-2">
      <div class="card__head"><h2>الدفعات</h2><span class="hint">${inv.payments.length}</span></div>
      <div class="card__body">${payments}</div>
    </div>`;

  function mount(root) {
    root.addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'pay') openPaymentModal({ invoiceId: inv.id });
      if (btn.dataset.action === 'print') window.print();
    });
  }

  return { html, mount };
}
