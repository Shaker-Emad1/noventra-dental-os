// store.js — الحالة، التخزين، والعمليات على البيانات
import { makeSeed } from './seed.js';

const KEY = 'asnan.db.v1';

export const DB = { data: null };

export function uid(prefix = 'id') {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
}

export function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.patients && parsed.appointments) {
        DB.data = parsed;
        return DB.data;
      }
    } catch (e) { /* بيانات تالفة → إعادة توليد */ }
  }
  DB.data = makeSeed();
  save();
  return DB.data;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(DB.data)); } catch (e) { /* متصفح يمنع التخزين */ }
}

export function resetDemo() {
  DB.data = makeSeed();
  save();
  return DB.data;
}

export function replaceAll(obj) {
  DB.data = obj;
  save();
}

/* ---------------- تواريخ ---------------- */

export function iso(d = new Date()) {
  const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return x.toISOString().slice(0, 10);
}

export function today() { return iso(new Date()); }

export function addDays(isoDate, n) {
  const d = new Date(isoDate + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return iso(d);
}

export function startOfWeek(isoDate) {
  // الأسبوع يبدأ السبت في مصر
  const d = new Date(isoDate + 'T12:00:00');
  const day = d.getDay(); // 0=الأحد … 6=السبت
  const back = (day + 1) % 7; // السبت=0، الأحد=1 …
  return addDays(isoDate, -back);
}

export function monthKey(isoDate) { return isoDate.slice(0, 7); }

/* ---------------- قراءات ---------------- */

export const patients = () => DB.data.patients;
export const appointments = () => DB.data.appointments;
export const treatments = () => DB.data.treatments;
export const invoices = () => DB.data.invoices;
export const recalls = () => DB.data.recalls;
export const clinic = () => DB.data.clinic;

export function patient(id) { return DB.data.patients.find(p => p.id === id) || null; }
export function dentist(id) { return DB.data.clinic.dentists.find(d => d.id === id) || DB.data.clinic.dentists[0]; }
export function invoice(id) { return DB.data.invoices.find(i => i.id === id) || null; }
export function procedure(id) { return DB.data.clinic.procedures.find(p => p.id === id) || null; }

export function apptsOn(dateISO) {
  return DB.data.appointments
    .filter(a => a.date === dateISO)
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function apptsForPatient(id) {
  return DB.data.appointments
    .filter(a => a.patientId === id)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
}

export function treatmentsForPatient(id) {
  return DB.data.treatments
    .filter(t => t.patientId === id)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function invoicesForPatient(id) {
  return DB.data.invoices
    .filter(i => i.patientId === id)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function invoiceTotals(inv) {
  const total = (inv.items || []).reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0);
  const paid = (inv.payments || []).reduce((s, p) => s + Number(p.amount || 0), 0);
  const due = Math.max(0, total - paid);
  const status = due <= 0 ? 'paid' : paid > 0 ? 'partial' : 'unpaid';
  return { total, paid, due, status };
}

export function patientBalance(id) {
  return DB.data.invoices
    .filter(i => i.patientId === id)
    .reduce((s, i) => s + invoiceTotals(i).due, 0);
}

export function patientSpent(id) {
  return DB.data.invoices
    .filter(i => i.patientId === id)
    .reduce((s, i) => s + invoiceTotals(i).paid, 0);
}

export function collectedOn(dateISO) {
  let sum = 0;
  DB.data.invoices.forEach(inv => (inv.payments || []).forEach(p => {
    if (p.date === dateISO) sum += Number(p.amount || 0);
  }));
  return sum;
}

export function collectedBetween(fromISO, toISO) {
  let sum = 0;
  DB.data.invoices.forEach(inv => (inv.payments || []).forEach(p => {
    if (p.date >= fromISO && p.date <= toISO) sum += Number(p.amount || 0);
  }));
  return sum;
}

export function outstandingTotal() {
  return DB.data.invoices.reduce((s, i) => s + invoiceTotals(i).due, 0);
}

export function outstandingInvoices() {
  return DB.data.invoices
    .map(i => ({ inv: i, t: invoiceTotals(i) }))
    .filter(x => x.t.due > 0)
    .sort((a, b) => b.t.due - a.t.due);
}

export function newPatientsThisMonth() {
  const mk = monthKey(today());
  return DB.data.patients.filter(p => monthKey(p.createdAt || p.firstVisit || '') === mk).length;
}

export function openRecalls() {
  return DB.data.recalls.filter(r => r.status === 'open');
}

export function dueRecalls(withinDays = 7) {
  const limit = addDays(today(), withinDays);
  return openRecalls()
    .filter(r => r.dueDate <= limit)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function todayStats() {
  const list = apptsOn(today());
  return {
    total: list.length,
    done: list.filter(a => a.status === 'completed').length,
    arrived: list.filter(a => a.status === 'arrived').length,
    booked: list.filter(a => a.status === 'booked').length,
    cancelled: list.filter(a => a.status === 'cancelled' || a.status === 'noshow').length,
  };
}

export function nextApptFor(id) {
  const t = today();
  return DB.data.appointments
    .filter(a => a.patientId === id && a.date >= t && (a.status === 'booked' || a.status === 'arrived'))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0] || null;
}

export function searchPatients(q) {
  const s = (q || '').trim();
  if (!s) return DB.data.patients.slice().sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  return DB.data.patients
    .filter(p => p.name.includes(s) || (p.phone || '').includes(s) || String(p.id).includes(s))
    .sort((a, b) => a.name.localeCompare(b.name, 'ar'));
}

/* ---------------- كتابات ---------------- */

export function addPatient({ name, phone, age, gender, notes, source }) {
  const p = {
    id: uid('pat'),
    name: (name || '').trim(),
    phone: (phone || '').trim(),
    age: age ? Number(age) : null,
    gender: gender || 'غير محدد',
    notes: (notes || '').trim(),
    source: source || 'استقبال',
    createdAt: today(),
    firstVisit: today(),
  };
  DB.data.patients.push(p);
  save();
  return p;
}

export function updatePatient(id, patch) {
  const p = patient(id);
  if (!p) return null;
  Object.assign(p, patch);
  save();
  return p;
}

export function bookAppointment({ patientId, date, time, duration, dentistId, chair, reason }) {
  const a = {
    id: uid('apt'),
    patientId,
    date,
    time,
    duration: Number(duration || 30),
    dentistId: dentistId || DB.data.clinic.dentists[0].id,
    chair: Number(chair || 1),
    reason: (reason || 'كشف').trim(),
    status: 'booked',
    createdAt: today(),
  };
  DB.data.appointments.push(a);
  save();
  return a;
}

export function setApptStatus(id, status) {
  const a = DB.data.appointments.find(x => x.id === id);
  if (!a) return null;
  a.status = status;
  if (status === 'completed') a.completedAt = today();
  save();
  return a;
}

export function rescheduleAppt(id, date, time, duration) {
  const a = DB.data.appointments.find(x => x.id === id);
  if (!a) return null;
  a.date = date;
  if (time) a.time = time;
  if (duration) a.duration = Number(duration);
  a.status = 'booked';
  save();
  return a;
}

export function deleteAppt(id) {
  DB.data.appointments = DB.data.appointments.filter(a => a.id !== id);
  save();
}

export function nextInvoiceNumber() {
  const nums = DB.data.invoices
    .map(i => parseInt(String(i.number).replace(/\D/g, ''), 10))
    .filter(n => !isNaN(n));
  const max = nums.length ? Math.max(...nums) : 1000;
  return 'INV-' + (max + 1);
}

export function addTreatment({ patientId, procedureId, tooth, price, notes, date, appointmentId }) {
  const proc = procedure(procedureId);
  const t = {
    id: uid('trt'),
    patientId,
    appointmentId: appointmentId || null,
    date: date || today(),
    procedureId: procedureId || null,
    procedureName: proc ? proc.name : 'إجراء',
    tooth: tooth || null,
    price: Number(price || (proc ? proc.price : 0)),
    notes: (notes || '').trim(),
  };
  DB.data.treatments.push(t);
  save();
  return t;
}

export function createInvoice({ patientId, items, date, appointmentId, note }) {
  const inv = {
    id: uid('inv'),
    number: nextInvoiceNumber(),
    patientId,
    date: date || today(),
    appointmentId: appointmentId || null,
    items: (items || []).map(it => ({
      id: uid('itm'),
      desc: it.desc,
      qty: Number(it.qty || 1),
      price: Number(it.price || 0),
      tooth: it.tooth || null,
    })),
    payments: [],
    note: note || '',
  };
  DB.data.invoices.push(inv);
  save();
  return inv;
}

export function addInvoiceItem(invId, item) {
  const inv = invoice(invId);
  if (!inv) return null;
  inv.items.push({ id: uid('itm'), desc: item.desc, qty: Number(item.qty || 1), price: Number(item.price || 0), tooth: item.tooth || null });
  save();
  return inv;
}

export function removeInvoiceItem(invId, itemId) {
  const inv = invoice(invId);
  if (!inv) return null;
  inv.items = inv.items.filter(i => i.id !== itemId);
  save();
  return inv;
}

export function addPayment(invId, { amount, method, date, note }) {
  const inv = invoice(invId);
  if (!inv) return null;
  const pay = {
    id: uid('pay'),
    amount: Number(amount || 0),
    method: method || 'كاش',
    date: date || today(),
    note: note || '',
  };
  inv.payments.push(pay);
  save();
  return { inv, pay };
}

export function addRecall({ patientId, dueDate, type, note }) {
  const r = {
    id: uid('rec'),
    patientId,
    dueDate: dueDate || addDays(today(), 7),
    type: type || 'متابعة',
    note: (note || '').trim(),
    status: 'open',
    createdAt: today(),
  };
  DB.data.recalls.push(r);
  save();
  return r;
}

export function closeRecall(id) {
  const r = DB.data.recalls.find(x => x.id === id);
  if (!r) return null;
  r.status = 'done';
  r.doneAt = today();
  save();
  return r;
}

export function saveClinic(patch) {
  Object.assign(DB.data.clinic, patch);
  save();
  return DB.data.clinic;
}

/* ================= الشجرة السريرية ================= */

export const TOOTH_CONDITIONS = [
  { key: 'healthy', label: 'سليم', cls: 'c-healthy', color: '#ffffff' },
  { key: 'caries', label: 'تسوس', cls: 'c-caries', color: '#fbdde0' },
  { key: 'filled', label: 'حشو', cls: 'c-filled', color: '#d6f4fb' },
  { key: 'crown', label: 'تاج', cls: 'c-crown', color: '#fdeed3' },
  { key: 'rct', label: 'علاج عصب', cls: 'c-rct', color: '#e2e6fb' },
  { key: 'implant', label: 'زراعة', cls: 'c-implant', color: '#dfe6f2' },
  { key: 'bridge', label: 'جسر', cls: 'c-bridge', color: '#eef1f7' },
  { key: 'fracture', label: 'كسر', cls: 'c-fracture', color: '#fde8d3' },
  { key: 'watch', label: 'تحت الملاحظة', cls: 'c-watch', color: '#e4f6f0' },
  { key: 'missing', label: 'مفقود', cls: 'c-missing', color: '#f4f6f9' },
  { key: 'extracted', label: 'مخلوع', cls: 'c-extracted', color: '#f4f6f9' },
];

export function conditionInfo(key) {
  return TOOTH_CONDITIONS.find(c => c.key === key) || TOOTH_CONDITIONS[0];
}

export function patientChart(patientId) {
  if (!DB.data.charts) DB.data.charts = {};
  if (!DB.data.charts[patientId]) DB.data.charts[patientId] = {};
  return DB.data.charts[patientId];
}

export function toothState(patientId, tooth) {
  const chart = patientChart(patientId);
  return chart[tooth] || null;
}

export function setToothState(patientId, tooth, patch) {
  const chart = patientChart(patientId);
  const prev = chart[tooth] || {};
  chart[tooth] = {
    ...prev,
    ...patch,
    updatedAt: today(),
  };
  save();
  return chart[tooth];
}

export function clearToothState(patientId, tooth) {
  const chart = patientChart(patientId);
  delete chart[tooth];
  save();
}

export function chartSummary(patientId) {
  const chart = patientChart(patientId);
  const counts = {};
  Object.values(chart).forEach(t => {
    if (!t || !t.condition || t.condition === 'healthy') return;
    counts[t.condition] = (counts[t.condition] || 0) + 1;
  });
  return counts;
}

/* ================= المخزون ================= */

export const inventory = () => DB.data.inventory || [];
export const inventoryMoves = () => DB.data.inventoryMoves || [];

export function product(id) { return inventory().find(p => p.id === id) || null; }

export function addProduct({ name, sku, category, unit, qty, minQty, purchasePrice, sellPrice, supplier, expiry }) {
  const p = {
    id: uid('prd'),
    name: (name || '').trim(),
    sku: (sku || '').trim() || 'SKU-' + Math.floor(Math.random() * 9000 + 1000),
    category: category || 'مستهلكات',
    unit: unit || 'علبة',
    qty: Number(qty || 0),
    minQty: Number(minQty || 0),
    purchasePrice: Number(purchasePrice || 0),
    sellPrice: Number(sellPrice || 0),
    supplier: supplier || '',
    expiry: expiry || null,
    updatedAt: today(),
  };
  DB.data.inventory.push(p);
  save();
  return p;
}

export function stockMove(productId, { type, qty, note }) {
  const p = product(productId);
  if (!p) return null;
  const n = Number(qty || 0);
  if (type === 'in') p.qty += n;
  else if (type === 'out') p.qty = Math.max(0, p.qty - n);
  else p.qty = Math.max(0, n);
  p.updatedAt = today();
  if (!DB.data.inventoryMoves) DB.data.inventoryMoves = [];
  const mv = { id: uid('mv'), productId, type, qty: n, date: today(), note: note || '', balance: p.qty };
  DB.data.inventoryMoves.unshift(mv);
  save();
  return { product: p, move: mv };
}

export function lowStock() {
  return inventory().filter(p => p.qty <= p.minQty);
}

export function expiringSoon(days = 60) {
  const limit = addDays(today(), days);
  return inventory()
    .filter(p => p.expiry && p.expiry <= limit)
    .sort((a, b) => a.expiry.localeCompare(b.expiry));
}

export function inventoryValue() {
  return inventory().reduce((s, p) => s + p.qty * p.purchasePrice, 0);
}

/* ================= تحليلات ================= */

export function revenueSeries(days = 14) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today(), -i);
    out.push({ date, total: collectedOn(date) });
  }
  return out;
}

