// seed.js — بيانات تجريبية متكاملة لعيادة نوفنترا (كلها وهمية)
import { addDays, today } from './store.js';

function d(offset) { return addDays(today(), offset); }

/* مولد أرقام ثابت حتى تبقى البيانات متسقة في كل تحميل */
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_M = ['أحمد', 'محمود', 'مصطفى', 'كريم', 'عمر', 'طارق', 'حسين', 'شريف', 'يوسف', 'خالد', 'هشام', 'عمرو', 'سامح', 'وليد', 'إسلام', 'محمد', 'عبد الله', 'زياد', 'أيمن', 'رامي'];
const FIRST_F = ['منى', 'ياسمين', 'هبة الله', 'نورهان', 'سلمى', 'دينا', 'أميرة', 'رنا', 'مي', 'فاطمة', 'سارة', 'نادية', 'إيمان', 'شيماء', 'ريم', 'هند', 'مريم', 'جميلة', 'لمياء', 'بسمة'];
const FAMILY = ['عبد الرحمن', 'السيد', 'فؤاد', 'شوقي', 'عادل', 'كامل', 'الجندي', 'مجدي', 'صبري', 'فتحي', 'إبراهيم', 'مصطفى', 'الشاذلي', 'منصور', 'حسنين', 'الغزالي', 'عبد العال', 'بدوي', 'سليمان', 'الطحاوي', 'مرسي', 'شعبان', 'الديب', 'قنديل'];

