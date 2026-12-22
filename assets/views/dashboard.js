// views/dashboard.js — لوحة اليوم
import * as S from '../store.js';
import * as U from '../ui.js';
import { openBookModal, openPatientModal, openApptModal, openTreatmentModal, openInvoiceModal } from '../forms.js';

function delta(cur, prev) {
  if (!prev && !cur) return `<span class="delta delta--flat">—</span>`;
  if (!prev) return `<span class="delta">جديد</span>`;
  const pct = Math.round(((cur - prev) / prev) * 100);
  if (Math.abs(pct) < 1) return `<span class="delta delta--flat">ثابت</span>`;
  return `<span class="delta ${pct < 0 ? 'delta--down' : ''}">${pct > 0 ? '↑' : '↓'} ${Math.abs(pct)}%</span>`;
}

function quickAction(a) {
  const map = {
    booked: ['confirm', 'تأكيد', ''],
    confirmed: ['arrived', 'وصول', 'btn--primary'],
    arrived: ['in_progress', 'بدء', 'btn--primary'],
    in_progress: ['completed', 'تم', 'btn--primary'],
    completed: ['treat', 'فاتورة', ''],
  };
  const m = map[a.status];
  if (!m) return '';
  return `<button class="btn btn--xs ${m[2]}" data-quick="${m[0]}" data-id="${a.id}" type="button">${m[1]}</button>`;
}

