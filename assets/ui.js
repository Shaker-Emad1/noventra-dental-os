// ui.js — التنسيق العربي، الأيقونات، النوافذ، والتنبيهات

/* ---------------- أيقونات ---------------- */

export const ICONS = {
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2.4"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.4"/><path d="M2.6 20c.6-3.6 3.2-5.6 6.4-5.6s5.8 2 6.4 5.6"/><path d="M16.4 5.2a3.2 3.2 0 0 1 0 6.1M18 14.6c2 .7 3.2 2.4 3.4 5.4"/></svg>',
  receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3z"/><path d="M9 8h6M9 12h6"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 1 1 12 0c0 4 1.4 5.4 2 6H4c.6-.6 2-2 2-6z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>',
  cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 9 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h3l1.5 4-2 1.4a12 12 0 0 0 5.1 5.1l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A9.9 9.9 0 1 0 12 2zm0 18.1a8.1 8.1 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.1 8.1 0 1 1 12 20.1zm4.6-5.9c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.6-1.2a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.5 4 5 5 0 0 0 3 .7 2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.2-.2-.4-.3z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l9 16H3l9-16z"/><path d="M12 9.5v4.2M12 17h.01"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L20 8l-4-4L4 16v4z"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 17h10v4H7z"/></svg>',
  tooth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c-2.6 0-3.3 1.3-5 1.3-1.6 0-2.4 1.5-2.4 3.7 0 3 1.2 4.5 1.8 7.1.5 2.2.9 3.7 2.2 3.7 1.4 0 1.1-3 3.4-3s2 3 3.4 3c1.3 0 1.7-1.5 2.2-3.7.6-2.6 1.8-4.1 1.8-7.1 0-2.2-.8-3.7-2.4-3.7-1.7 0-2.4-1.3-5-1.3z"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10M8 11l4 4 4-4M4 19h16"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8.5 12 3.5 3 8.5v7l9 5 9-5v-7z"/><path d="M3 8.5l9 5 9-5M12 13.5v7"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V6M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16l5-5 4 3 8-8"/><path d="M16 6h4v4"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.6 3.8-5.4 7.5-5.4s6.7 1.8 7.5 5.4"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
};

/* ---------------- نصوص وأرقام ---------------- */