export function makeSeed() {
  const r = rng(20261222);

  const clinic = {
    name: 'عيادات نوفنترا لطب الأسنان',
    doctor: 'د. سارة عبد الرحمن',
    address: '٢٤ شارع البحر الأعظم، الجيزة',
    phone: '0233456789',
    chairs: 3,
    branches: ['الفرع الرئيسي — الجيزة', 'فرع المهندسين'],
    dentists: [
      { id: 'den_1', name: 'د. سارة عبد الرحمن', title: 'أخصائي علاج جذور' },
      { id: 'den_2', name: 'د. أحمد فتحي', title: 'أخصائي تركيبات' },
      { id: 'den_3', name: 'د. مريم الشاذلي', title: 'أخصائي تقويم' },
      { id: 'den_4', name: 'د. كريم منصور', title: 'جراحة الفم والأسنان' },
    ],
    staff: [
      { id: 'stf_1', name: 'أم هدى', role: 'استقبال' },
      { id: 'stf_2', name: 'نرمين سامي', role: 'استقبال' },
      { id: 'stf_3', name: 'أستاذ طارق', role: 'محاسب' },
    ],
    procedures: [
      { id: 'pr_1', name: 'كشف وتشخيص', price: 200, cat: 'تشخيص' },
      { id: 'pr_2', name: 'أشعة بانوراما', price: 300, cat: 'تشخيص' },
      { id: 'pr_3', name: 'حشو تجميلي (كومبوزيت)', price: 850, cat: 'علاج تحفظي' },
      { id: 'pr_4', name: 'حشو أملغم', price: 450, cat: 'علاج تحفظي' },
      { id: 'pr_5', name: 'علاج عصب (جلسة)', price: 1900, cat: 'علاج جذور' },
      { id: 'pr_6', name: 'حشو عصب — جلسة متابعة', price: 750, cat: 'علاج جذور' },
      { id: 'pr_7', name: 'خلع بسيط', price: 400, cat: 'جراحة' },
      { id: 'pr_8', name: 'خلع ضرس عقل', price: 1400, cat: 'جراحة' },
      { id: 'pr_9', name: 'تنظيف الجير وتلميع', price: 600, cat: 'علاج لثة' },
      { id: 'pr_10', name: 'تبييض بالليزر', price: 2800, cat: 'تجميل' },
      { id: 'pr_11', name: 'تاج زيركون', price: 3800, cat: 'تركيبات' },
      { id: 'pr_12', name: 'تركيبة متحركة كاملة', price: 6000, cat: 'تركيبات' },
      { id: 'pr_13', name: 'زراعة سن', price: 14000, cat: 'زراعة' },
      { id: 'pr_14', name: 'قسط تقويم (شهري)', price: 2200, cat: 'تقويم' },
      { id: 'pr_15', name: 'حشو وقائي للأطفال', price: 350, cat: 'أطفال' },
      { id: 'pr_16', name: 'جسر ثلاثي', price: 8500, cat: 'تركيبات' },
    ],
  };

  /* ---------- المرضى ---------- */

  const patients = [
    { id: 'pat_1', name: 'أحمد مصطفى كامل', phone: '01012345678', age: 34, gender: 'ذكر', notes: 'حساسية من البنسلين. يفضّل المواعيد بعد العصر.', createdAt: d(-420), firstVisit: d(-420), blood: 'O+', allergies: 'بنسلين', source: 'توصية مريض' },
    { id: 'pat_2', name: 'منى عبد الرحمن سيد', phone: '01123456789', age: 28, gender: 'أنثى', notes: 'تخاف من إبرة البنج — تحتاج وقت إضافي.', createdAt: d(-310), firstVisit: d(-310), blood: 'A+', allergies: 'لا يوجد', source: 'فيسبوك' },
    { id: 'pat_3', name: 'محمود السيد حسن', phone: '01234567890', age: 45, gender: 'ذكر', notes: 'مدخن، ضغط مرتفع. تحت متابعة د. سارة.', createdAt: d(-260), firstVisit: d(-260), blood: 'B+', allergies: 'لا يوجد', source: 'زيارة مباشرة' },
    { id: 'pat_4', name: 'ياسمين فؤاد إبراهيم', phone: '01098765432', age: 31, gender: 'أنثى', notes: '', createdAt: d(-190), firstVisit: d(-190), blood: 'O-', allergies: 'لا يوجد', source: 'إنستجرام' },
    { id: 'pat_5', name: 'عمر خالد عبد الله', phone: '01198765432', age: 22, gender: 'ذكر', notes: 'طالب في الجامعة، يفضّل المكالمة قبل الميعاد.', createdAt: d(-150), firstVisit: d(-150), blood: 'A+', allergies: 'لا يوجد', source: 'توصية مريض' },
    { id: 'pat_6', name: 'هبة الله سمير', phone: '01287654321', age: 39, gender: 'أنثى', notes: 'حامل في الشهر الخامس — لا أشعة.', createdAt: d(-120), firstVisit: d(-120), blood: 'AB+', allergies: 'لا يوجد', source: 'زيارة مباشرة' },
    { id: 'pat_7', name: 'كريم شوقي', phone: '01011122233', age: 26, gender: 'ذكر', notes: '', createdAt: d(-95), firstVisit: d(-95), blood: 'O+', allergies: 'لا يوجد', source: 'جوجل' },
    { id: 'pat_8', name: 'نورهان عادل', phone: '01122233344', age: 19, gender: 'أنثى', notes: 'تقويم أسنان — قسط شهري.', createdAt: d(-80), firstVisit: d(-80), blood: 'B+', allergies: 'لا يوجد', source: 'إنستجرام' },
    { id: 'pat_9', name: 'مصطفى كامل فتحي', phone: '01233344455', age: 52, gender: 'ذكر', notes: 'سكر نوع ٢ — يلتئم ببطء.', createdAt: d(-70), firstVisit: d(-70), blood: 'A+', allergies: 'لا يوجد', source: 'توصية مريض' },
    { id: 'pat_10', name: 'سلمى حسام الدين', phone: '01044455566', age: 35, gender: 'أنثى', notes: '', createdAt: d(-58), firstVisit: d(-58), blood: 'O+', allergies: 'لا يوجد', source: 'زيارة مباشرة' },
    { id: 'pat_11', name: 'طارق الجندي', phone: '01155566677', age: 41, gender: 'ذكر', notes: 'يحتاج تاج على الضرس 46.', createdAt: d(-44), firstVisit: d(-44), blood: 'B+', allergies: 'لا يوجد', source: 'جوجل' },
    { id: 'pat_12', name: 'دينا مجدي', phone: '01266677788', age: 30, gender: 'أنثى', notes: '', createdAt: d(-30), firstVisit: d(-30), blood: 'A-', allergies: 'لا يوجد', source: 'فيسبوك' },
    { id: 'pat_13', name: 'يوسف رامي', phone: '01077788899', age: 12, gender: 'ذكر', notes: 'يأتي مع والدته — حشو وقائي.', createdAt: d(-22), firstVisit: d(-22), blood: 'O+', allergies: 'لا يوجد', source: 'توصية مريض' },
    { id: 'pat_14', name: 'أميرة صبري', phone: '01188899900', age: 24, gender: 'أنثى', notes: '', createdAt: d(-14), firstVisit: d(-14), blood: 'B+', allergies: 'لا يوجد', source: 'إنستجرام' },
    { id: 'pat_15', name: 'حسين فتحي', phone: '01299900011', age: 60, gender: 'ذكر', notes: 'يستخدم مسيل دم — مراجعة قبل أي خلع.', createdAt: d(-9), firstVisit: d(-9), blood: 'A+', allergies: 'أسبرين', source: 'زيارة مباشرة' },
    { id: 'pat_16', name: 'رنا إبراهيم', phone: '01066655544', age: 33, gender: 'أنثى', notes: 'جديدة — كشف أول.', createdAt: d(-3), firstVisit: d(-3), blood: 'O+', allergies: 'لا يوجد', source: 'جوجل' },
  ];

  // توليد باقي الملفات حتى 150 مريض
  const usedNames = new Set(patients.map(p => p.name));
  for (let i = patients.length + 1; i <= 150; i++) {
    const female = r() > 0.5;
    const first = female ? FIRST_F[Math.floor(r() * FIRST_F.length)] : FIRST_M[Math.floor(r() * FIRST_M.length)];
    const family = FAMILY[Math.floor(r() * FAMILY.length)];
    let name = `${first} ${family}`;
    let guard = 0;
    while (usedNames.has(name) && guard++ < 40) name = `${first} ${family} ${FAMILY[Math.floor(r() * FAMILY.length)]}`;
    usedNames.add(name);
    const prefix = ['010', '011', '012', '015'][Math.floor(r() * 4)];
    let num = '';
    for (let k = 0; k < 8; k++) num += Math.floor(r() * 10);
    const age = 6 + Math.floor(r() * 62);
    const created = d(-Math.floor(r() * 500) - 5);
    patients.push({
      id: 'pat_' + i,
      name,
      phone: prefix + num,
      age,
      gender: female ? 'أنثى' : 'ذكر',
      notes: r() > 0.82 ? ['حساسية من البنسلين', 'ضغط مرتفع', 'سكر نوع ٢', 'يفضّل الصباح', 'يخاف من الحقن'][Math.floor(r() * 5)] : '',
      createdAt: created,
      firstVisit: created,
      blood: ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-'][Math.floor(r() * 6)],
      allergies: r() > 0.8 ? 'بنسلين' : 'لا يوجد',
      source: ['زيارة مباشرة', 'توصية مريض', 'فيسبوك', 'إنستجرام', 'جوجل'][Math.floor(r() * 5)],
    });
  }

  /* ---------- المواعيد ---------- */

  const appointments = [];
  const reasons = ['كشف', 'حشو', 'متابعة', 'تنظيف جير', 'علاج عصب', 'تركيب تاج', 'خلع', 'تقويم', 'تبييض', 'أشعة'];
  const takenSlots = new Set();
  let aptN = 0;

  function addAppt(patientIdx, date, time, status, dentistId, chair, reason, duration) {
    const key = date + '|' + time + '|' + dentistId;
    if (takenSlots.has(key)) return false;
    takenSlots.add(key);
    aptN++;
    appointments.push({
      id: 'apt_' + aptN,
      patientId: patients[patientIdx].id,
      date, time, duration: duration || 30,
      dentistId, chair, reason,
      status,
      createdAt: d(-7),
    });
    return true;
  }

  const todayPlan = [
    ['09:30', 'completed', 'den_1', 1, 'كشف ومتابعة', 30],
    ['10:15', 'completed', 'den_2', 2, 'تركيب تاج', 45],
    ['11:00', 'in_progress', 'den_1', 1, 'علاج عصب — ضرس 36', 60],
    ['11:30', 'arrived', 'den_3', 3, 'شد تقويم', 30],
    ['12:15', 'confirmed', 'den_2', 2, 'حشو تجميلي', 45],
    ['13:00', 'booked', 'den_4', 3, 'خلع ضرس عقل', 60],
    ['14:30', 'booked', 'den_1', 1, 'كشف أول', 30],
    ['16:00', 'confirmed', 'den_2', 2, 'تركيب تاج', 45],
    ['17:00', 'booked', 'den_3', 3, 'متابعة تقويم', 30],
    ['18:00', 'booked', 'den_1', 1, 'تنظيف جير', 45],
    ['19:00', 'cancelled', 'den_4', 3, 'كشف', 30],
    ['19:30', 'booked', 'den_2', 2, 'حشو', 30],
  ];
  todayPlan.forEach((row, i) => addAppt(i % 14, d(0), row[0], row[1], row[2], row[3], row[4], row[5]));

  // الأيام القادمة
  for (let day = 1; day <= 12; day++) {
    const count = 4 + Math.floor(r() * 5);
    for (let k = 0; k < count; k++) {
      const hour = 9 + Math.floor(r() * 11);
      const minute = r() > 0.5 ? '30' : '00';
      const time = String(hour).padStart(2, '0') + ':' + minute;
      const doc = clinic.dentists[Math.floor(r() * 4)].id;
      addAppt(Math.floor(r() * 60), d(day), time, r() > 0.75 ? 'confirmed' : 'booked', doc, 1 + Math.floor(r() * 3), reasons[Math.floor(r() * reasons.length)], [30, 45, 60][Math.floor(r() * 3)]);
    }
  }

  // الأيام السابقة
  for (let day = 1; day <= 26; day++) {
    const count = 2 + Math.floor(r() * 4);
    for (let k = 0; k < count; k++) {
      const hour = 9 + Math.floor(r() * 11);
      const minute = r() > 0.5 ? '30' : '00';
      const time = String(hour).padStart(2, '0') + ':' + minute;
      const doc = clinic.dentists[Math.floor(r() * 4)].id;
      const roll = r();
      const status = roll > 0.86 ? 'no_show' : roll > 0.8 ? 'cancelled' : 'completed';
      addAppt(Math.floor(r() * 150), d(-day), time, status, doc, 1 + Math.floor(r() * 3), reasons[Math.floor(r() * reasons.length)], [30, 45, 60][Math.floor(r() * 3)]);
    }
  }

  /* ---------- العلاجات ---------- */

  const treatments = [];
  let trtN = 0;
  const completed = appointments.filter(a => a.status === 'completed');
  completed.forEach((a, i) => {
    if (r() > 0.86) return;
    const pr = clinic.procedures[Math.floor(r() * clinic.procedures.length)];
    const tooth = pr.cat === 'تشخيص' ? null : String([11, 16, 21, 26, 36, 37, 46, 47, 24, 34][Math.floor(r() * 10)]);
    trtN++;
    treatments.push({
      id: 'trt_' + trtN,
      patientId: a.patientId,
      appointmentId: a.id,
      date: a.date,
      procedureId: pr.id,
      procedureName: pr.name,
      tooth,
      price: pr.price,
      notes: ['تم التخدير الموضعي، المريض تحمّل الجلسة جيداً.', 'بدون ملاحظات.', 'يحتاج جلسة متابعة.', 'التئام طبيعي.'][Math.floor(r() * 4)],
    });
  });

  /* ---------- الفواتير والمدفوعات ---------- */

  const invoices = [];
  const methods = ['كاش', 'فودافون كاش', 'انستاباي', 'فيزا / ماستر', 'تحويل بنكي'];
  let invN = 1000;

  treatments.forEach((tr, i) => {
    if (i % 3 === 2) return; // بعض العلاجات ضمن فاتورة مجمعة
    invN++;
    const total = tr.price;
    const roll = r();
    const paid = roll > 0.72 ? 0 : roll > 0.4 ? Math.round(total / 2 / 50) * 50 : total;
    invoices.push({
      id: 'inv_' + invN,
      number: 'INV-' + invN,
      patientId: tr.patientId,
      date: tr.date,
      items: [{ id: 'itm_' + invN, desc: tr.procedureName + (tr.tooth ? ' — سن ' + tr.tooth : ''), qty: 1, price: total, tooth: tr.tooth }],
      payments: paid > 0 ? [{ id: 'pay_' + invN, amount: paid, method: methods[Math.floor(r() * methods.length)], date: tr.date, note: '' }] : [],
      note: '',
    });
  });

  // فواتير خطط علاج (متعددة البنود)
  const plans = [
    { p: 9, items: [['علاج عصب — ضرس 36', 1900], ['حشو عصب — جلسة', 750], ['تاج زيركون — 36', 3800]], paid: 2500 },
    { p: 11, items: [['تاج زيركون — ضرس 46', 3800], ['أشعة بانوراما', 300]], paid: 2000 },
    { p: 8, items: [['قسط تقويم — نوفمبر', 2200]], paid: 2200 },
    { p: 8, items: [['قسط تقويم — ديسمبر', 2200]], paid: 0 },
    { p: 3, items: [['تنظيف الجير وتلميع', 600], ['حشو تجميلي — 26', 850]], paid: 600 },
    { p: 15, items: [['كشف وتشخيص', 200], ['أشعة بانوراما', 300], ['خلع ضرس عقل', 1400]], paid: 500 },
    { p: 6, items: [['تنظيف الجير وتلميع', 600]], paid: 600 },
    { p: 13, items: [['حشو وقائي — 54', 350], ['حشو وقائي — 64', 350]], paid: 700 },
  ];
  plans.forEach((pl, i) => {
    invN++;
    const total = pl.items.reduce((s, it) => s + it[1], 0);
    invoices.push({
      id: 'inv_' + invN,
      number: 'INV-' + invN,
      patientId: patients[pl.p - 1].id,
      date: d(-3 - i * 2),
      items: pl.items.map((it, k) => ({ id: 'itm_' + invN + '_' + k, desc: it[0], qty: 1, price: it[1], tooth: null })),
      payments: pl.paid ? [{ id: 'pay_' + invN, amount: pl.paid, method: methods[i % methods.length], date: d(-3 - i * 2), note: 'دفعة مقدمة' }] : [],
      note: pl.paid && pl.paid < total ? 'الباقي عند انتهاء الخطة.' : '',
    });
  });

  // مدفوعات النهاردة (لتحصيل اليوم)
  invoices.push({
    id: 'inv_1099', number: 'INV-1099', patientId: 'pat_1', date: d(0),
    items: [{ id: 'itm_1099', desc: 'كشف وتشخيص', qty: 1, price: 200, tooth: null }],
    payments: [{ id: 'pay_1099', amount: 200, method: 'كاش', date: d(0), note: '' }], note: '',
  });
  invoices.push({
    id: 'inv_1098', number: 'INV-1098', patientId: 'pat_2', date: d(0),
    items: [{ id: 'itm_1098', desc: 'حشو تجميلي — سن 11', qty: 1, price: 850, tooth: '11' }],
    payments: [{ id: 'pay_1098', amount: 500, method: 'فودافون كاش', date: d(0), note: 'دفعة أولى' }], note: '',
  });

  /* ---------- المتابعات ---------- */

  const recalls = [
    { id: 'rec_1', patientId: 'pat_9', dueDate: d(-2), type: 'متابعة', note: 'الجلسة الثالثة في علاج العصب — ضرس 36.', status: 'open', createdAt: d(-12) },
    { id: 'rec_2', patientId: 'pat_11', dueDate: d(0), type: 'تركيب', note: 'التاج جاهز من المعمل — يحتاج ميعاد تركيب.', status: 'open', createdAt: d(-6) },
    { id: 'rec_3', patientId: 'pat_1', dueDate: d(0), type: 'متابعة', note: 'حشو 26 — أكد الميعاد.', status: 'open', createdAt: d(0) },
    { id: 'rec_4', patientId: 'pat_3', dueDate: d(2), type: 'متابعة', note: 'الجلسة الأخيرة في علاج العصب.', status: 'open', createdAt: d(-3) },
    { id: 'rec_5', patientId: 'pat_2', dueDate: d(4), type: 'تنظيف دوري', note: 'مر عليها 6 شهور من آخر تنظيف جير.', status: 'open', createdAt: d(-30) },
    { id: 'rec_6', patientId: 'pat_8', dueDate: d(3), type: 'تقويم', note: 'شد التقويم الشهري.', status: 'open', createdAt: d(-2) },
    { id: 'rec_7', patientId: 'pat_6', dueDate: d(9), type: 'تنظيف دوري', note: 'تنظيف جير بعد الولادة.', status: 'open', createdAt: d(-1) },
    { id: 'rec_8', patientId: 'pat_5', dueDate: d(-6), type: 'متابعة', note: 'لم يحضر الكشف — يعاد الاتصال.', status: 'open', createdAt: d(-20) },
    { id: 'rec_9', patientId: 'pat_4', dueDate: d(12), type: 'متابعة', note: 'متابعة تبييض بعد أسبوعين.', status: 'open', createdAt: d(-4) },
    { id: 'rec_10', patientId: 'pat_12', dueDate: d(6), type: 'تنظيف دوري', note: 'تذكير بالتنظيف الدوري.', status: 'open', createdAt: d(-8) },
  ];

  /* ---------- المخزون ---------- */

  const inventory = [
    { id: 'prd_1', name: 'قفازات لاتكس مقاس M', sku: 'GLV-M-100', category: 'مستهلكات', unit: 'علبة 100', qty: 42, minQty: 15, purchasePrice: 180, sellPrice: 0, supplier: 'الشركة المصرية للمستلزمات الطبية', expiry: d(420) },
    { id: 'prd_2', name: 'بنج موضعي أرتيكايين', sku: 'ANS-ART-50', category: 'أدوية', unit: 'علبة 50 أمبول', qty: 6, minQty: 10, purchasePrice: 1250, sellPrice: 0, supplier: 'ابن سينا فارما', expiry: d(48) },
    { id: 'prd_3', name: 'كومبوزيت تجميلي A2', sku: 'CMP-A2-4G', category: 'حشوات', unit: 'سرنجة 4 جم', qty: 18, minQty: 8, purchasePrice: 950, sellPrice: 0, supplier: 'دنتال مصر', expiry: d(210) },
    { id: 'prd_4', name: 'مادة حشو عصب (جوتا بركا)', sku: 'RCT-GP-60', category: 'علاج جذور', unit: 'علبة', qty: 9, minQty: 5, purchasePrice: 640, sellPrice: 0, supplier: 'دنتال مصر', expiry: d(300) },
    { id: 'prd_5', name: 'أقنعة وجه للاستخدام الواحد', sku: 'MSK-50', category: 'مستهلكات', unit: 'علبة 50', qty: 3, minQty: 12, purchasePrice: 95, sellPrice: 0, supplier: 'الشركة المصرية للمستلزمات الطبية', expiry: d(600) },
    { id: 'prd_6', name: 'إبر تخدير 27G', sku: 'NDL-27G-100', category: 'مستهلكات', unit: 'علبة 100', qty: 25, minQty: 10, purchasePrice: 210, sellPrice: 0, supplier: 'ابن سينا فارما', expiry: d(365) },
    { id: 'prd_7', name: 'محلول مطهر كلورهيكسيدين', sku: 'CHX-1L', category: 'تعقيم', unit: 'لتر', qty: 12, minQty: 6, purchasePrice: 320, sellPrice: 0, supplier: 'ميديكال كير', expiry: d(35) },
    { id: 'prd_8', name: 'أكياس تعقيم أدوات', sku: 'STL-PCH-200', category: 'تعقيم', unit: 'علبة 200', qty: 34, minQty: 10, purchasePrice: 260, sellPrice: 0, supplier: 'ميديكال كير', expiry: d(720) },
    { id: 'prd_9', name: 'طبعات ألجينات', sku: 'ALG-500', category: 'تركيبات', unit: 'عبوة 500 جم', qty: 7, minQty: 4, purchasePrice: 480, sellPrice: 0, supplier: 'دنتال مصر', expiry: d(150) },
    { id: 'prd_10', name: 'أقفال تقويم معدنية', sku: 'ORT-BRK-20', category: 'تقويم', unit: 'علبة 20', qty: 4, minQty: 6, purchasePrice: 1100, sellPrice: 0, supplier: 'أورثو سنتر', expiry: d(900) },
    { id: 'prd_11', name: 'أسلاك تقويم نيوكليوم', sku: 'ORT-WR-10', category: 'تقويم', unit: 'علبة 10', qty: 11, minQty: 5, purchasePrice: 700, sellPrice: 0, supplier: 'أورثو سنتر', expiry: d(800) },
    { id: 'prd_12', name: 'تبييض — جل كرباميد 35%', sku: 'WHT-CP35', category: 'تجميل', unit: 'سرنجة', qty: 2, minQty: 5, purchasePrice: 1400, sellPrice: 0, supplier: 'دنتال مصر', expiry: d(70) },
    { id: 'prd_13', name: 'شاش طبي معقم', sku: 'GAU-100', category: 'مستهلكات', unit: 'علبة 100', qty: 20, minQty: 8, purchasePrice: 140, sellPrice: 0, supplier: 'الشركة المصرية للمستلزمات الطبية', expiry: d(500) },
    { id: 'prd_14', name: 'مادة تبييض الأسنان المنزلية', sku: 'WHT-HOME', category: 'تجميل', unit: 'طقم', qty: 0, minQty: 4, purchasePrice: 900, sellPrice: 1500, supplier: 'دنتال مصر', expiry: d(240) },
  ].map(x => ({ ...x, updatedAt: d(-5) }));

  /* ---------- شجرة الأسنان ---------- */

  const charts = {
    pat_1: {
      '16': { condition: 'caries', surfaces: ['O'], note: 'تسوس سطحي — يحتاج حشو تجميلي.', updatedAt: d(-6) },
      '26': { condition: 'caries', surfaces: ['M', 'O'], note: 'تسوس متوسط، حساسية للبارد.', updatedAt: d(-6) },
      '36': { condition: 'filled', surfaces: ['O'], note: 'حشو كومبوزيت قديم بحالة جيدة.', updatedAt: d(-120) },
      '46': { condition: 'crown', surfaces: [], note: 'تاج زيركون تم تركيبه 2024.', updatedAt: d(-300) },
      '38': { condition: 'missing', surfaces: [], note: 'مفقود منذ الطفولة.', updatedAt: d(-300) },
    },
    pat_3: {
      '36': { condition: 'rct', surfaces: [], note: 'علاج عصب جلسة ثانية — 3 قنوات.', updatedAt: d(-3) },
      '37': { condition: 'caries', surfaces: ['D'], note: 'تسوس عميق يحتاج تقييم.', updatedAt: d(-3) },
      '47': { condition: 'watch', surfaces: [], note: 'تحت الملاحظة — لا تدخل الآن.', updatedAt: d(-20) },
    },
    pat_11: {
      '46': { condition: 'crown', surfaces: [], note: 'تاج زيركون تحت التنفيذ.', updatedAt: d(-20) },
      '45': { condition: 'extracted', surfaces: [], note: 'خُلع في 2025.', updatedAt: d(-200) },
    },
    pat_9: {
      '36': { condition: 'rct', surfaces: [], note: 'علاج عصب — جلسة أولى.', updatedAt: d(-12) },
      '35': { condition: 'filled', surfaces: ['O'], note: '', updatedAt: d(-200) },
      '16': { condition: 'fracture', surfaces: [], note: 'كسر في الحافة — يحتاج تاج.', updatedAt: d(-12) },
    },
    pat_8: {
      '11': { condition: 'filled', surfaces: ['M'], note: '', updatedAt: d(-60) },
      '21': { condition: 'filled', surfaces: ['M'], note: '', updatedAt: d(-60) },
    },
    pat_15: {
      '48': { condition: 'implant', surfaces: [], note: 'زراعة 2023 — متابعة سنوية.', updatedAt: d(-400) },
      '47': { condition: 'crown', surfaces: [], note: '', updatedAt: d(-380) },
    },
  };

  return {
    version: 2,
    seededAt: new Date().toISOString(),
    clinic,
    patients,
    appointments,
    treatments,
    invoices,
    recalls,
    inventory,
    inventoryMoves: [],
    charts,
  };
}