/* مخطط الإيرادات */
function revenueSvg(points, labelEvery = 2) {
  const w = 640, h = 150, pad = 26, bottom = 24;
  const max = Math.max(1, ...points.map(p => p.total));
  const step = (w - pad * 2) / Math.max(1, points.length - 1);
  const x = i => pad + i * step;
  const y = v => h - bottom - (v / max) * (h - bottom - 12);

  const bars = points.map((p, i) => {
    const bw = Math.min(26, step * 0.55);
    const height = Math.max(2, (p.total / max) * (h - bottom - 12));
    return `<rect x="${(x(i) - bw / 2).toFixed(1)}" y="${(h - bottom - height).toFixed(1)}" width="${bw.toFixed(1)}" height="${height.toFixed(1)}"
      rx="3" fill="${p.total ? 'url(#g1)' : '#eef2f8'}"></rect>`;
  }).join('');

  const labels = points.map((p, i) => {
    if (i % labelEvery !== 0 && i !== points.length - 1) return '';
    const txt = p.label != null ? String(p.label) : String(U.dayNum(p.date));
    return `<text x="${x(i).toFixed(1)}" y="${h - 6}" text-anchor="middle" font-size="9.5" fill="#9aa6b8" font-family="IBM Plex Sans Arabic, sans-serif">${txt}</text>`;
  }).join('');

  const grid = [0.25, 0.5, 0.75, 1].map(f =>
    `<line x1="${pad}" x2="${w - pad}" y1="${(h - bottom - f * (h - bottom - 12)).toFixed(1)}" y2="${(h - bottom - f * (h - bottom - 12)).toFixed(1)}" stroke="#eef2f8" stroke-width="1"/>`).join('');

  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="مخطط الإيرادات">
    <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#21c5e8"/><stop offset="100%" stop-color="#8fe4f4"/>
    </linearGradient></defs>
    ${grid}${bars}${labels}
  </svg>`;
}

let range = '14';

export function dashboardView() {
  const t = S.today();
  const yesterday = S.addDays(t, -1);
  const list = S.apptsOn(t);
  const stats = S.todayStats();
  const waiting = list.filter(a => a.status === 'arrived').length;
  const collected = S.collectedOn(t);
  const collectedPrev = S.collectedOn(yesterday);
  const out = S.outstandingInvoices();
  const outTotal = out.reduce((s, x) => s + x.t.due, 0);
  const newP = S.newPatientsThisMonth();
  const apptsYesterday = S.apptsOn(yesterday).filter(a => a.status !== 'cancelled').length;
  const recalls = S.dueRecalls(7);
  const lowStock = S.lowStock().length;

  let series;
  if (range === '30') series = S.revenueSeries(30);
  else if (range === '12m') series = S.revenueByMonth(12).map(m => ({ date: m.key, label: m.label, total: m.total }));
  else series = S.revenueSeries(14);
  const seriesTotal = series.reduce((s, p) => s + p.total, 0);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'صباح الخير' : hour < 17 ? 'مساء الخير' : 'مساء الخير';

  const todayRows = list.length ? list.map(a => {
    const p = S.patient(a.patientId);
    const doc = S.dentist(a.dentistId);
    return `
      <div class="row row--link" data-open="${a.id}" role="button" tabindex="0">
        <div class="row__time">${U.fmtTime(a.time)}<small>${a.duration} د</small></div>
        <span class="avatar">${U.esc(U.initials(p ? p.name : '؟'))}</span>
        <div class="row__main">
          <strong>${U.esc(p ? p.name : 'مريض محذوف')}</strong>
          <span>${U.esc(a.reason || 'زيارة')} · ${U.esc(doc.name)} · كرسي ${a.chair}</span>
        </div>
        <div class="row__end">${U.apptPill(a.status)}${quickAction(a)}</div>
      </div>`;
  }).join('') : `<div class="empty"><strong>مفيش مواعيد النهاردة</strong>أول ما تحجز موعد هيظهر هنا.</div>`;

  const recallRows = recalls.length ? recalls.slice(0, 4).map(r => {
    const p = S.patient(r.patientId);
    if (!p) return '';
    const late = r.dueDate < t;
    return `
      <div class="row">
        <span class="avatar">${U.esc(U.initials(p.name))}</span>
        <div class="row__main">
          <strong>${U.esc(p.name)}</strong>
          <span>${U.esc(r.type)} · ${late ? '<b style="color:#c3454f">متأخرة</b>' : U.esc(U.relativeDay(r.dueDate, t))}</span>
        </div>
        <div class="row__end">
          <a class="icon-btn" href="${U.waLink(p.phone, `أهلاً ${p.name}، معك ${S.clinic().name}. بنفكرك بمتابعة ${r.type}. تحب نحجزلك ميعاد؟`)}" target="_blank" rel="noopener" aria-label="واتساب">${U.ICONS.whatsapp}</a>
          <a class="icon-btn" href="${U.telLink(p.phone)}" aria-label="اتصال">${U.ICONS.phone}</a>
        </div>
      </div>`;
  }).join('') : `<div class="empty">مفيش متابعات مستحقة.</div>`;

  const outRows = out.length ? out.slice(0, 4).map(({ inv, t: tot }) => {
    const p = S.patient(inv.patientId);
    return `
      <a class="row row--link" href="#/invoices/${inv.id}">
        <span class="avatar" style="background:var(--danger-soft);color:#c3454f">${U.esc(U.initials(p ? p.name : '؟'))}</span>
        <div class="row__main">
          <strong>${U.esc(p ? p.name : '')}</strong>
          <span>${U.esc(inv.number)} · ${U.fmtDateShort(inv.date)}</span>
        </div>
        <div class="row__end"><span class="money money--due">${U.fmtMoney(tot.due)}</span></div>
      </a>`;
  }).join('') : `<div class="empty">مفيش مستحقات.</div>`;

  const procs = S.topProcedures(5);
  const maxProc = Math.max(1, ...procs.map(p => p.count));

  const html = `
    <div class="page-head">
      <div>
        <div class="eyebrow">${U.esc(S.clinic().branches ? S.clinic().branches[0] : '')}</div>
        <h1>${greet}، ${U.esc(S.clinic().doctor)}</h1>
        <div class="sub">${U.fmtDateLong(t)} — إليك ملخص أداء العيادة النهاردة.</div>
      </div>
      <div class="head-actions">
        <button class="btn btn--primary" data-action="new-appt" type="button">${U.ICONS.plus} موعد جديد</button>
        <button class="btn" data-action="new-patient" type="button">${U.ICONS.user} مريض جديد</button>
      </div>
    </div>

    <div class="grid grid--kpi">
      <div class="card kpi kpi--navy">
        <div class="kpi__label">${U.ICONS.cal} مواعيد النهاردة</div>
        <div class="kpi__value">${U.fmtNum(stats.total)}<small>موعد</small></div>
        <div class="kpi__meta">${delta(stats.total, apptsYesterday)} <span>مقارنة بأمبارح</span></div>
      </div>
      <div class="card kpi">
        <div class="kpi__label">${U.ICONS.cash} محصّل النهاردة</div>
        <div class="kpi__value">${U.fmtMoney(collected)}</div>
        <div class="kpi__meta">${delta(collected, collectedPrev)} <span>عن أمبارح</span></div>
      </div>
      <div class="card kpi">
        <div class="kpi__label">${U.ICONS.receipt} مستحقات معلّقة</div>
        <div class="kpi__value">${U.fmtMoney(outTotal)}</div>
        <div class="kpi__meta">على ${U.fmtNum(out.length)} فاتورة مفتوحة</div>
      </div>
      <div class="card kpi">
        <div class="kpi__label">${U.ICONS.users} مرضى جدد الشهر ده</div>
        <div class="kpi__value">${U.fmtNum(newP)}<small>مريض</small></div>
        <div class="kpi__meta">إجمالي الملفات ${U.fmtNum(S.patients().length)}</div>
      </div>
    </div>

    <div class="grid grid--main mt-2">
      <div class="card">
        <div class="card__head">
          <h2>جدول النهاردة</h2>
          <div class="inline" style="gap:8px">
            <span class="pill pill--info">${waiting} في الانتظار</span>
            <span class="pill pill--ok">${stats.done} تم</span>
            <a class="hint" href="#/appointments">التقويم ←</a>
          </div>
        </div>
        <div class="card__body">${todayRows}</div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card__head">
            <h2>الإيرادات</h2>
            <div class="tabs" id="rev-tabs">
              <button type="button" data-range="14" class="${range === '14' ? 'is-active' : ''}">أسبوعين</button>
              <button type="button" data-range="30" class="${range === '30' ? 'is-active' : ''}">شهر</button>
              <button type="button" data-range="12m" class="${range === '12m' ? 'is-active' : ''}">سنة</button>
            </div>
          </div>
          <div class="card__body card__body--pad">
            <div class="spread" style="margin-bottom:6px">
              <div>
                <div class="muted small">إجمالي المحصّل في الفترة</div>
                <div style="font-size:20px;font-weight:600;font-variant-numeric:tabular-nums">${U.fmtMoney(seriesTotal)}</div>
              </div>
              <span class="pill pill--cyan">${series.length} ${range === '12m' ? 'شهر' : 'يوم'}</span>
            </div>
            <div class="chart-box">${revenueSvg(series, range === '30' ? 5 : range === '12m' ? 1 : 2)}</div>
          </div>
        </div>

        <div class="card">
          <div class="card__head"><h2>أكثر الإجراءات</h2><span class="hint">من سجل العلاجات</span></div>
          <div class="card__body">
            ${procs.map(p => `
              <div style="padding:6px 0">
                <div class="spread" style="font-size:12.5px">
                  <span>${U.esc(p.name)}</span>
                  <span class="muted num">${p.count}</span>
                </div>
                <div class="bar"><i style="width:${Math.round((p.count / maxProc) * 100)}%"></i></div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid--2 mt-2">
      <div class="card">
        <div class="card__head"><h2>متابعات مستحقة</h2><a class="hint" href="#/reminders">الكل ←</a></div>
        <div class="card__body">${recallRows}</div>
      </div>
      <div class="card">
        <div class="card__head">
          <h2>أعلى المستحقات</h2>
          <div class="inline" style="gap:6px">
            ${lowStock ? `<span class="pill pill--warn">${lowStock} صنف مخزون منخفض</span>` : ''}
            <a class="hint" href="#/invoices">الفواتير ←</a>
          </div>
        </div>
        <div class="card__body">${outRows}</div>
      </div>
    </div>`;

  function mount(root) {
    root.addEventListener('click', e => {
      const tab = e.target.closest('[data-range]');
      if (tab) { range = tab.dataset.range; window.__asnanRefresh && window.__asnanRefresh(); return; }

      const act = e.target.closest('[data-action]');
      if (act) {
        if (act.dataset.action === 'new-appt') openBookModal({ date: S.today() });
        if (act.dataset.action === 'new-patient') openPatientModal({});
        return;
      }
      const quick = e.target.closest('[data-quick]');
      if (quick) {
        e.stopPropagation();
        const a = S.appointments().find(x => x.id === quick.dataset.id);
        if (!a) return;
        const map = { confirm: 'confirmed', arrived: 'arrived', in_progress: 'in_progress', completed: 'completed' };
        if (quick.dataset.quick === 'treat') { openTreatmentModal({ patientId: a.patientId, appointmentId: a.id }); return; }
        S.setApptStatus(a.id, map[quick.dataset.quick]);
        U.toast(U.APPT_STATUS[map[quick.dataset.quick]].label + ' — ' + (S.patient(a.patientId) || {}).name, 'ok');
        window.__asnanRefresh && window.__asnanRefresh();
        return;
      }
      const row = e.target.closest('[data-open]');
      if (row) openApptModal(row.dataset.open);
    });
  }

  return { html, mount };
}