const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const WEEKDAYS_SHORT = ['حد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export function parseISO(s) { return new Date((s || '').slice(0, 10) + 'T12:00:00'); }
export function weekdayName(s) { return WEEKDAYS[parseISO(s).getDay()]; }
export function weekdayShort(s) { return WEEKDAYS_SHORT[parseISO(s).getDay()]; }
export function dayNum(s) { return parseISO(s).getDate(); }
export function monthName(s) { return MONTHS[parseISO(s).getMonth()]; }

export function fmtDate(s) {
  return `${weekdayName(s)} ${dayNum(s)} ${monthName(s)}`;
}
export function fmtDateLong(s) {
  return `${weekdayName(s)} ${dayNum(s)} ${monthName(s)} ${parseISO(s).getFullYear()}`;
}
export function fmtDateShort(s) {
  return `${dayNum(s)} ${monthName(s)}`;
}

export function fmtTime(hhmm) {
  if (!hhmm) return '';
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h < 12 ? 'ص' : 'م';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function addMinutes(hhmm, mins) {
  const [h, m] = hhmm.split(':').map(Number);
  const total = h * 60 + m + mins;
  return String(Math.floor((total % 1440) / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

export function fmtMoney(n) {
  const v = Number(n || 0);
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(v) + ' ج.م';
}

export function fmtNum(n) {
  return new Intl.NumberFormat('en-US').format(Number(n || 0));
}

export function relativeDay(s, todayISO) {
  if (s === todayISO) return 'النهاردة';
  const diff = Math.round((parseISO(s) - parseISO(todayISO)) / 86400000);
  if (diff === 1) return 'بكرة';
  if (diff === -1) return 'أمبارح';
  if (diff > 1 && diff < 7) return weekdayName(s);
  return fmtDateShort(s);
}

export function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '؟';
  return (parts[0][0] || '') + (parts[1] ? parts[1][0] : '');
}

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function normalizePhone(p) {
  const digits = String(p || '').replace(/[^\d+]/g, '');
  if (digits.startsWith('+20')) return digits.slice(1);
  if (digits.startsWith('20')) return digits;
  if (digits.startsWith('0')) return '20' + digits.slice(1);
  return digits;
}

export function waLink(phone, text) {
  return 'https://wa.me/' + normalizePhone(phone) + (text ? '?text=' + encodeURIComponent(text) : '');
}

export function telLink(phone) { return 'tel:' + String(phone || '').replace(/\s/g, ''); }

export function fmtPhone(p) {
  const s = String(p || '');
  if (/^01\d{9}$/.test(s)) return s.slice(0, 4) + ' ' + s.slice(4, 7) + ' ' + s.slice(7);
  return s;
}

/* ---------------- شرائح الحالة ---------------- */

export const APPT_STATUS = {
  booked: { label: 'محجوز', cls: 'pill--muted' },
  confirmed: { label: 'مؤكد', cls: 'pill--cyan' },
  arrived: { label: 'في الانتظار', cls: 'pill--info' },
  in_progress: { label: 'داخل الكشف', cls: 'pill--navy' },
  completed: { label: 'تم', cls: 'pill--ok' },
  cancelled: { label: 'ملغي', cls: 'pill--muted' },
  no_show: { label: 'لم يحضر', cls: 'pill--danger' },
};

export function apptPill(status) {
  const st = APPT_STATUS[status] || APPT_STATUS.booked;
  return `<span class="pill ${st.cls}"><span class="dot"></span>${st.label}</span>`;
}

export const INVOICE_STATUS = {
  paid: { label: 'مدفوعة', cls: 'pill--ok' },
  partial: { label: 'مدفوعة جزئياً', cls: 'pill--warn' },
  unpaid: { label: 'غير مدفوعة', cls: 'pill--danger' },
};

export function invoicePill(status) {
  const s = INVOICE_STATUS[status] || INVOICE_STATUS.unpaid;
  return `<span class="pill ${s.cls}">${s.label}</span>`;
}

/* ---------------- النوافذ المنبثقة ---------------- */

let openModal = null;

export function modal({ title, body, foot = '', wide = false, onMount }) {
  closeModal();
  const root = document.getElementById('modal-root');
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.innerHTML = `
    <div class="modal ${wide ? 'modal--wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal__head">
        <h2>${esc(title)}</h2>
        <button class="icon-btn" type="button" data-close aria-label="إغلاق">${ICONS.x}</button>
      </div>
      <div class="modal__body">${body}</div>
      ${foot ? `<div class="modal__foot">${foot}</div>` : ''}
    </div>`;
  root.appendChild(back);
  document.body.style.overflow = 'hidden';

  const close = () => closeModal();
  back.addEventListener('click', e => {
    if (e.target === back) close();
    if (e.target.closest('[data-close]')) close();
  });
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);

  openModal = { back, close, onKey };

  if (onMount) onMount(back.querySelector('.modal'), close);
  const firstInput = back.querySelector('input, select, textarea, button[data-autofocus]');
  if (firstInput) setTimeout(() => firstInput.focus({ preventScroll: true }), 60);

  return { el: back, close };
}

export function closeModal() {
  if (!openModal) return;
  document.removeEventListener('keydown', openModal.onKey);
  openModal.back.remove();
  openModal = null;
  document.body.style.overflow = '';
}

export function confirmDialog({ title, message, confirmLabel = 'تأكيد', danger = false }) {
  return new Promise(resolve => {
    const { el, close } = modal({
      title,
      body: `<p class="muted" style="font-size:14px;line-height:1.7">${esc(message)}</p>`,
      foot: `<button class="btn ${danger ? 'btn--danger' : 'btn--primary'}" data-yes type="button">${esc(confirmLabel)}</button>
             <button class="btn btn--ghost" data-no type="button">إلغاء</button>`,
    });
    el.querySelector('[data-yes]').addEventListener('click', () => { close(); resolve(true); });
    el.querySelector('[data-no]').addEventListener('click', () => { close(); resolve(false); });
  });
}

/* ---------------- التنبيهات ---------------- */

export function toast(message, kind = '') {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = 'toast' + (kind ? ' toast--' + kind : '');
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .2s ease, transform .2s ease';
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    setTimeout(() => el.remove(), 220);
  }, 2600);
}

/* ---------------- حقول النماذج ---------------- */

export function fieldValue(form, name) {
  const el = form.elements[name];
  if (!el) return '';
  return el.value == null ? '' : String(el.value).trim();
}

export function patientOptions(patients, selectedId) {
  return patients
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'ar'))
    .map(p => `<option value="${p.id}" ${p.id === selectedId ? 'selected' : ''}>${esc(p.name)} — ${esc(fmtPhone(p.phone))}</option>`)
    .join('');
}

