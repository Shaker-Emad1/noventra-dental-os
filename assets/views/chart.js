// views/chart.js — صفحة شجرة الأسنان
import * as S from '../store.js';
import * as U from '../ui.js';
import { renderChart, legend, mountChart } from '../chart.js';
import { openTreatmentModal } from '../forms.js';

let primary = false;

export function chartView(patientId) {
  if (!patientId) return pickerView();

  const p = S.patient(patientId);
  if (!p) return { html: `<div class="empty"><strong>المريض غير موجود</strong><a href="#/chart">اختر مريضاً</a></div>`, mount() {} };

  const summary = S.chartSummary(patientId);
  const marked = Object.values(S.patientChart(patientId)).filter(t => t && t.condition && t.condition !== 'healthy');
  const lastUpdate = marked.map(t => t.updatedAt).filter(Boolean).sort().pop();

  const summaryPills = Object.keys(summary).length
    ? S.TOOTH_CONDITIONS.filter(c => summary[c.key]).map(c => `<span class="pill ${c.key === 'healthy' ? 'pill--ok' : 'pill--navy'}">${c.label} <b class="num">${summary[c.key]}</b></span>`).join('')
    : `<span class="pill pill--ok">كل الأسنان سليمة</span>`;

  const html = `
    <div class="inline no-print" style="margin-bottom:10px">
      <a class="btn btn--sm btn--ghost" href="#/patients">${U.ICONS.chevR} كل المرضى</a>
      <a class="btn btn--sm btn--ghost" href="#/patients/${p.id}">ملف المريض</a>
    </div>

    <div class="page-head">
      <div>
        <div class="eyebrow">الشجرة السريرية · FDI</div>
        <h1>${U.esc(p.name)}</h1>
        <div class="sub">${p.age ? p.age + ' سنة' : ''} · ${U.esc(p.gender)} · <span class="ltr">${U.esc(U.fmtPhone(p.phone))}</span>${lastUpdate ? ' · آخر تحديث ' + U.fmtDateShort(lastUpdate) : ''}</div>
      </div>
      <div class="head-actions">
        <button class="btn" data-action="toggle-dent" type="button">${U.ICONS.tooth} ${primary ? 'الأسنان الدائمة' : 'الأسنان اللبنية'}</button>
        <button class="btn" data-action="treat" type="button">${U.ICONS.plus} تسجيل علاج</button>
        <button class="btn" data-action="print" type="button">${U.ICONS.print} طباعة</button>
      </div>
    </div>

    <div class="card">
      <div class="card__head">
        <h2>${primary ? 'أسنان لبنية (Primary)' : 'أسنان دائمة (Permanent)'}</h2>
        <span class="hint">اضغط على أي سن لتسجيل حالته</span>
      </div>
      <div class="card__body card__body--pad">
        <div class="chart-wrap" id="chart-host">
          ${renderChart(p.id, { primary })}
        </div>
        ${legend()}
      </div>
      <div class="card__foot">
        <div class="chart-summary">${summaryPills}</div>
      </div>
    </div>

    <div class="grid grid--2 mt-2">
      <div class="card">
        <div class="card__head"><h2>ملاحظات مسجّلة</h2><span class="hint">${marked.length} سن</span></div>
        <div class="card__body">
          ${marked.length ? marked.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')).map(t => `
            <div class="row">
              <div class="row__time">${U.esc(Object.keys(S.patientChart(p.id)).find(k => S.patientChart(p.id)[k] === t))}</div>
              <div class="row__main">
                <strong>${S.conditionInfo(t.condition).label}${t.surfaces && t.surfaces.length ? ' · ' + t.surfaces.join('/') : ''}</strong>
                <span>${U.esc(t.note || 'بدون ملاحظات')}</span>
              </div>
              <div class="row__end"><span class="muted small">${t.updatedAt ? U.fmtDateShort(t.updatedAt) : ''}</span></div>
            </div>`).join('') : `<div class="empty">مفيش حالات مسجّلة على الشجرة لحد الآن.</div>`}
        </div>
      </div>

      <div class="card">
        <div class="card__head"><h2>آخر العلاجات</h2><a class="hint" href="#/patients/${p.id}">الملف ←</a></div>
        <div class="card__body">
          ${S.treatmentsForPatient(p.id).slice(0, 5).map(t => `
            <div class="row">
              <div class="row__time">${U.fmtDateShort(t.date)}</div>
              <div class="row__main">
                <strong>${U.esc(t.procedureName)}</strong>
                <span>${t.tooth ? 'سن ' + U.esc(t.tooth) + ' · ' : ''}${U.fmtMoney(t.price)}</span>
              </div>
            </div>`).join('') || `<div class="empty">مفيش علاجات مسجّلة.</div>`}
        </div>
      </div>
    </div>`;

  function mount(root) {
    mountChart(root, p.id);
    root.addEventListener('click', e => {
      if (e.target.closest('[data-action="toggle-dent"]')) {
        primary = !primary;
        window.__asnanRefresh && window.__asnanRefresh();
      }
      if (e.target.closest('[data-action="treat"]')) openTreatmentModal({ patientId: p.id });
      if (e.target.closest('[data-action="print"]')) window.print();
    });
  }

  return { html, mount };
}

function pickerView() {
  const list = S.patients().slice().sort((a, b) => a.name.localeCompare(b.name, 'ar')).slice(0, 200);
  const html = `
    <div class="page-head">
      <div>
        <div class="eyebrow">الشجرة السريرية</div>
        <h1>شجرة الأسنان</h1>
        <div class="sub">اختر مريضاً لعرض أو تعديل شجرته.</div>
      </div>
    </div>
    <div class="toolbar">
      <div class="search">${U.ICONS.search}<input id="ch-search" type="search" placeholder="ابحث بالاسم أو الموبايل…"></div>
    </div>
    <div class="card"><div class="card__body" id="ch-list">
      ${list.map(p => `
        <a class="row row--link" href="#/chart/${p.id}" data-search="${U.esc(p.name)} ${U.esc(p.phone)}">
          <span class="avatar">${U.esc(U.initials(p.name))}</span>
          <div class="row__main"><strong>${U.esc(p.name)}</strong><span class="ltr">${U.esc(U.fmtPhone(p.phone))}</span></div>
          <div class="row__end"><span class="muted small">${Object.keys(S.patientChart(p.id)).length ? Object.keys(S.patientChart(p.id)).length + ' سن مسجّل' : 'شجرة فاضية'}</span></div>
        </a>`).join('')}
    </div></div>`;

  function mount(root) {
    const input = root.querySelector('#ch-search');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      root.querySelectorAll('[data-search]').forEach(el => {
        el.style.display = (!q || el.dataset.search.toLowerCase().includes(q)) ? '' : 'none';
      });
    });
  }
  return { html, mount };
}