export function revenueByMonth(months = 6) {
  const out = [];
  const now = new Date(today() + 'T12:00:00');
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    let total = 0;
    DB.data.invoices.forEach(inv => (inv.payments || []).forEach(p => {
      if ((p.date || '').slice(0, 7) === key) total += Number(p.amount || 0);
    }));
    out.push({ key, label: d.getMonth() + 1, total });
  }
  return out;
}

export function topProcedures(n = 5) {
  const map = new Map();
  DB.data.treatments.forEach(t => {
    const key = t.procedureName;
    const cur = map.get(key) || { name: key, count: 0, value: 0 };
    cur.count++;
    cur.value += Number(t.price || 0);
    map.set(key, cur);
  });
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, n);
}

export function appointmentsOn(dateISO) { return apptsOn(dateISO); }

export function countStatus(status, dateISO) {
  return apptsOn(dateISO).filter(a => a.status === status).length;
}

export function hasConflict({ date, time, duration = 30, dentistId, chair, excludeId = null }) {
  const start = toMin(time);
  const end = start + Number(duration || 30);
  return DB.data.appointments.some(a => {
    if (a.id === excludeId) return false;
    if (a.date !== date) return false;
    if (a.status === 'cancelled' || a.status === 'no_show') return false;
    const aStart = toMin(a.time);
    const aEnd = aStart + Number(a.duration || 30);
    const overlap = start < aEnd && aStart < end;
    if (!overlap) return false;
    return a.dentistId === dentistId || Number(a.chair) === Number(chair);
  });
}

function toMin(hhmm) {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number);
  return h * 60 + m;
}
