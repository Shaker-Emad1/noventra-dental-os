// chart.js — شجرة الأسنان التفاعلية (FDI): أشكال، عرض، ولوحة السن
import * as S from './store.js';
import * as U from './ui.js';
import { refresh } from './bus.js';

/* ---------- أشكال الأسنان ---------- */

const SHAPES = {
  incisor: 'M13.5 14 C13.5 6.5 18 3.5 24 3.5 C30 3.5 34.5 6.5 34.5 14 L34.5 27.5 C34.5 31 31.5 32.5 30.6 29.6 C29.6 39 27.2 49 25.2 54 C24.7 57 23.3 57 22.8 54 C20.8 49 18.4 39 17.4 29.6 C16.5 32.5 13.5 31 13.5 27.5 Z',
  canine: 'M12 16 C12 7.5 16.5 3.5 24 5.5 C31.5 3.5 36 7.5 36 16 L36 27.5 C36 31 33 32.5 32 29.6 C31 40 28.4 53 25.8 58 C25.2 61.5 22.8 61.5 22.2 58 C19.6 53 17 40 16 29.6 C15 32.5 12 31 12 27.5 Z',
  premolar: 'M11 14.5 C11 6.5 17 3.5 24 3.5 C31 3.5 37 6.5 37 14.5 L37 27 C37 31 33.5 33 32.4 29.6 C31.2 39 28.6 50 25.8 55 C25.2 58 22.8 58 22.2 55 C19.4 50 16.8 39 15.6 29.6 C14.5 33 11 31 11 27 Z',
  molar: 'M6 14.5 C6 6.5 13 3 24 3 C35 3 42 6.5 42 14.5 L42 27 C42 31.5 38 33.5 36.2 30 C34.8 40 31.6 51 28.5 57 C27 61.5 25.5 64.5 24 64.5 C22.5 64.5 21 61.5 19.5 57 C16.4 51 13.2 40 11.8 30 C10 33.5 6 31.5 6 27 Z',
};
const CERVIX = 'M9.5 28.5 C16 32.5 32 32.5 38.5 28.5';

export function toothType(code) {
  const n = Number(String(code).slice(-1));
  const primary = ['5', '6', '7', '8'].includes(String(code)[0]);
  if (primary) return n <= 2 ? 'incisor' : n === 3 ? 'canine' : 'molar';
  if (n <= 2) return 'incisor';
  if (n === 3) return 'canine';
  if (n <= 5) return 'premolar';
  return 'molar';
}

const QUADS = {
  permUpper: [['18', '17', '16', '15', '14', '13', '12', '11'], ['21', '22', '23', '24', '25', '26', '27', '28']],
  permLower: [['48', '47', '46', '45', '44', '43', '42', '41'], ['31', '32', '33', '34', '35', '36', '37', '38']],
  primUpper: [['55', '54', '53', '52', '51'], ['61', '62', '63', '64', '65']],
  primLower: [['85', '84', '83', '82', '81'], ['71', '72', '73', '74', '75']],
};

function toothEl(code, isUpper, state, selected) {
  const cond = state && state.condition ? state.condition : 'healthy';
  const info = S.conditionInfo(cond);
  const path = SHAPES[toothType(code)];
  return `
    <button class="tooth ${isUpper ? 'is-upper' : 'is-lower'} ${info.cls} ${selected ? 'is-selected' : ''}"
      data-tooth="${code}" type="button" aria-label="سن ${code} — ${info.label}"
      title="سن ${code} — ${info.label}">
      <span class="tooth__num">${code}</span>
      <svg viewBox="0 0 48 74" aria-hidden="true">
        <g ${isUpper ? '' : 'transform="translate(0,64) scale(1,-1)"'}>
          <path class="tooth-body" d="${path}"/>
          <path class="tooth-cervix" d="${CERVIX}"/>
        </g>
      </svg>
      <span class="tooth__mark"></span>
    </button>`;
}

export function renderChart(patientId, opts = {}) {
  const chart = S.patientChart(patientId);
  const selected = opts.selected || null;
  const primary = !!opts.primary;
  const upper = primary ? QUADS.primUpper : QUADS.permUpper;
  const lower = primary ? QUADS.primLower : QUADS.permLower;

  const row = (quads, isUpper) => `
    <div class="chart__row ${isUpper ? 'chart__row--upper' : ''}">
      <div class="chart__quad" data-label="يمين">${quads[0].map(c => toothEl(c, isUpper, chart[c], c === selected)).join('')}</div>
      <div class="chart__mid"></div>
      <div class="chart__quad" data-label="شمال">${quads[1].map(c => toothEl(c, isUpper, chart[c], c === selected)).join('')}</div>
    </div>`;

  return `
    <div class="chart">
      <div class="chart__label">الفك العلوي — ${primary ? 'أسنان لبنية' : 'أسنان دائمة'}</div>
      ${row(upper, true)}
      ${row(lower, false)}
      <div class="chart__label">الفك السفلي</div>
    </div>`;
}

