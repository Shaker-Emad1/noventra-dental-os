// app.js — التوجيه، الهيكل، وإعادة الرسم
import * as S from './store.js';
import * as U from './ui.js';
import { setRefresh } from './bus.js';
import { dashboardView } from './views/dashboard.js';
import { appointmentsView } from './views/appointments.js';
import { patientsView, patientView } from './views/patients.js';
import { invoicesView, invoiceView } from './views/invoices.js';
import { remindersView } from './views/reminders.js';
import { settingsView } from './views/settings.js';
import { chartView } from './views/chart.js';
import { inventoryView } from './views/inventory.js';

let root = document.getElementById('view');
let lastPath = null;

function parseHash() {
  const raw = (location.hash || '#/dashboard').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  return { route: parts[0] || 'dashboard', param: parts[1] || null };
}

function pick(route, param) {
  switch (route) {
    case 'appointments': return appointmentsView();
    case 'patients': return param ? patientView(param) : patientsView();
    case 'invoices': return param ? invoiceView(param) : invoicesView();
    case 'chart': return chartView(param);
    case 'inventory': return inventoryView();
    case 'reminders': return remindersView();
    case 'settings': return settingsView();
    default: return dashboardView();
  }
}

function render() {
  const { route, param } = parseHash();
  let view;
  try {
    view = pick(route, param);
  } catch (err) {
    console.error(err);
    view = { html: `<div class="empty"><strong>حصل خطأ في عرض الصفحة</strong>جرّب إعادة تحميل الصفحة.</div>`, mount() {} };
  }
  // نستبدل عنصر العرض بنسخة نظيفة حتى لا تتراكم مستمعات الأحداث بين الصفحات
  const fresh = root.cloneNode(false);
  root.parentNode.replaceChild(fresh, root);
  root = fresh;
  root.innerHTML = view.html;
  if (view.mount) view.mount(root);
  updateChrome(route);
  const path = route + (param ? '/' + param : '');
  if (path !== lastPath) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    lastPath = path;
  }
  root.focus({ preventScroll: true });
}

const TITLES = {
  dashboard: 'لوحة اليوم', appointments: 'المواعيد', patients: 'المرضى', chart: 'شجرة الأسنان',
  invoices: 'الفواتير', inventory: 'المخزون', reminders: 'المتابعات', settings: 'الإعدادات',
};

function updateChrome(route) {
  document.querySelectorAll('.nav__item, .tabbar a').forEach(el => {
    el.classList.toggle('is-active', el.dataset.route === route);
  });

  const chip = document.getElementById('clinic-chip');
  if (chip) {
    const c = S.clinic();
    chip.innerHTML = `<strong>${U.esc(c.name)}</strong><span>${U.esc(c.doctor)} · ${c.chairs} كراسي</span>`;
  }

  const badge = document.getElementById('nav-reminders-badge');
  if (badge) {
    const n = S.openRecalls().filter(r => r.dueDate <= S.today()).length;
    badge.hidden = n === 0;
    badge.textContent = String(n);
  }

  document.title = 'NOVENTRA Dental OS — ' + (TITLES[route] || 'إدارة العيادة');
}

function fillIcons() {
  document.querySelectorAll('[data-icon]').forEach(el => {
    const name = el.dataset.icon;
    if (U.ICONS[name]) el.innerHTML = U.ICONS[name];
  });
}

setRefresh(render);
window.__asnanRefresh = render;
window.addEventListener('hashchange', render);

document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-action="reset-demo"]');
  if (!btn) return;
  const ok = await U.confirmDialog({
    title: 'استعادة البيانات التجريبية',
    message: 'هيتم مسح أي بيانات أضفتها وإرجاع البيانات الوهمية الأصلية. متأكد؟',
    confirmLabel: 'استعادة',
    danger: true,
  });
  if (ok) { S.resetDemo(); U.toast('تمت استعادة البيانات التجريبية', 'ok'); render(); }
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const row = e.target.closest('[data-open]');
  if (row) { e.preventDefault(); row.click(); }
});

S.load();
fillIcons();
if (!location.hash) location.hash = '#/dashboard';
render();

window.addEventListener('load', () => {
  if (document.documentElement.scrollWidth > window.innerWidth + 1) {
    console.warn('horizontal overflow', document.documentElement.scrollWidth, window.innerWidth);
  }
});