export function dentistOptions(dentists, selectedId) {
  return dentists
    .map(d => `<option value="${d.id}" ${d.id === selectedId ? 'selected' : ''}>${esc(d.name)}</option>`)
    .join('');
}

export function procedureOptions(procedures, selectedId) {
  return procedures
    .map(p => `<option value="${p.id}" ${p.id === selectedId ? 'selected' : ''}>${esc(p.name)} — ${fmtNum(p.price)} ج.م</option>`)
    .join('');
}

export const TOOTH_LABELS = [
  ['18', 'ضرس عقل علوي يمين'], ['17', 'ضرس علوي يمين'], ['16', 'ضرس علوي يمين أول'], ['15', 'ضاحك علوي يمين'],
  ['14', 'ضاحك علوي يمين أول'], ['13', 'ناب علوي يمين'], ['12', 'قاطع علوي يمين'], ['11', 'قاطع علوي أوسط يمين'],
  ['21', 'قاطع علوي أوسط شمال'], ['22', 'قاطع علوي شمال'], ['23', 'ناب علوي شمال'], ['24', 'ضاحك علوي شمال أول'],
  ['25', 'ضاحك علوي شمال'], ['26', 'ضرس علوي شمال أول'], ['27', 'ضرس علوي شمال'], ['28', 'ضرس عقل علوي شمال'],
  ['48', 'ضرس عقل سفلي يمين'], ['47', 'ضرس سفلي يمين'], ['46', 'ضرس سفلي يمين أول'], ['45', 'ضاحك سفلي يمين'],
  ['44', 'ضاحك سفلي يمين أول'], ['43', 'ناب سفلي يمين'], ['42', 'قاطع سفلي يمين'], ['41', 'قاطع سفلي أوسط يمين'],
  ['31', 'قاطع سفلي أوسط شمال'], ['32', 'قاطع سفلي شمال'], ['33', 'ناب سفلي شمال'], ['34', 'ضاحك سفلي شمال أول'],
  ['35', 'ضاحك سفلي شمال'], ['36', 'ضرس سفلي شمال أول'], ['37', 'ضرس سفلي شمال'], ['38', 'ضرس عقل سفلي شمال'],
];

export function toothOptions(selected) {
  return `<option value="">بدون تحديد</option>` + TOOTH_LABELS
    .map(([code, label]) => `<option value="${code}" ${code === selected ? 'selected' : ''}>${code} — ${label}</option>`)
    .join('');
}

export function toothLabel(code) {
  if (!code) return '';
  const t = TOOTH_LABELS.find(([c]) => c === code);
  return t ? `سن ${code}` : `سن ${code}`;
}