export function legend() {
  return `<div class="legend">
    ${S.TOOTH_CONDITIONS.map(c => `<span class="legend__item"><span class="legend__swatch" style="background:${c.color}"></span>${c.label}</span>`).join('')}
  </div>`;
}

/* ---------- لوحة السن ---------- */

export function openToothPanel(patientId, code, onSaved) {
  const patient = S.patient(patientId);
  const state = S.toothState(patientId, code) || { condition: 'healthy', surfaces: [], note: '' };
  const label = (U.TOOTH_LABELS.find(([c]) => c === code) || [code, 'سن'])[1];
  const surfaces = ['M', 'D', 'O', 'B', 'L'];
  const surfaceNames = { M: 'إنسي', D: 'وحشي', O: 'إطباقي', B: 'شفهي', L: 'لساني' };

  const back = document.createElement('div');
  back.className = 'panel-back';
  back.innerHTML = `
    <aside class="panel" role="dialog" aria-modal="true" aria-label="سن ${code}">
      <div class="panel__head">
        <div>
          <h2>سن ${code} — ${U.esc(label)}</h2>
          <div class="sub">${U.esc(patient ? patient.name : '')} · ${state.updatedAt ? 'آخر تحديث ' + U.fmtDateShort(state.updatedAt) : 'لا يوجد سجل'}</div>
        </div>
        <button class="icon-btn" type="button" data-close aria-label="إغلاق">${U.ICONS.x}</button>
      </div>
      <div class="panel__body">
        <div class="field">
          <label>الحالة الحالية</label>
          <div class="cond-grid" id="cond-grid">
            ${S.TOOTH_CONDITIONS.map(c => `
              <button class="cond ${c.key === state.condition ? 'is-active' : ''}" data-cond="${c.key}" type="button">
                <span class="cond__sw" style="background:${c.color}"></span>${c.label}
              </button>`).join('')}
          </div>
        </div>
        <div class="field">
          <label>الأوجه المصابة <span class="hint">(اختياري)</span></label>
          <div class="surf-grid" id="surf-grid">
            ${surfaces.map(s => `<button class="surf ${(state.surfaces || []).includes(s) ? 'is-active' : ''}" data-surf="${s}" type="button" title="${surfaceNames[s]}">${s}</button>`).join('')}
          </div>
        </div>
        <div class="field">
          <label for="tooth-note">ملاحظة سريرية</label>
          <textarea id="tooth-note" placeholder="تشخيص، ملاحظات، خطة العلاج…">${U.esc(state.note || '')}</textarea>
        </div>
        <div class="inline" style="gap:8px">
          <button class="btn btn--sm" type="button" data-treat>${U.ICONS.tooth} تسجيل علاج على السن</button>
          <button class="btn btn--sm btn--ghost" type="button" data-clear>مسح الحالة</button>
        </div>
      </div>
      <div class="panel__foot">
        <button class="btn btn--primary" type="button" data-save>حفظ</button>
        <button class="btn btn--ghost" type="button" data-close>إلغاء</button>
      </div>
    </aside>`;

  document.getElementById('modal-root').appendChild(back);
  document.body.style.overflow = 'hidden';

  let condition = state.condition || 'healthy';
  let surf = new Set(state.surfaces || []);

  const close = () => { back.remove(); document.body.style.overflow = ''; if (onSaved) onSaved(); };
  back.addEventListener('click', e => {
    if (e.target === back || e.target.closest('[data-close]')) { close(); return; }
    const cond = e.target.closest('[data-cond]');
    if (cond) {
      condition = cond.dataset.cond;
      back.querySelectorAll('[data-cond]').forEach(b => b.classList.toggle('is-active', b === cond));
      return;
    }
    const sf = e.target.closest('[data-surf]');
    if (sf) {
      const k = sf.dataset.surf;
      if (surf.has(k)) surf.delete(k); else surf.add(k);
      sf.classList.toggle('is-active');
      return;
    }
    if (e.target.closest('[data-save]')) {
      S.setToothState(patientId, code, { condition, surfaces: [...surf], note: back.querySelector('#tooth-note').value.trim() });
      U.toast(`تم حفظ حالة السن ${code}`, 'ok');
      close();
      return;
    }
    if (e.target.closest('[data-clear]')) {
      S.clearToothState(patientId, code);
      U.toast(`تم مسح سجل السن ${code}`);
      close();
      return;
    }
    if (e.target.closest('[data-treat]')) {
      const note = back.querySelector('#tooth-note').value.trim();
      S.setToothState(patientId, code, { condition, surfaces: [...surf], note });
      close();
      import('./forms.js').then(m => m.openTreatmentModal({ patientId, tooth: code }));
    }
  });

  const onKey = e => { if (e.key === 'Escape') { document.removeEventListener('keydown', onKey); close(); } };
  document.addEventListener('keydown', onKey);
}

/* تفاعل الشجرة داخل أي صفحة */
export function mountChart(root, patientId, rerender) {
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-tooth]');
    if (!t) return;
    openToothPanel(patientId, t.dataset.tooth, rerender || refresh);
  });
}
