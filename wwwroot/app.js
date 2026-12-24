
/* runtime shim: the design artifact used a rendering tunnel; we set DOM directly */
window.__tunnel = {
  setInnerHTML: function(el, html){ if(!el) return; el.innerHTML = html; },
  setAttr: function(el, name, val){ if(!el) return; if(val===null||val===undefined) el.removeAttribute(name); else el.setAttribute(name, val); },
  setStyle: function(el, prop, val){ if(!el) return; el.style[prop] = val; }
};

var ICONS = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  banknote: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8M16 12H8M13 16H8"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M1 12h4M19 12h4M4.2 19.8 7 17M17 7l2.8-2.8"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  tooth: '<path d="M12 5.5c-1.5-1.8-4-2.6-6-1.6C3.6 5.1 3 8 3.8 10.6c.7 2.2 1.1 4.6 1.4 7 .2 1.7.6 3.9 2 3.9 1.6 0 1.5-2.6 2.1-4.2.4-1.1 1.3-1.8 2.7-1.8s2.3.7 2.7 1.8c.6 1.6.5 4.2 2.1 4.2 1.4 0 1.8-2.2 2-3.9.3-2.4.7-4.8 1.4-7 .8-2.6.2-5.5-2.2-6.7-2-1-4.5-.2-6 1.6Z"/>',
  armchair: '<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0Z"/><path d="M5 18v2M19 18v2"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  trending: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3h12v6M6 18h12v3H6z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  steth: '<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  play: '<path d="M6 4.5v15l13-7.5Z"/>',
  usercheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  arrow: '<path d="m12 19-7-7 7-7M19 12H5"/>',
  minus: '<path d="M5 12h14"/>',
  swap: '<path d="m17 3 4 4-4 4"/><path d="M21 7H9"/><path d="m7 21-4-4 4-4"/><path d="M3 17h12"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'
};
function ic(n) {
  return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || "") + '</svg>';
}
function markSVG(c) {
  return '<svg class="mark" viewBox="82 25 156 165" aria-hidden="true"><g><path fill="' + c + '" d="M82 44 L112 25 L238 112 L238 142 L210 161 L82 74 Z"/><path fill="' + c + '" d="M82 92 L112 112 L112 171 L82 190 Z"/><path fill="' + c + '" d="M210 62 L238 43 L238 132 L210 113 Z"/><path d="M128 123 L190 165 L128 165 Z" fill="#21C5E8"/></g></svg>';
}
var S = {
  lang: "ar",
  screen: "dashboard",
  period: "week",
  dentition: "permanent",
  tooth: 26,
  tab: "overview",
  calFilter: "all",
  dashFilter: "all",
  drawerId: null,
  counted: false,
  apptView: "day",
  apptDate: "2026-12-22",
  apptChair: "all",
  apptDoc: "all",
  apptStatus: "all",
  apptQuery: "",
  booking: null,
  bookError: "",
  bookListOpen: false,
  bookActive: -1,
  bookMatches: [],
  pfTab: "overview",
  pfTooth: 26,
  pfHighlight: "",
  pfDrawer: null,
  pfNotes: null,
  pfPlanExtra: [],
  txTab: "treatments",
  txCat: "all",
  txQuery: "",
  txInvFilter: "all",
  txInvQuery: "",
  txDrawer: null,
  txCreateSel: {},
  stTab: "stock",
  stQuery: "",
  stFilter: "all",
  stDrawer: null,
  repPeriod: "month"
};
var T = {
  ar: {
    screens: {
      dashboard: "لوحة التحكم",
      appointments: "المواعيد",
      patient: "ملف المريض",
      treatments: "العلاجات والفواتير",
      stock: "المخزون والتقارير"
    },
    clinic: "عيادات نوفنترا لطب الأسنان",
    branch: "فرع مدينة نصر",
    date: "الثلاثاء 22 ديسمبر 2026",
    goodEvening: "مساء الخير، دكتور أحمد",
    todaySummary: "إليك ملخص أداء العيادة اليوم.",
    egp: "ج.م",
    chair: "كرسي",
    waitingNow: "في الانتظار الآن",
    inChair: "على الكرسي الآن",
    apptsToday: "مواعيد اليوم",
    completedVisits: "زيارات مكتملة",
    revenueToday: "إيراد اليوم (محصّل)",
    outstanding: "أرصدة مستحقة",
    newPatients: "مرضى جدد هذا الشهر",
    vsYesterday: "مقارنة بأمس",
    vsLastMonth: "مقارنة بالشهر الماضي",
    scheduleToday: "جدول اليوم",
    revenue: "الإيراد",
    quickActions: "إجراءات سريعة",
    registerPatient: "تسجيل مريض",
    bookAppt: "حجز موعد",
    createInvoice: "إنشاء فاتورة",
    registerPayment: "تسجيل دفعة",
    status: {
      scheduled: "مجدول",
      confirmed: "مؤكد",
      waiting: "منتظر",
      progress: "جارٍ الآن",
      completed: "مكتمل",
      cancelled: "ملغي",
      noshow: "لم يحضر"
    },
    searchPh: "ابحث عن مريض، فاتورة، موعد…",
    all: "الكل",
    queue: "قائمة الانتظار",
    alerts: "تنبيهات",
    lowStock: "مخزون منخفض: بنج موضعي — متبقي 6 أمبولات",
    followUps: "متابعات مستحقة اليوم: 3 مرضى",
    unpaidInv: "فواتير غير مسددة بالكامل: 5",
    periods: {
      day: "يوم",
      week: "أسبوع",
      month: "شهر",
      year: "سنة"
    },
    revCompare: "الإيراد مقابل الفترة السابقة",
    current: "الفترة الحالية",
    previous: "الفترة السابقة",
    topProcedures: "أكثر الإجراءات",
    byDoctor: "الإيراد حسب الطبيب",
    occupancy: "إشغال الكراسي اليوم",
    newVsReturn: "مرضى جدد مقابل عائدين",
    newP: "جدد",
    returnP: "عائدون",
    patientFile: "ملف المريض",
    medicalAlert: "تنبيه طبي",
    allergy: "حساسية من البنسلين — موثقة في التاريخ المرضي",
    age: "العمر",
    years: "سنة",
    phone: "الهاتف",
    blood: "فصيلة الدم",
    lastVisit: "آخر زيارة",
    nextAppt: "الموعد القادم",
    totalTreatment: "إجمالي تكلفة العلاج",
    totalPaid: "المدفوع",
    balanceDue: "المتبقي",
    activePlan: "خطة العلاج النشطة",
    timeline: "الخط الزمني",
    tabs: {
      overview: "نظرة عامة",
      history: "التاريخ المرضي",
      chart: "مخطط الأسنان",
      plan: "خطة العلاج",
      appts: "المواعيد",
      invoices: "الفواتير"
    },
    planStates: {
      done: "مكتمل",
      now: "جارٍ",
      approved: "معتمد",
      proposed: "مقترح"
    },
    dentalChart: "مخطط الأسنان (Odontogram)",
    permanent: "أسنان دائمة",
    primary: "أسنان لبنية",
    upperJaw: "الفك العلوي",
    lowerJaw: "الفك السفلي",
    rightSide: "يمين المريض",
    leftSide: "يسار المريض",
    tooth: "سن",
    condition: "الحالة",
    diagnosis: "التشخيص",
    planned: "العلاج المخطط",
    surfaces: "الأسطح — اضغط للتبديل",
    surfaceHint: "اضغط على سطح للتبديل: سليم ← تسوس ← حشو.",
    conds: {
      healthy: "سليم",
      caries: "تسوس",
      filling: "حشو",
      crown: "تركيبة",
      root: "علاج جذور",
      implant: "زراعة",
      missing: "مفقود",
      watch: "ملاحظة",
      fracture: "كسر"
    },
    calendarTitle: "تقويم المواعيد",
    today: "اليوم",
    weekView: "أسبوع",
    dayView: "يوم",
    invoice: "فاتورة",
    invoiceNo: "رقم الفاتورة",
    issued: "تاريخ الإصدار",
    due: "الاستحقاق",
    item: "البند",
    toothRef: "السن",
    qty: "الكمية",
    amount: "المبلغ",
    subtotal: "الإجمالي الفرعي",
    discount: "خصم",
    grandTotal: "الإجمالي",
    paid: "المدفوع",
    remaining: "المتبقي",
    partiallyPaid: "مدفوعة جزئياً",
    payCash: "نقدي",
    payCard: "بطاقة",
    payTransfer: "تحويل بنكي",
    paymentHistory: "سجل المدفوعات",
    print: "طباعة",
    downloadPdf: "تنزيل PDF",
    recordPayment: "تسجيل دفعة",
    mockNote: "تم استلام الطلب — سيظهر في سجل العيادة.",
    savedDemo: "تم تحديث ملف المريض.",
    cashDrawer: "خزينة اليوم",
    cashIn: "محصّل نقدي",
    cardIn: "محصّل بطاقة",
    expensesToday: "مصروفات اليوم",
    nextUp: "التالي على كل كرسي",
    dayProgress: "تقدم اليوم",
    ofAppts: "من مواعيد اليوم مكتملة",
    whyTitle: "ليه الاتجاه ده؟",
    tradeTitle: "المقايضة الصريحة",
    palettePh: "ابحث عن مريض أو إجراء سريع…",
    noResults: "لا نتائج مطابقة.",
    rationaleTag: "اتجاه 05 — اختياري ولماذا"
  },
  en: {
    screens: {
      dashboard: "Dashboard",
      appointments: "Appointments",
      patient: "Patient file",
      treatments: "Treatments & invoices",
      stock: "Inventory & reports"
    },
    clinic: "NOVENTRA Dental Clinics",
    branch: "Nasr City branch",
    date: "Tuesday, 22 December 2026",
    goodEvening: "Good evening, Dr. Ahmed",
    todaySummary: "Here is today's clinic summary.",
    egp: "EGP",
    chair: "Chair",
    waitingNow: "Waiting now",
    inChair: "In the chair now",
    apptsToday: "Today's appointments",
    completedVisits: "Completed visits",
    revenueToday: "Today's revenue (collected)",
    outstanding: "Outstanding balances",
    newPatients: "New patients this month",
    vsYesterday: "vs yesterday",
    vsLastMonth: "vs last month",
    scheduleToday: "Today's schedule",
    revenue: "Revenue",
    quickActions: "Quick actions",
    registerPatient: "Register patient",
    bookAppt: "Book appointment",
    createInvoice: "Create invoice",
    registerPayment: "Register payment",
    status: {
      scheduled: "Scheduled",
      confirmed: "Confirmed",
      waiting: "Waiting",
      progress: "In progress",
      completed: "Completed",
      cancelled: "Cancelled",
      noshow: "No show"
    },
    searchPh: "Search patient, invoice, appointment…",
    all: "All",
    queue: "Waiting queue",
    alerts: "Alerts",
    lowStock: "Low stock: local anaesthetic — 6 cartridges left",
    followUps: "Follow-ups due today: 3 patients",
    unpaidInv: "Partially unpaid invoices: 5",
    periods: {
      day: "Day",
      week: "Week",
      month: "Month",
      year: "Year"
    },
    revCompare: "Revenue vs previous period",
    current: "Current period",
    previous: "Previous period",
    topProcedures: "Most common procedures",
    byDoctor: "Revenue by doctor",
    occupancy: "Chair occupancy today",
    newVsReturn: "New vs returning patients",
    newP: "New",
    returnP: "Returning",
    patientFile: "Patient profile",
    medicalAlert: "Medical alert",
    allergy: "Penicillin allergy — documented in medical history",
    age: "Age",
    years: "years",
    phone: "Phone",
    blood: "Blood group",
    lastVisit: "Last visit",
    nextAppt: "Next appointment",
    totalTreatment: "Total treatment cost",
    totalPaid: "Paid",
    balanceDue: "Outstanding",
    activePlan: "Active treatment plan",
    timeline: "Timeline",
    tabs: {
      overview: "Overview",
      history: "Medical history",
      chart: "Dental chart",
      plan: "Treatment plan",
      appts: "Appointments",
      invoices: "Invoices"
    },
    planStates: {
      done: "Completed",
      now: "In progress",
      approved: "Approved",
      proposed: "Proposed"
    },
    dentalChart: "Dental chart (odontogram)",
    permanent: "Permanent",
    primary: "Primary",
    upperJaw: "Upper jaw",
    lowerJaw: "Lower jaw",
    rightSide: "Patient right",
    leftSide: "Patient left",
    tooth: "Tooth",
    condition: "Condition",
    diagnosis: "Diagnosis",
    planned: "Planned treatment",
    surfaces: "Surfaces — click to cycle",
    surfaceHint: "Click a surface to cycle: healthy → caries → filling.",
    conds: {
      healthy: "Healthy",
      caries: "Caries",
      filling: "Filling",
      crown: "Crown",
      root: "Root canal",
      implant: "Implant",
      missing: "Missing",
      watch: "Watch",
      fracture: "Fracture"
    },
    calendarTitle: "Appointment calendar",
    today: "Today",
    weekView: "Week",
    dayView: "Day",
    invoice: "Invoice",
    invoiceNo: "Invoice no.",
    issued: "Issued",
    due: "Due",
    item: "Item",
    toothRef: "Tooth",
    qty: "Qty",
    amount: "Amount",
    subtotal: "Subtotal",
    discount: "Discount",
    grandTotal: "Total",
    paid: "Paid",
    remaining: "Remaining",
    partiallyPaid: "Partially paid",
    payCash: "Cash",
    payCard: "Card",
    payTransfer: "Bank transfer",
    paymentHistory: "Payment history",
    print: "Print",
    downloadPdf: "Download PDF",
    recordPayment: "Record payment",
    mockNote: "Request received — it will appear in the clinic log.",
    savedDemo: "Patient file updated.",
    cashDrawer: "Today's cash drawer",
    cashIn: "Cash collected",
    cardIn: "Card collected",
    expensesToday: "Today's expenses",
    nextUp: "Next on each chair",
    dayProgress: "Day progress",
    ofAppts: "of today's appointments completed",
    whyTitle: "Why this direction?",
    tradeTitle: "The honest trade-off",
    palettePh: "Search a patient or quick action…",
    noResults: "No matches.",
    rationaleTag: "DIRECTION 05 — MY CALL, AND WHY"
  }
};
function t(k) {
  return T[S.lang][k];
}
function L(ar, en) {
  return S.lang === "ar" ? ar : en;
}
function money(n) {
  return '<span class="num">' + n.toLocaleString("en-US") + '</span>';
}
function moneyE(n) {
  return money(n) + ' <small>' + t("egp") + '</small>';
}
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
}
var DOCTORS = [{
  id: 1,
  ar: "د. أحمد الشريف",
  en: "Dr. Ahmed El-Sherif",
  specAr: "زراعة وتركيبات",
  specEn: "Implants & prosthetics",
  chair: 1
}, {
  id: 2,
  ar: "د. سارة منصور",
  en: "Dr. Sara Mansour",
  specAr: "تقويم",
  specEn: "Orthodontics",
  chair: 2
}, {
  id: 3,
  ar: "د. كريم عادل",
  en: "Dr. Karim Adel",
  specAr: "علاج جذور",
  specEn: "Endodontics",
  chair: 3
}, {
  id: 4,
  ar: "د. ندى حسام",
  en: "Dr. Nada Hossam",
  specAr: "طب أسنان أطفال",
  specEn: "Paediatric dentistry",
  chair: null
}];
function doc(id) {
  return DOCTORS.filter(function (d) {
    return d.id === id;
  })[0];
}
function docName(id) {
  var d = doc(id);
  return S.lang === "ar" ? d.ar : d.en;
}
var PROC = {
  check: {
    ar: "كشف وتشخيص",
    en: "Examination",
    price: 300
  },
  clean: {
    ar: "تنظيف وتلميع",
    en: "Scaling & polish",
    price: 600
  },
  fill: {
    ar: "حشو تجميلي",
    en: "Composite filling",
    price: 900
  },
  root: {
    ar: "علاج جذور",
    en: "Root canal treatment",
    price: 2500
  },
  crown: {
    ar: "تركيبة زيركون",
    en: "Zirconia crown",
    price: 4500
  },
  implant: {
    ar: "زراعة سن",
    en: "Dental implant",
    price: 12000
  },
  ortho: {
    ar: "جلسة تقويم",
    en: "Orthodontic session",
    price: 800
  },
  extract: {
    ar: "خلع",
    en: "Extraction",
    price: 700
  },
  whiten: {
    ar: "تبييض",
    en: "Whitening",
    price: 1800
  },
  xray: {
    ar: "أشعة بانوراما",
    en: "Panoramic X-ray",
    price: 250
  }
};
function procName(k) {
  return S.lang === "ar" ? PROC[k].ar : PROC[k].en;
}
var APPTS = [{
  time: "10:00",
  patientAr: "هدى إبراهيم",
  patientEn: "Hoda Ibrahim",
  doc: 2,
  proc: "ortho",
  chair: 2,
  status: "completed",
  paid: 800
}, {
  time: "10:30",
  patientAr: "محمود حسن",
  patientEn: "Mahmoud Hassan",
  doc: 1,
  proc: "clean",
  chair: 1,
  status: "completed",
  paid: 600
}, {
  time: "11:00",
  patientAr: "فاطمة الزهراء",
  patientEn: "Fatma El-Zahraa",
  doc: 3,
  proc: "fill",
  chair: 3,
  status: "completed",
  paid: 900
}, {
  time: "12:00",
  patientAr: "عمر فاروق",
  patientEn: "Omar Farouk",
  doc: 1,
  proc: "extract",
  chair: 1,
  status: "completed",
  paid: 700
}, {
  time: "13:00",
  patientAr: "يوسف ناصر",
  patientEn: "Youssef Nasser",
  doc: 3,
  proc: "root",
  chair: 3,
  status: "noshow",
  paid: 0
}, {
  time: "15:00",
  patientAr: "نورهان علي",
  patientEn: "Nourhan Ali",
  doc: 2,
  proc: "check",
  chair: 2,
  status: "completed",
  paid: 300
}, {
  time: "16:00",
  patientAr: "مريم سامي",
  patientEn: "Mariam Samy",
  doc: 1,
  proc: "crown",
  chair: 1,
  status: "progress",
  paid: 0,
  tooth: 26
}, {
  time: "16:30",
  patientAr: "كريم وليد",
  patientEn: "Karim Walid",
  doc: 3,
  proc: "fill",
  chair: 3,
  status: "waiting",
  paid: 0,
  tooth: 36
}, {
  time: "17:00",
  patientAr: "سارة خالد",
  patientEn: "Sara Khaled",
  doc: 2,
  proc: "ortho",
  chair: 2,
  status: "waiting",
  paid: 0
}, {
  time: "17:30",
  patientAr: "أحمد محمود",
  patientEn: "Ahmed Mahmoud",
  doc: 1,
  proc: "implant",
  chair: 1,
  status: "confirmed",
  paid: 0,
  tooth: 46
}, {
  time: "18:30",
  patientAr: "ليلى حسن",
  patientEn: "Laila Hassan",
  doc: 2,
  proc: "whiten",
  chair: 2,
  status: "confirmed",
  paid: 0
}, {
  time: "19:00",
  patientAr: "طارق سمير",
  patientEn: "Tarek Samir",
  doc: 3,
  proc: "check",
  chair: 3,
  status: "confirmed",
  paid: 0
}];
function patName(a) {
  return S.lang === "ar" ? a.patientAr : a.patientEn;
}
var MARIAM_PAYMENT_TODAY = 2000;
var METRICS = function () {
  var completed = APPTS.filter(function (a) {
    return a.status === "completed";
  });
  var collected = completed.reduce(function (s, a) {
    return s + a.paid;
  }, 0) + MARIAM_PAYMENT_TODAY;
  return {
    total: APPTS.length,
    waiting: APPTS.filter(function (a) {
      return a.status === "waiting";
    }).length,
    completed: completed.length,
    revenue: 900 + 600 + 800 + 700 + 300 + 2000 === collected ? collected : collected,
    outstanding: 3900 + 2500 + 1200 + 4500 + 800,
    newPatients: 18
  };
}();
var REV = {
  day: {
    labelsAr: ["10ص", "11ص", "12م", "1م", "3م", "4م"],
    labelsEn: ["10am", "11am", "12pm", "1pm", "3pm", "4pm"],
    cur: [800, 1500, 2200, 2200, 2500, 5300],
    prev: [600, 1100, 1700, 2100, 2400, 3100]
  },
  week: {
    labelsAr: ["الأربعاء", "الخميس", "السبت", "الأحد", "الاثنين", "اليوم"],
    labelsEn: ["Wed", "Thu", "Sat", "Sun", "Mon", "Today"],
    cur: [4200, 5100, 6800, 5900, 4700, 5300],
    prev: [3900, 4600, 5900, 5200, 4400, 4800]
  },
  month: {
    labelsAr: ["أسبوع 1", "أسبوع 2", "أسبوع 3", "أسبوع 4"],
    labelsEn: ["Week 1", "Week 2", "Week 3", "Week 4"],
    cur: [28400, 31900, 30200, 35600],
    prev: [25100, 27800, 26900, 30100]
  },
  year: {
    labelsAr: ["يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    labelsEn: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    cur: [98400, 104200, 112600, 108900, 121300, 126100],
    prev: [86100, 90400, 95800, 92700, 101500, 109800]
  }
};
METRICS.revenue = 5300;
var DB = function () {
  var seed = 20261222;
  function rng() {
    seed |= 0;
    seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  function pick(a) {
    return a[Math.floor(rng() * a.length)];
  }
  function pad(n, w) {
    n = String(n);
    while (n.length < (w || 2)) n = "0" + n;
    return n;
  }
  function phone() {
    return "+20 10" + pick([0, 1, 2, 5]) + " " + pad(Math.floor(rng() * 900) + 100, 3) + " " + pad(Math.floor(rng() * 9000) + 1000, 4);
  }
  var doctors = [{
    id: 1,
    ar: "د. أحمد الشريف",
    en: "Dr. Ahmed El-Sherif",
    specAr: "زراعة وتركيبات",
    specEn: "Implants & prosthetics",
    chair: 1
  }, {
    id: 2,
    ar: "د. سارة منصور",
    en: "Dr. Sara Mansour",
    specAr: "تقويم الأسنان",
    specEn: "Orthodontics",
    chair: 2
  }, {
    id: 3,
    ar: "د. كريم عادل",
    en: "Dr. Karim Adel",
    specAr: "علاج جذور",
    specEn: "Endodontics",
    chair: 3
  }, {
    id: 4,
    ar: "د. ندى حسام",
    en: "Dr. Nada Hossam",
    specAr: "طب أسنان أطفال",
    specEn: "Paediatric dentistry",
    chair: 4
  }, {
    id: 5,
    ar: "د. عمر الشاذلي",
    en: "Dr. Omar El-Shazly",
    specAr: "جراحة وجه وفكين",
    specEn: "Oral & maxillofacial surgery",
    chair: null
  }, {
    id: 6,
    ar: "د. هبة رضوان",
    en: "Dr. Heba Radwan",
    specAr: "علاج لثة",
    specEn: "Periodontics",
    chair: null
  }, {
    id: 7,
    ar: "د. مصطفى خليل",
    en: "Dr. Mostafa Khalil",
    specAr: "تركيبات متحركة",
    specEn: "Removable prosthodontics",
    chair: null
  }, {
    id: 8,
    ar: "د. رنا فؤاد",
    en: "Dr. Rana Fouad",
    specAr: "علاج تحفظي وتجميل",
    specEn: "Conservative & aesthetic",
    chair: null
  }, {
    id: 9,
    ar: "د. يوسف نعيم",
    en: "Dr. Youssef Naeem",
    specAr: "طب أسنان أطفال",
    specEn: "Paediatric dentistry",
    chair: null
  }, {
    id: 10,
    ar: "د. دينا سمير",
    en: "Dr. Dina Samir",
    specAr: "تقويم الأسنان",
    specEn: "Orthodontics",
    chair: null
  }, {
    id: 11,
    ar: "د. هشام بدوي",
    en: "Dr. Hesham Badawy",
    specAr: "علاج جذور",
    specEn: "Endodontics",
    chair: null
  }, {
    id: 12,
    ar: "د. منى الخطيب",
    en: "Dr. Mona El-Khatib",
    specAr: "طب أسنان عام",
    specEn: "General dentistry",
    chair: null
  }];
  doctors.forEach(function (d) {
    d.phone = phone();
  });
  var chairs = [{
    no: 1,
    labelAr: "زراعة وتركيبات"
  }, {
    no: 2,
    labelAr: "تقويم"
  }, {
    no: 3,
    labelAr: "علاج جذور"
  }, {
    no: 4,
    labelAr: "أطفال وطوارئ"
  }];
  var firstM = ["أحمد", "محمود", "محمد", "عمر", "يوسف", "كريم", "طارق", "حسن", "علي", "خالد", "عمرو", "مصطفى", "إبراهيم", "سامح", "وليد", "هشام", "أيمن", "شريف", "ماجد", "رامي"];
  var firstF = ["مريم", "سارة", "نورهان", "هبة", "دينا", "رنا", "منى", "هالة", "ريم", "نادية", "إيمان", "أسماء", "فاطمة", "هدى", "ليلى", "ياسمين", "دعاء", "شيماء", "آية", "نور"];
  var family = ["حسن", "محمود", "إبراهيم", "السيد", "عبد الرحمن", "الشاذلي", "منصور", "حسام", "عادل", "ناصر", "سمير", "خليل", "فؤاد", "رضوان", "النجار", "حمدي", "زكي", "عثمان", "سالم", "فرحات", "الخطيب", "بدوي", "شعبان", "رمضان", "عوض", "حبيب", "سليمان", "قاسم", "وهبة", "نعيم"];
  var bloods = ["O+", "A+", "B+", "AB+", "O-", "A-"];
  var allergies = ["بنسلين", "لاتكس", "مخدر موضعي — يحتاج تقييم", "أسبرين"];
  var patients = [],
    usedNames = {};
  function addPatient(ar, en, opts) {
    opts = opts || {};
    var i = patients.length;
    var p = {
      id: opts.id || "P-" + pad(i + 1 === 148 ? 181 : i + 1, 4),
      ar: ar,
      en: en || ar,
      age: opts.age || 6 + Math.floor(rng() * 72),
      phone: opts.phone || phone(),
      blood: opts.blood || pick(bloods),
      allergy: opts.allergy !== undefined ? opts.allergy : rng() < 0.12 ? pick(allergies) : null,
      registered: opts.registered || "2026-" + pad(1 + Math.floor(rng() * 11)) + "-" + pad(1 + Math.floor(rng() * 28))
    };
    patients.push(p);
    usedNames[ar] = 1;
    return p;
  }
  APPTS.forEach(function (a) {
    if (!usedNames[a.patientAr]) {
      if (a.patientAr === "مريم سامي") addPatient(a.patientAr, a.patientEn, {
        id: "P-0148",
        age: 34,
        phone: "+20 100 123 4567",
        blood: "O+",
        allergy: "بنسلين",
        registered: "2026-12-02"
      });else addPatient(a.patientAr, a.patientEn);
    }
  });
  var newThisMonth = 0;
  while (patients.length < 180) {
    var female = rng() < 0.52;
    var nm = pick(female ? firstF : firstM) + " " + pick(family);
    if (usedNames[nm]) continue;
    var reg = null;
    if (newThisMonth < 18) {
      reg = "2026-12-" + pad(1 + Math.floor(rng() * 21));
      newThisMonth++;
    }
    addPatient(nm, nm, reg ? {
      registered: reg
    } : null);
  }
  var procBag = ["check", "check", "clean", "clean", "fill", "fill", "fill", "root", "root", "crown", "ortho", "ortho", "extract", "whiten", "xray", "implant"];
  var toothProcs = {
    fill: 1,
    root: 1,
    crown: 1,
    implant: 1,
    extract: 1
  };
  var fdi = [11, 12, 13, 14, 15, 16, 17, 21, 22, 23, 24, 25, 26, 27, 31, 32, 33, 34, 35, 36, 37, 41, 42, 43, 44, 45, 46, 47];
  var slots = ["10:00", "10:45", "11:30", "12:15", "13:00", "15:00", "15:45", "16:30", "17:15", "18:00", "18:45", "19:30"];
  var durations = {
    check: 30,
    clean: 45,
    fill: 45,
    root: 60,
    crown: 60,
    implant: 90,
    ortho: 30,
    extract: 45,
    whiten: 60,
    xray: 20
  };
  var methods = ["cash", "cash", "card", "card", "transfer"];
  var appointments = [],
    seq = 0;
  function iso(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  var todayISO = "2026-12-22";
  for (var day = new Date(2026, 9, 1); day <= new Date(2026, 11, 31); day.setDate(day.getDate() + 1)) {
    if (day.getDay() === 5) continue;
    var dateISO = iso(day);
    if (dateISO === todayISO) continue;
    var count = 6 + (rng() < 0.6 ? Math.floor(rng() * 3) : 2 + Math.floor(rng() * 2));
    var daySlots = slots.slice();
    for (var k = 0; k < count; k++) {
      var si = Math.floor(rng() * daySlots.length),
        time = daySlots.splice(si, 1)[0];
      var chair = 1 + Math.floor(rng() * 4);
      var doctor = doctors[(Math.floor(day.getTime() / 86400000) + chair * 3 + k) % 12];
      var proc = pick(procBag),
        price = PROC[proc].price;
      var status,
        paid = 0,
        method = null;
      if (dateISO < todayISO) {
        var r = rng();
        status = r < 0.87 ? "completed" : r < 0.94 ? "noshow" : "cancelled";
      } else status = rng() < 0.7 ? "confirmed" : "scheduled";
      if (status === "completed") {
        var frac = proc === "implant" ? 0.4 : proc === "crown" ? 0.6 : rng() < 0.78 ? 1 : 0.5;
        paid = Math.round(price * frac / 50) * 50;
        method = pick(methods);
      }
      appointments.push({
        id: "A-" + pad(++seq, 4),
        date: dateISO,
        time: time,
        patientId: pick(patients).id,
        docId: doctor.id,
        proc: proc,
        tooth: toothProcs[proc] ? pick(fdi) : null,
        chair: chair,
        status: status,
        paid: paid,
        method: method,
        duration: durations[proc]
      });
    }
  }
  var todayMethods = {
    completed: ["card", "cash", "card", "cash", "transfer"],
    mi: 0
  };
  APPTS.forEach(function (a) {
    var p = patients.filter(function (x) {
      return x.ar === a.patientAr;
    })[0];
    var method = null;
    if (a.status === "completed") method = todayMethods.completed[todayMethods.mi++];
    appointments.push({
      id: "A-" + pad(++seq, 4),
      date: todayISO,
      time: a.time,
      patientId: p.id,
      docId: a.doc,
      proc: a.proc,
      tooth: a.tooth || null,
      chair: a.chair,
      status: a.status,
      paid: a.paid,
      method: method,
      duration: durations[a.proc]
    });
  });
  appointments.sort(function (x, y) {
    return x.date + x.time < y.date + y.time ? -1 : 1;
  });
  return {
    doctors: doctors,
    chairs: chairs,
    patients: patients,
    appointments: appointments,
    todayISO: todayISO,
    extraPaymentToday: {
      amount: MARIAM_PAYMENT_TODAY,
      method: "cash",
      patientId: (window.__CUR || "P-0148")
    },
    outstanding: METRICS.outstanding,
    unpaidInvoices: 5
  };
}();
function dbPatient(id) {
  return DB.patients.filter(function (p) {
    return p.id === id;
  })[0];
}
function dbDoctor(id) {
  return DB.doctors.filter(function (d) {
    return d.id === id;
  })[0];
}
function dbOn(dateISO) {
  return DB.appointments.filter(function (a) {
    return a.date === dateISO;
  });
}
function dbCollected(dateISO) {
  var sum = dbOn(dateISO).reduce(function (s, a) {
    return s + (a.paid || 0);
  }, 0);
  if (dateISO === DB.todayISO) sum += DB.extraPaymentToday.amount + (DB.extraCollected || 0);
  return sum;
}
var PATIENT = {
  ar: "مريم سامي",
  en: "Mariam Samy",
  id: "P-0148",
  age: 34,
  phone: "0100 123 4567",
  blood: "O+",
  lastAr: "15 ديسمبر 2026",
  lastEn: "15 Dec 2026",
  nextAr: "اليوم 4:00 م — تركيبة سن 26",
  nextEn: "Today 4:00 pm — crown, tooth 26",
  total: 7900,
  paid: 4000
};
var PLAN = [{
  proc: "root",
  tooth: 26,
  state: "done",
  dateAr: "15 ديسمبر",
  dateEn: "15 Dec"
}, {
  proc: "crown",
  tooth: 26,
  state: "now",
  dateAr: "اليوم",
  dateEn: "Today"
}, {
  proc: "fill",
  tooth: 36,
  state: "approved",
  dateAr: "29 ديسمبر",
  dateEn: "29 Dec"
}];
var INVOICE = {
  no: "INV-2026-0148",
  issuedAr: "15 ديسمبر 2026",
  issuedEn: "15 Dec 2026",
  dueAr: "29 ديسمبر 2026",
  dueEn: "29 Dec 2026",
  items: [{
    proc: "root",
    tooth: 26,
    qty: 1
  }, {
    proc: "crown",
    tooth: 26,
    qty: 1
  }, {
    proc: "xray",
    tooth: null,
    qty: 1
  }],
  discount: 250,
  payments: [{
    dateAr: "15 ديسمبر",
    dateEn: "15 Dec",
    method: "card",
    amount: 2000
  }, {
    dateAr: "اليوم 22 ديسمبر",
    dateEn: "Today, 22 Dec",
    method: "cash",
    amount: 2000
  }]
};
function invTotals() {
  var sub = INVOICE.items.reduce(function (s, i) {
    return s + (i.price != null ? i.price : PROC[i.proc].price) * i.qty;
  }, 0);
  var total = sub - INVOICE.discount;
  var paid = INVOICE.payments.reduce(function (s, p) {
    return s + p.amount;
  }, 0);
  return {
    sub: sub,
    total: total,
    paid: paid,
    due: total - paid
  };
}
var TEETH = {
  26: {
    cond: "root",
    diagAr: "علاج جذور مكتمل — تركيبة زيركون قيد التنفيذ اليوم",
    diagEn: "Root canal completed — zirconia crown in progress today",
    planAr: "تركيبة زيركون (اليوم)",
    planEn: "Zirconia crown (today)"
  },
  36: {
    cond: "caries",
    diagAr: "تسوس سطحي إطباقي",
    diagEn: "Occlusal caries",
    planAr: "حشو تجميلي — 29 ديسمبر",
    planEn: "Composite filling — 29 Dec"
  },
  16: {
    cond: "filling",
    diagAr: "حشو قديم سليم",
    diagEn: "Sound existing filling",
    planAr: "متابعة دورية",
    planEn: "Routine review"
  },
  46: {
    cond: "missing",
    diagAr: "سن مفقود منذ 2024",
    diagEn: "Missing since 2024",
    planAr: "زراعة مقترحة — لم تُعتمد بعد",
    planEn: "Implant proposed — not yet approved"
  },
  11: {
    cond: "watch",
    diagAr: "تآكل بسيط في الحافة القاطعة",
    diagEn: "Minor incisal wear",
    planAr: "ملاحظة في الزيارة القادمة",
    planEn: "Review next visit"
  },
  24: {
    cond: "crown",
    diagAr: "تركيبة سابقة (2023) بحالة جيدة",
    diagEn: "Previous crown (2023), sound",
    planAr: "لا إجراء",
    planEn: "No action"
  },
  38: {
    cond: "fracture",
    diagAr: "كسر جزئي في حدبة",
    diagEn: "Partial cusp fracture",
    planAr: "تقييم في الزيارة القادمة",
    planEn: "Assess next visit"
  }
};
var SURFACES = {
  36: {
    O: "caries"
  },
  16: {
    O: "filling",
    M: "filling"
  },
  26: {
    O: "filling"
  }
};
function pill(st) {
  return '<span class="pill ' + st + '"><i></i>' + t("status")[st] + '</span>';
}
function initials(name) {
  var p = name.replace("د. ", "").replace("Dr. ", "").split(" ");
  return (p[0][0] || "") + (p[1] ? p[1][0] : "");
}
var AVCLS = ["", "cy", "su", "wa"];
function avatar(name, i) {
  return '<span class="avatar ' + AVCLS[i % 4] + '" aria-hidden="true">' + esc(initials(name)) + '</span>';
}
function mockBtn(cls, icon, label) {
  return '<button type="button" class="btn ' + cls + '" data-mock>' + (icon ? ic(icon) : "") + label + '</button>';
}
function photo(src, cls, altAr, altEn) {
  return '<figure class="ph ' + (cls || "") + '"><img src="assets/' + src + '" alt="' + L(altAr, altEn) + '" loading="lazy"></figure>';
}
var COND_FILL = {
  healthy: "#FFFFFF",
  caries: "#E45D67",
  filling: "#21C5E8",
  crown: "#E9A23B",
  root: "#101B35",
  implant: "#16A58A",
  missing: "#EEF1F5",
  watch: "#FFFFFF",
  fracture: "#FFFFFF"
};
function toothSVG(fdi, upper) {
  var pos = fdi % 10,
    cond = (TEETH[fdi] || {}).cond || "healthy",
    fill = COND_FILL[cond];
  var molar = pos >= 6,
    premolar = pos === 4 || pos === 5;
  var w = molar ? 30 : premolar ? 24 : 20;
  var crown, roots;
  if (molar) {
    crown = "M4 4 Q15 0 26 4 L25 16 Q15 20 5 16 Z";
    roots = '<path d="M8 17 L10 30 Q11 33 13 30 L14 19 M22 17 L20 30 Q19 33 17 30 L16 19" fill="' + fill + '" style="stroke:var(--navy)" stroke-width="1.4"/>';
  } else if (premolar || pos === 3) {
    crown = "M6 6 Q15 0 24 6 L23 16 Q15 20 7 16 Z";
    roots = '<path d="M11 18 L13.5 32 Q15 35 16.5 32 L19 18" fill="' + fill + '" style="stroke:var(--navy)" stroke-width="1.4"/>';
  } else {
    crown = "M7 4 Q15 1 23 4 L22 16 Q15 19 8 16 Z";
    roots = '<path d="M11 17 L13.5 31 Q15 34 16.5 31 L19 17" fill="' + fill + '" style="stroke:var(--navy)" stroke-width="1.4"/>';
  }
  var extra = "";
  if (cond === "missing") extra = '<path d="M6 6 L24 26 M24 6 L6 26" stroke="#7B879B" stroke-width="2" stroke-linecap="round"/>';
  if (cond === "watch") extra = '<circle cx="15" cy="10" r="3.4" fill="none" stroke="#E9A23B" stroke-width="2.2"/>';
  if (cond === "fracture") extra = '<path d="M10 3 L14 9 L11 13 L16 19" fill="none" stroke="#E45D67" stroke-width="2" stroke-linejoin="round"/>';
  if (cond === "implant") extra = '<path d="M10 20 h10 M11 24 h8 M12 28 h6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>';
  var dash = cond === "missing" ? ' stroke-dasharray="3 3"' : "";
  var inner = roots + '<path d="' + crown + '" fill="' + fill + '" style="stroke:var(--navy)" stroke-width="1.5"' + dash + '/>' + extra;
  var flip = upper ? "" : ' transform="translate(0 36) scale(1 -1)"';
  return '<svg viewBox="0 0 30 36" width="' + w + '" aria-hidden="true"><g' + flip + ">" + inner + "</g></svg>";
}
function teethRow(list, upper) {
  return '<div class="teeth' + (S.dentition === "primary" ? " primary" : "") + '">' + list.map(function (fdi) {
    var cond = (TEETH[fdi] || {}).cond || "healthy";
    return '<button type="button" class="tooth' + (S.tooth === fdi ? " sel" : "") + '" data-tooth="' + fdi + '" aria-pressed="' + (S.tooth === fdi) + '" aria-label="' + t("tooth") + " " + fdi + " — " + t("conds")[cond] + '">' + toothSVG(fdi, upper) + '<span class="tn">' + fdi + "</span></button>";
  }).join("") + "</div>";
}
function odontogram() {
  var up, low;
  if (S.dentition === "permanent") {
    up = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
    low = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
  } else {
    up = [55, 54, 53, 52, 51, 61, 62, 63, 64, 65];
    low = [85, 84, 83, 82, 81, 71, 72, 73, 74, 75];
  }
  var legend = ["healthy", "caries", "filling", "crown", "root", "implant", "missing", "watch"].map(function (c) {
    return '<span><span class="sw" style="background:' + COND_FILL[c] + '"></span>' + t("conds")[c] + "</span>";
  }).join("");
  return '<div class="odonto">' + '<div class="jaw-label"><span>' + t("rightSide") + " · " + t("upperJaw") + '</span><span>' + t("leftSide") + "</span></div>" + teethRow(up, true) + '<div class="midline"><span>FDI</span></div>' + teethRow(low, false) + '<div class="jaw-label" style="margin-top:8px"><span>' + t("rightSide") + " · " + t("lowerJaw") + '</span><span>' + t("leftSide") + "</span></div>" + '<div class="legend-conds">' + legend + "</div></div>";
}
function toothPanel() {
  var fdi = S.tooth,
    info = TEETH[fdi] || {
      cond: "healthy"
    };
  var surf = SURFACES[fdi] || {};
  function surfBtn(code, label) {
    var c = surf[code] || "";
    return '<button type="button" class="surf ' + c + '" data-surface="' + code + '" aria-label="Surface ' + code + '">' + label + "</button>";
  }
  var condBtns = Object.keys(t("conds")).map(function (c) {
    return '<button type="button" data-cond="' + c + '" class="' + (info.cond === c ? "on" : "") + '">' + t("conds")[c] + "</button>";
  }).join("");
  return '<aside class="tooth-panel"><h3><span class="big num">' + fdi + "</span> " + t("tooth") + " · FDI</h3>" + '<div class="kv" style="margin-top:10px"><span class="k">' + t("condition") + '</span><span class="v">' + t("conds")[info.cond] + "</span></div>" + '<div class="kv"><span class="k">' + t("diagnosis") + '</span><span class="v" style="max-width:62%">' + (S.lang === "ar" ? info.diagAr || "لا ملاحظات مسجلة" : info.diagEn || "No notes recorded") + "</span></div>" + '<div class="kv"><span class="k">' + t("planned") + '</span><span class="v" style="max-width:62%">' + (S.lang === "ar" ? info.planAr || "لا إجراء مخطط" : info.planEn || "No treatment planned") + "</span></div>" + '<p class="muted" style="font-size:12.5px;font-weight:700;margin:16px 0 0">' + t("surfaces") + "</p>" + '<div class="surfaces"><span class="surf empty"></span>' + surfBtn("B", "B") + '<span class="surf empty"></span>' + surfBtn("M", "M") + surfBtn("O", "O") + surfBtn("D", "D") + '<span class="surf empty"></span>' + surfBtn("L", "L") + '<span class="surf empty"></span></div>' + '<p class="muted" style="font-size:12px;line-height:1.7;font-weight:500;text-align:center;margin:4px 0 0">B · M · O · D · L</p>' + '<div class="cond-grid">' + condBtns + "</div>" + '<p class="muted" style="font-size:12px;line-height:1.7;font-weight:500;margin:14px 0 0">' + t("surfaceHint") + "</p></aside>";
}
function dentitionSeg() {
  return '<div class="seg-sm" role="group" aria-label="Dentition">' + '<button type="button" data-dent="permanent" aria-pressed="' + (S.dentition === "permanent") + '">' + t("permanent") + "</button>" + '<button type="button" data-dent="primary" aria-pressed="' + (S.dentition === "primary") + '">' + t("primary") + "</button></div>";
}
function chartBlock() {
  return '<div class="odonto-wrap"><div>' + odontogram() + "</div>" + toothPanel() + "</div>";
}
function calendarGrid() {
  var hours = ["10:00", "11:00", "12:00", "13:00", "15:00", "16:00", "17:00", "18:00", "19:00"];
  var head = '<div class="ch"></div>' + [1, 2, 3].map(function (c) {
    var d = DOCTORS.filter(function (x) {
      return x.chair === c;
    })[0];
    return '<div class="ch">' + t("chair") + ' <span class="num">' + c + "</span><small>" + docName(d.id) + "</small></div>";
  }).join("");
  var rows = hours.map(function (h) {
    var cells = [1, 2, 3].map(function (c) {
      var a = APPTS.filter(function (x) {
        return x.chair === c && x.time.slice(0, 2) === h.slice(0, 2);
      })[0];
      if (!a) return '<div class="cal-cell"></div>';
      var cls = a.status === "completed" ? "done" : a.status === "waiting" ? "wait" : a.status === "progress" ? "now" : "";
      return '<div class="cal-cell"><div class="cal-appt ' + cls + '"><div class="who">' + patName(a) + '</div>' + '<div><span class="num">' + a.time + "</span> · " + procName(a.proc) + (a.tooth ? ' · <span class="num">' + a.tooth + "</span>" : "") + "</div>" + pill(a.status) + "</div></div>";
    }).join("");
    return '<div class="hr num">' + h + "</div>" + cells;
  }).join("");
  return '<div class="cal-grid">' + head + rows + "</div>";
}
function invoiceDoc() {
  var tt = invTotals();
  var rows = INVOICE.items.map(function (i) {
    return "<tr><td><strong>" + procName(i.proc) + "</strong>" + (i.tooth ? '<div class="muted" style="font-size:12.5px">' + t("tooth") + ' <span class="num">' + i.tooth + "</span> · FDI</div>" : "") + '</td><td class="num" data-label="' + t("toothRef") + '">' + (i.tooth || "—") + '</td><td class="num" data-label="' + t("qty") + '">' + i.qty + '</td><td class="amt num" data-label="' + t("amount") + " (" + t("egp") + ')">' + (PROC[i.proc].price * i.qty).toLocaleString("en-US") + "</td></tr>";
  }).join("");
  var pays = INVOICE.payments.map(function (p) {
    return '<div class="kv"><span class="k">' + (S.lang === "ar" ? p.dateAr : p.dateEn) + " · " + (p.method === "cash" ? t("payCash") : t("payCard")) + '</span><span class="v num">' + p.amount.toLocaleString("en-US") + " " + t("egp") + "</span></div>";
  }).join("");
  return '<div class="inv-doc"><div class="inv-head"><div>' + '<div class="muted" style="font-size:12.5px;font-weight:700;letter-spacing:.08em">' + t("clinic") + " — " + t("branch") + "</div>" + '<div class="no" style="margin-top:6px">' + t("invoice") + ' <span class="num">' + INVOICE.no + "</span></div>" + '<div style="margin-top:8px">' + pill("waiting").replace(t("status").waiting, t("partiallyPaid")) + "</div></div>" + '<div style="text-align:end"><div class="muted" style="font-size:12.5px;font-weight:600">' + t("patientFile") + '</div>' + '<div style="font-weight:800;font-size:17px;margin-top:3px">' + (S.lang === "ar" ? PATIENT.ar : PATIENT.en) + '</div>' + '<div class="muted num" style="font-size:12.5px;font-weight:600">' + PATIENT.id + " · " + PATIENT.phone + "</div>" + '<div class="muted" style="font-size:12.5px;font-weight:600;margin-top:6px">' + t("issued") + ": " + (S.lang === "ar" ? INVOICE.issuedAr : INVOICE.issuedEn) + "<br>" + t("due") + ": " + (S.lang === "ar" ? INVOICE.dueAr : INVOICE.dueEn) + "</div></div></div>" + '<table class="inv"><thead><tr><th>' + t("item") + "</th><th>" + t("toothRef") + "</th><th>" + t("qty") + '</th><th class="amt">' + t("amount") + " (" + t("egp") + ')</th></tr></thead><tbody>' + rows + "</tbody></table>" + '<div class="inv-totals">' + '<div class="row"><span>' + t("subtotal") + '</span><span class="num">' + tt.sub.toLocaleString("en-US") + "</span></div>" + '<div class="row"><span>' + t("discount") + '</span><span class="num">−' + INVOICE.discount.toLocaleString("en-US") + "</span></div>" + '<div class="row grand"><span>' + t("grandTotal") + '</span><span class="num">' + tt.total.toLocaleString("en-US") + " " + t("egp") + "</span></div>" + '<div class="row"><span>' + t("paid") + '</span><span class="num">' + tt.paid.toLocaleString("en-US") + "</span></div>" + '<div class="row due"><span>' + t("remaining") + '</span><span class="num">' + tt.due.toLocaleString("en-US") + " " + t("egp") + "</span></div></div>" + '<h4 style="margin:26px 0 6px;font-size:14px">' + t("paymentHistory") + "</h4>" + pays + "</div>";
}
function planSteps() {
  return PLAN.map(function (s) {
    var icon = s.state === "done" ? ic("check") : s.state === "now" ? ic("clock") : ic("calendar");
    return '<div class="plan-step ' + (s.state === "done" ? "done" : s.state === "now" ? "now" : "") + '"><span class="st">' + icon + "</span>" + '<div><div class="tt">' + procName(s.proc) + ' — ' + t("tooth") + ' <span class="num">' + s.tooth + '</span></div>' + '<div class="dd">' + t("planStates")[s.state] + " · " + (S.lang === "ar" ? s.dateAr : s.dateEn) + "</div></div>" + '<div class="num" style="font-weight:800">' + PROC[s.proc].price.toLocaleString("en-US") + " " + t("egp") + "</div></div>";
  }).join("");
}
function timeline() {
  var items = S.lang === "ar" ? [["اليوم 22 ديسمبر", "تركيبة زيركون — سن 26", "جارية الآن على كرسي 1 مع د. أحمد الشريف. دفعة 2,000 ج.م سُجلت اليوم."], ["15 ديسمبر", "علاج جذور — سن 26", "اكتمل. صدرت فاتورة INV-2026-0148 ودُفع 2,000 ج.م بالبطاقة."], ["8 ديسمبر", "كشف وأشعة بانوراما", "تشخيص: تسوس عميق سن 26، تسوس سطحي سن 36. اعتُمدت خطة العلاج."], ["2 ديسمبر", "تسجيل المريضة", "أُنشئ الملف P-0148. حساسية بنسلين موثقة."]] : [["Today, 22 Dec", "Zirconia crown — tooth 26", "In progress now on Chair 1 with Dr. Ahmed El-Sherif. EGP 2,000 payment recorded today."], ["15 Dec", "Root canal — tooth 26", "Completed. Invoice INV-2026-0148 issued; EGP 2,000 paid by card."], ["8 Dec", "Examination & panoramic X-ray", "Diagnosis: deep caries tooth 26, occlusal caries tooth 36. Treatment plan approved."], ["2 Dec", "Patient registered", "Record P-0148 created. Penicillin allergy documented."]];
  return '<div class="timeline">' + items.map(function (i) {
    return '<div class="tl-item"><div class="when">' + i[0] + '</div><div class="what">' + i[1] + '</div><div class="det">' + i[2] + "</div></div>";
  }).join("") + "</div>";
}
function patientTabs() {
  return '<div class="tabs" role="tablist">' + Object.keys(t("tabs")).map(function (k) {
    return '<button type="button" role="tab" data-tab="' + k + '" class="' + (S.tab === k ? "on" : "") + '" aria-selected="' + (S.tab === k) + '">' + t("tabs")[k] + "</button>";
  }).join("") + "</div>";
}
function patientTabBody() {
  if (S.tab === "chart") return '<div style="margin-top:22px">' + chartBlock() + "</div>";
  if (S.tab === "plan") return '<div style="margin-top:10px">' + planSteps() + '<p class="muted" style="font-size:13px;font-weight:600;line-height:1.8;margin-top:14px">' + L("إجمالي الخطة مع الأشعة والخصم: ", "Plan total incl. X-ray and discount: ") + money(PATIENT.total) + " " + t("egp") + " · " + t("totalPaid") + ": " + money(PATIENT.paid) + " · " + t("balanceDue") + ": " + money(PATIENT.total - PATIENT.paid) + "</p></div>";
  if (S.tab === "invoices") return '<div style="margin-top:22px">' + invoiceDoc() + "</div>";
  if (S.tab === "history") return '<div style="margin-top:16px">' + '<div class="alert-box"><div class="t">' + ic("alert") + t("medicalAlert") + "</div><p>" + t("allergy") + "</p></div>" + '<div style="margin-top:14px">' + kv(L("أمراض مزمنة", "Chronic conditions"), L("لا يوجد", "None recorded")) + kv(L("أدوية حالية", "Current medication"), L("لا يوجد", "None")) + kv(L("عمليات سابقة", "Previous surgery"), L("استئصال زائدة 2019", "Appendectomy 2019")) + kv(t("blood"), PATIENT.blood) + "</div></div>";
  if (S.tab === "appts") return '<div style="margin-top:10px">' + [APPTS[6]].map(apptRowD1).join("") + apptRowD1({
    time: "29/12",
    patientAr: PATIENT.ar,
    patientEn: PATIENT.en,
    doc: 3,
    proc: "fill",
    chair: 3,
    status: "confirmed",
    tooth: 36
  }, 1) + "</div>";
  return '<div class="d1-cols" style="margin-top:26px"><div><h3>' + t("activePlan") + "</h3>" + planSteps() + '</div><div><h3>' + t("timeline") + '</h3><div style="margin-top:12px">' + timeline() + "</div></div></div>";
}
function kv(k, v) {
  return '<div class="kv"><span class="k">' + k + '</span><span class="v">' + v + "</span></div>";
}
function apptRowD1(a, i) {
  var PI = {
    confirmed: "check",
    waiting: "clock",
    progress: "armchair",
    completed: "check",
    cancelled: "x",
    noshow: "alert",
    scheduled: "calendar"
  };
  return '<div class="d1-row st-' + a.status + (a.status === "progress" ? " is-now" : "") + '" style="--d:' + (120 + (i || 0) * 55) + 'ms">' + '<span class="tm num">' + a.time + '</span><span class="pav" aria-hidden="true">' + esc(initials(patName(a))) + "</span>" + '<div><div class="who">' + patName(a) + '</div><div class="what">' + procName(a.proc) + (a.tooth ? " · " + ic("tooth") + ' <span class="num">' + a.tooth + "</span>" : "") + " · " + docName(a.doc) + " · " + ic("armchair") + " " + t("chair") + ' <span class="num">' + a.chair + "</span></div></div>" + '<span class="pill ' + a.status + '">' + ic(PI[a.status] || "check") + t("status")[a.status] + "</span></div>";
}
function d4Ctx(active) {
  var items = [["dashboard", "home", t("screens").dashboard], ["appointments", "calendar", t("screens").appointments], ["patient", "users", t("screens").patient], ["treatments", "file", t("screens").treatments], ["stock", "box", t("screens").stock]];
  return '<aside class="d4-ctx"><div class="app-brand">' + markSVG("#0E3A45") + '<span><span class="word">NOVENTRA</span><span class="sub">DENTAL OS</span></span></div>' + '<div class="lbl">' + t("clinic") + " — " + t("branch") + "</div>" + '<div class="d4-patient">' + avatar(S.lang === "ar" ? PATIENT.ar : PATIENT.en, 1) + '<div><div class="nm">' + (S.lang === "ar" ? PATIENT.ar : PATIENT.en) + '</div><div class="meta"><span class="num">' + PATIENT.id + "</span> · " + PATIENT.age + " " + t("years") + " · " + PATIENT.blood + "</div></div></div>" + '<div class="alert-box"><div class="t">' + ic("alert") + t("medicalAlert") + "</div><p>" + t("allergy") + "</p></div>" + '<div style="margin-top:14px">' + kv(t("nextAppt"), S.lang === "ar" ? PATIENT.nextAr : PATIENT.nextEn) + kv(t("balanceDue"), money(PATIENT.total - PATIENT.paid) + " " + t("egp")) + "</div>" + '<nav class="d4-nav">' + items.map(function (i) {
    return '<button type="button" data-goto="' + i[0] + '" class="' + (active === i[0] ? "on" : "") + '">' + ic(i[1]) + i[2] + "</button>";
  }).join("") + "</nav></aside>";
}
var DASH_AV = ["", "aq", "am", "bl", "gr"];
function dashTime(time) {
  var h = +time.slice(0, 2),
    m = time.slice(3),
    suffix = h < 12 ? "ص" : "م",
    h12 = h % 12 === 0 ? 12 : h % 12;
  return '<span class="num">' + h12 + ":" + m + "</span> " + suffix;
}
function dashPill(st) {
  var PI = {
    confirmed: "check",
    waiting: "clock",
    progress: "armchair",
    completed: "check",
    cancelled: "x",
    noshow: "alert",
    scheduled: "calendar"
  };
  return '<span class="dash-pill ' + st + '">' + ic(PI[st] || "check") + t("status")[st] + "</span>";
}
function dashNavItems() {
  var waiting = dbOn(DB.todayISO).filter(function (a) {
    return a.status === "waiting";
  }).length;
  var low = (typeof INVENTORY !== "undefined" ? INVENTORY : []).filter(function (i) {
    return i.state === "low";
  }).length;
  return [["dashboard", "home", "لوحة التحكم", 0], ["appointments", "calendar", "المواعيد", waiting], ["patient", "users", "ملف المريض", 0], ["treatments", "file", "العلاجات والفواتير", 0], ["stock", "box", "المخزون والتقارير", low]];
}
function dashRail(active) {
  active = active || "dashboard";
  var today = dbOn(DB.todayISO);
  var done = today.filter(function (a) {
    return a.status === "completed";
  }).length;
  return '<aside class="dash-rail"><div class="dash-brand">' + markSVG("#FFFFFF") + '<span><span class="word">NOVENTRA</span><span class="sub">DENTAL OS</span></span></div>' + '<div class="dash-clinic"><div class="nm">عيادات نوفنترا لطب الأسنان</div>' + '<div class="br">' + ic("building") + "فرع مدينة نصر · <span class=\"cnt\">الكراسي: <span class=\"num\">" + DB.chairs.length + "</span></span></div></div>" + '<button type="button" class="dash-search" data-palette>' + ic("search") + "ابحث عن مريض…<kbd>Ctrl K</kbd></button>" + '<nav class="dash-nav" aria-label="التنقل الرئيسي">' + dashNavItems().map(function (i) {
    return '<button type="button" data-goto="' + i[0] + '" class="' + (i[0] === active ? "on" : "") + '">' + ic(i[1]) + i[2] + (i[3] ? '<span class="bdg num">' + i[3] + "</span>" : "") + "</button>";
  }).join("") + "</nav>" + '<div class="dash-rail-foot"><div class="dash-shift"><div class="t">' + ic("activity") + "وردية اليوم</div>" + '<div class="v"><span class="cnt">مكتمل اليوم: <span class="num">' + done + "</span></span> / <span class=\"num\">" + today.length + "</span></div>" + '<div class="t" style="margin-top:6px">' + ic("clock") + "العمل حتى 9:00 م</div></div>" + '<div class="dash-user"><span class="av" aria-hidden="true">أش</span><span>' + '<span class="nm">د. أحمد الشريف</span><br><span class="rl">مدير العيادة · كرسي 1</span></span></div>' + "</div></aside>";
}
function dashMnav(active) {
  active = active || "dashboard";
  return '<nav class="dash-mnav" aria-label="التنقل الرئيسي">' + dashNavItems().map(function (i) {
    return '<button type="button" data-goto="' + i[0] + '" class="' + (i[0] === active ? "on" : "") + '">' + ic(i[1]) + "<span>" + i[2].replace(" والتقارير", "").replace(" والفواتير", "") + "</span></button>";
  }).join("") + "</nav>";
}
function dashRow(a, i) {
  var p = dbPatient(a.patientId),
    d = dbDoctor(a.docId);
  return '<tr class="' + (a.status === "progress" ? "is-now" : "") + '" style="--d:' + i * 55 + 'ms" tabindex="0" role="button" data-appt="' + a.id + '" aria-label="تفاصيل موعد ' + esc(p.ar) + '">' + '<td class="c-time"><span class="dash-time">' + dashTime(a.time) + "</span></td>" + '<td class="c-pat"><div class="dash-pat"><span class="dash-av ' + DASH_AV[i % 5] + '" aria-hidden="true">' + esc(initials(p.ar)) + '</span><span><span class="nm">' + esc(p.ar) + '</span><br><span class="muted3 num" dir="ltr">' + p.phone + "</span></span></div></td>" + '<td class="c-proc"><span class="dash-proc">' + ic("tooth") + procName(a.proc) + (a.tooth ? ' <span class="fdi num">FDI ' + a.tooth + "</span>" : "") + "</span></td>" + '<td class="c-doc"><span class="dash-doc">' + esc(d.ar) + '<br><span class="muted3">' + esc(d.specAr) + "</span></span></td>" + '<td class="c-chair"><span class="dash-chair">' + ic("armchair") + 'كرسي <span class="num">' + a.chair + "</span></span></td>" + '<td class="c-status">' + dashPill(a.status) + "</td>" + '<td class="c-amt"><span class="dash-amt">' + (a.paid ? '<span class="num">' + a.paid.toLocaleString("en-US") + "</span> <small>ج.م محصّل</small>" : '<span class="num">' + PROC[a.proc].price.toLocaleString("en-US") + "</span> <small>ج.م</small>") + "</span></td></tr>";
}
function dashDrawer() {
  if (!S.drawerId) return '<div class="dash-scrim" data-drawer-close></div>';
  var a = DB.appointments.filter(function (x) {
    return x.id === S.drawerId;
  })[0];
  if (!a) return '<div class="dash-scrim" data-drawer-close></div>';
  var p = dbPatient(a.patientId),
    d = dbDoctor(a.docId);
  var DIAG = {
    check: "فحص شامل وتشخيص قبل اعتماد خطة العلاج",
    clean: "تراكم جير وتصبغات — تنظيف وتلميع",
    fill: "تسوس يحتاج حشوًا تجميليًا",
    root: "التهاب عصب — علاج جذور",
    crown: "سن معالج جذورًا يحتاج تركيبة",
    implant: "سن مفقود — زراعة",
    ortho: "متابعة تقويم وشدّ دوري",
    extract: "سن غير قابل للترميم — خلع",
    whiten: "تصبغات — تبييض",
    xray: "أشعة بانوراما لاستكمال التشخيص"
  };
  var diag = p.id === (window.__CUR || "P-0148") && a.tooth && typeof TEETH !== "undefined" && TEETH[a.tooth] ? TEETH[a.tooth].diagAr : (DIAG[a.proc] || procName(a.proc)) + (a.tooth ? ' — سن <span class="num">FDI ' + a.tooth + "</span>" : "");
  var history = DB.appointments.filter(function (x) {
    return x.patientId === p.id && x.id !== a.id && (x.date < a.date || x.date === a.date && x.time < a.time);
  }).sort(function (x, y) {
    return x.date + x.time < y.date + y.time ? 1 : -1;
  }).slice(0, 5);
  function abtn(action, icon, label, cls, enabled) {
    return '<button type="button" class="dash-btn ' + cls + '" data-appt-action="' + action + '"' + (enabled ? "" : " disabled aria-disabled=\"true\"") + ">" + ic(icon) + label + "</button>";
  }
  var action = '<div class="dr-acts4">' + abtn("confirmed", "check", "تأكيد", "solid", a.status === "scheduled") + abtn("waiting", "usercheck", "تسجيل وصول", "petrol", a.status === "confirmed") + abtn("progress", "play", "بدء الجلسة", "solid", a.status === "waiting") + abtn("cancelled", "x", "إلغاء", "line", a.status === "scheduled" || a.status === "confirmed" || a.status === "waiting") + "</div>" + (a.status === "progress" ? '<div class="dash-dr-acts"><button type="button" class="dash-btn solid" data-appt-action="completed">' + ic("check") + "إنهاء الجلسة وتسجيل التحصيل</button></div>" : "") + (a.status === "waiting" ? '<div class="dash-dr-acts"><button type="button" class="dash-btn line" data-appt-action="noshow">' + ic("alert") + "تسجيل عدم حضور</button></div>" : "") + (a.status === "completed" || a.status === "cancelled" || a.status === "noshow" ? '<div class="dash-dr-acts"><button type="button" class="dash-btn solid" data-book-open data-book-patient="' + esc(p.ar) + '" data-book-proc="' + a.proc + '" data-book-doc="' + a.docId + '" data-book-chair="' + a.chair + '"' + (a.tooth ? ' data-book-tooth="' + a.tooth + '"' : "") + ">" + ic("plus") + "حجز موعد متابعة للمريض</button></div>" : "");
  return '<div class="dash-scrim" data-drawer-close></div>' + '<aside class="dash-drawer" role="dialog" aria-modal="true" aria-label="تفاصيل الموعد">' + '<figure class="dash-photo dr-photo"><img src="assets/photo-session.jpg" alt="جلسة علاج أسنان داخل العيادة"></figure>' + '<div class="dr-body"><div class="dr-top"><div><h2>' + esc(p.ar) + '</h2><div style="margin-top:10px">' + dashPill(a.status) + "</div></div>" + '<button type="button" class="dash-close" data-drawer-close aria-label="إغلاق">' + ic("x") + "</button></div>" + '<div class="dr-rail">' + '<div class="box ' + (p.allergy ? "allergy-yes" : "allergy-no") + '"><div class="t">' + (p.allergy ? ic("alert") + "حساسية موثقة" : ic("shield") + "الحساسية") + "</div><p>" + (p.allergy ? "حساسية: " + esc(p.allergy) + " — موثقة في التاريخ المرضي، انتبه قبل أي إجراء." : "لا حساسية موثقة في ملف المريض.") + "</p></div>" + '<div class="box diag"><div class="t">' + ic("steth") + "التشخيص</div><p>" + diag + "</p></div></div>" + '<div class="dash-dr-card">' + kv("الموعد", dashTime(a.time) + " · " + (typeof fmtDateAr === "function" ? fmtDateAr(a.date) : a.date)) + kv("الإجراء", procName(a.proc) + (a.tooth ? ' · <span class="num">FDI ' + a.tooth + "</span>" : "")) + kv("الطبيب", esc(d.ar) + " — " + esc(d.specAr)) + kv("الكرسي", 'كرسي <span class="num">' + a.chair + "</span> · <span class=\"num\">" + a.duration + "</span> دقيقة") + kv("الهاتف", '<span class="num" dir="ltr">' + p.phone + "</span>") + kv("رقم الملف", '<span class="num">' + p.id + "</span> · " + p.age + ' سنة · <span dir="ltr">' + p.blood + "</span>") + kv("مسجل منذ", fmtDateAr(p.registered)) + kv(a.paid ? "المحصّل" : "سعر الإجراء", money(a.paid || PROC[a.proc].price) + " ج.م") + (a.notes ? kv("ملاحظة الاستقبال", esc(a.notes)) : "") + "</div>" + '<section class="dr-sec"><h3>' + ic("file") + "تاريخ الزيارات السابقة</h3>" + (history.length ? '<div class="dr-hist">' + history.map(function (x) {
    return '<div class="hi"><span class="dt">' + fmtShortAr(x.date) + '</span>' + '<span><span class="pr">' + procName(x.proc) + (x.tooth ? ' · <span class="num">FDI ' + x.tooth + "</span>" : "") + '</span><br><span class="mt">' + esc(dbDoctor(x.docId).ar) + " · كرسي " + x.chair + "</span></span>" + '<span class="end">' + dashPill(x.status) + (x.paid ? '<span class="amt"><span class="num">' + x.paid.toLocaleString("en-US") + "</span> ج.م</span>" : "") + "</span></div>";
  }).join("") + "</div>" : '<p class="muted3" style="margin-top:11px;font-size:15.5px;font-weight:600">لا زيارات سابقة مسجلة لهذا المريض في الربع الحالي.</p>') + "</section>" + action + '<div class="dash-dr-acts">' + (p.id === (window.__CUR || "P-0148") ? '<button type="button" class="dash-btn petrol" data-goto="patient">' + ic("users") + "فتح ملف المريض والمخطط</button>" : "") + '<a class="dash-btn line" style="text-decoration:none" href="tel:' + p.phone.replace(/ /g, "") + '">' + ic("phone") + "اتصال بالمريض</a>" + "</div></div></aside>";
}
function dash4() {
  var today = dbOn(DB.todayISO).slice().sort(function (x, y) {
    return x.time < y.time ? -1 : 1;
  });
  var done = today.filter(function (a) {
    return a.status === "completed";
  });
  var waiting = today.filter(function (a) {
    return a.status === "waiting";
  });
  var live = today.filter(function (a) {
    return a.status === "progress";
  });
  var upcoming = today.filter(function (a) {
    return a.status === "confirmed" || a.status === "scheduled";
  });
  var noshow = today.filter(function (a) {
    return a.status === "noshow" || a.status === "cancelled";
  });
  var collected = dbCollected(DB.todayISO);
  var yesterday = dbOn("2026-12-21");
  var tomorrow = dbOn("2026-12-23").slice().sort(function (x, y) {
    return x.time < y.time ? -1 : 1;
  });
  var tomorrowUnconfirmed = tomorrow.filter(function (a) {
    return a.status === "scheduled";
  }).length;
  var dayNames = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var revDays = [],
    cursor = new Date(2026, 11, 22);
  while (revDays.length < 7) {
    if (cursor.getDay() !== 5) {
      var iso = cursor.getFullYear() + "-" + (cursor.getMonth() + 1 < 10 ? "0" : "") + (cursor.getMonth() + 1) + "-" + (cursor.getDate() < 10 ? "0" : "") + cursor.getDate();
      revDays.unshift({
        label: cursor.getTime() === new Date(2026, 11, 22).getTime() ? "اليوم" : dayNames[cursor.getDay()],
        value: dbCollected(iso),
        today: iso === DB.todayISO
      });
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  var revMax = Math.max.apply(null, revDays.map(function (d) {
    return d.value;
  }));
  var mix = {
    cash: DB.extraPaymentToday.amount,
    card: 0,
    transfer: 0
  };
  today.forEach(function (a) {
    if (a.paid && a.method) mix[a.method] += a.paid;
  });
  var mixRows = [["cash", "نقدي", "banknote", "var(--aqua)"], ["card", "بطاقة", "card", "var(--petrol)"], ["transfer", "تحويل بنكي", "building", "var(--slate)"]];
  var filters = [["all", "كل مواعيد اليوم", "calendar", today.length], ["live", "جارٍ ومنتظر", "activity", live.length + waiting.length], ["upcoming", "قادم اليوم", "clock", upcoming.length], ["completed", "مكتمل", "check", done.length], ["noshow", "لم يحضر", "alert", noshow.length]];
  var shown = S.dashFilter === "all" ? today : S.dashFilter === "live" ? today.filter(function (a) {
    return a.status === "progress" || a.status === "waiting";
  }) : S.dashFilter === "upcoming" ? upcoming : S.dashFilter === "completed" ? done : noshow;
  var lowItems = (typeof INVENTORY !== "undefined" ? INVENTORY : []).filter(function (i) {
    return i.state === "low";
  });
  var quarterCollected = DB.appointments.reduce(function (s, a) {
    return s + (a.paid || 0);
  }, 0) + DB.extraPaymentToday.amount;
  // التحية بتتبع ساعة الجهاز: الساعة ١ صباحًا مش "مساء الخير"
  function greetingWord() {
    var h = new Date().getHours();
    if (h >= 4 && h < 12) return "صباح الخير";
    if (h >= 12 && h < 17) return "طاب يومك";
    if (h >= 17 && h < 22) return "مساء الخير";
    return "سهرة طيبة";
  }

  var html = '<div class="dash' + (S.counted && !S.dashAnimate ? " quiet" : "") + '">' + dashRail() + '<div class="dash-main">' + '<section class="dash-hero dash-rise"><div class="dash-hero-txt">' + '<span class="dash-date">' + ic("calendar") + "الثلاثاء 22 ديسمبر 2026 · فرع مدينة نصر</span>" + '<h1>لوحة تحكم <span class="aq">العيادة اليوم</span></h1>' + '<p class="lede2">' + greetingWord() + '، دكتور أحمد. <span class="cnt">مواعيد اليوم: <b><span class="num">' + today.length + '</span></b></span>، <span class="cnt">المكتمل منها: <b><span class="num">' + done.length + '</span></b></span>، <span class="cnt">والمحصّل حتى الآن: <b><span class="num">' + collected.toLocaleString("en-US") + '</span> ج.م</b></span>.</p>' + '<div class="dash-live">' + '<span class="now"><i></i>' + ic("armchair") + "<span class=\"cnt\">على الكرسي الآن: <b class=\"num\">" + live.length + "</b></span></span>" + '<span class="wait">' + ic("clock") + "<span class=\"cnt\">في الانتظار: <b class=\"num\">" + waiting.length + "</b></span></span>" + '<span class="done">' + ic("check") + "<span class=\"cnt\">المواعيد المكتملة: <b class=\"num\">" + done.length + "</b></span></span></div>" + '<div class="dash-actions">' + '<button type="button" class="dash-btn solid" data-goto="appointments">' + ic("plus") + "حجز موعد</button>" + '<button type="button" class="dash-btn ghostw" data-goto="patient">' + ic("users") + "ملف مريض</button>" + '<button type="button" class="dash-btn ghostw" data-goto="treatments" data-goto-tab="invoices">' + ic("wallet") + "تسجيل دفعة</button>" + "</div></div>" + '<figure class="dash-photo"><img src="assets/photo-treatment.jpg" alt="طبيبة تعالج مريضة على كرسي الأسنان داخل العيادة"></figure>' + "</section>" + '<section class="dash-kpis" aria-label="مؤشرات اليوم">' + '<div class="dash-kpi k-petrol is-count dash-rise" style="--d:80ms"><div class="ic-disc">' + ic("calendar") + '</div>' + '<div class="v"><span class="cur">مواعيد اليوم:</span><span class="num" data-count="' + today.length + '">' + today.length + '</span></div><div class="l">على كراسي العلاج الأربعة</div>' + '<div class="s">' + ic("trending") + "<span class=\"cnt\">مواعيد أمس: <span class=\"num\">" + yesterday.length + "</span></span> · <span class=\"cnt\">مواعيد غدًا: <span class=\"num\">" + tomorrow.length + "</span></span></div></div>" + '<div class="dash-kpi k-aqua dash-rise" style="--d:150ms"><div class="ic-disc">' + ic("banknote") + '</div>' + '<div class="v"><span class="num" data-count="' + collected + '">' + collected.toLocaleString("en-US") + '</span><span class="cur">جنيه مصري محصّل</span></div>' + '<div class="l">إيراد محصّل اليوم</div><div class="s">' + ic("receipt") + "<span class=\"cnt\">الزيارات المكتملة: <span class=\"num\">" + done.length + "</span></span> · ودفعة تركيبة</div></div>" + '<div class="dash-kpi k-amber is-count dash-rise" style="--d:220ms"><div class="ic-disc">' + ic("clock") + '</div>' + '<div class="v"><span class="cur">داخل العيادة الآن:</span><span class="num" data-count="' + (waiting.length + live.length) + '">' + (waiting.length + live.length) + '</span></div>' + '<div class="l">بين الكراسي وقاعة الانتظار</div><div class="s">' + ic("armchair") + "<span class=\"cnt\">على الكرسي: <span class=\"num\">" + live.length + "</span></span> · <span class=\"cnt\">في الانتظار: <span class=\"num\">" + waiting.length + "</span></span></div></div>" + '<div class="dash-kpi k-coral dash-rise" style="--d:290ms"><div class="ic-disc">' + ic("alert") + '</div>' + '<div class="v"><span class="num" data-count="' + txOutstanding() + '">' + txOutstanding().toLocaleString("en-US") + '</span><span class="cur">جنيه مصري مستحق</span></div>' + '<div class="l">أرصدة مستحقة</div><div class="s">' + ic("file") + "<span class=\"cnt\">الفواتير المفتوحة: <span class=\"num\">" + txOpenInvoices().length + "</span></span>" + "</div></div>" + "</section>" + '<section class="dash-panel dash-rise" style="--d:160ms"><header><span class="h-ic">' + ic("calendar") + "</span>" + '<div><h2>جدول اليوم</h2><div class="h-sub">كل موعد مرتبط بمريض وإجراء وطبيب وكرسي — اضغط أي صف للتفاصيل والإجراء</div></div>' + '<div class="h-end"><span class="dash-count"><span class="cnt">مواعيد غدًا: <span class="num">' + tomorrow.length + "</span></span></span></div></header>" + '<div class="dash-filters" role="group" aria-label="تصفية مواعيد اليوم">' + filters.map(function (f) {
    return '<button type="button" data-dash-filter="' + f[0] + '" aria-pressed="' + (S.dashFilter === f[0]) + '">' + ic(f[2]) + f[1] + ': <span class="n num">' + f[3] + "</span></button>";
  }).join("") + "</div>" + (shown.length ? '<div class="dash-tablewrap"><table class="dash-table"><thead><tr><th>الوقت</th><th>المريض</th><th>الإجراء</th><th>الطبيب</th><th>الكرسي</th><th>الحالة</th><th style="text-align:end">المبلغ</th></tr></thead><tbody>' + shown.map(dashRow).join("") + "</tbody></table></div>" : '<div class="dash-empty"><figure class="dash-photo"><img src="assets/photo-operatory.jpg" alt="غرفة علاج أسنان جاهزة"></figure>' + '<div class="t">لا مواعيد في هذه الحالة الآن</div><div class="s">غيّر التصفية أو احجز موعدًا جديدًا من شاشة المواعيد.</div></div>') + "</section>" + '<div class="dash-grid2"><section class="dash-panel dash-rise" style="--d:120ms">' + '<figure class="dash-photo dash-panel-photo"><img src="assets/photo-room.jpg" alt="غرفة علاج أسنان مجهزة"></figure>' + '<header><span class="h-ic aq">' + ic("armchair") + '</span><div><h2>حالة الكراسي الأربعة</h2>' + '<div class="h-sub">من على كل كرسي الآن، ومن التالي، ونسبة إشغال اليوم</div></div></header>' + '<div class="dash-chairs">' + DB.chairs.map(function (ch, ci) {
    var list = today.filter(function (a) {
      return a.chair === ch.no;
    });
    var cur = list.filter(function (a) {
      return a.status === "progress";
    })[0];
    var next = list.filter(function (a) {
      return a.status === "waiting" || a.status === "confirmed" || a.status === "scheduled";
    })[0];
    var docToday = DB.doctors.filter(function (d) {
      return d.chair === ch.no;
    })[0];
    var mins = list.reduce(function (s, a) {
      return s + a.duration;
    }, 0);
    var pct = Math.round(mins / 600 * 100);
    var state = cur ? "busy" : next ? "" : "free";
    var who = cur ? esc(dbPatient(cur.patientId).ar) + " — " + procName(cur.proc) : next ? "التالي: " + esc(dbPatient(next.patientId).ar) + " · " + dashTime(next.time) : "متاح الآن — لا مواعيد مجدولة اليوم";
    return '<div class="dash-chair-row ' + state + '" style="--d:' + ci * 80 + 'ms">' + '<div class="dash-chair-no"><span class="n num">' + ch.no + '</span><span class="t">كرسي</span></div>' + '<div><div class="who">' + who + '</div><div class="what">' + esc(docToday.ar) + " · " + esc(ch.labelAr) + " · <span class=\"cnt\">مواعيد اليوم: <span class=\"num\">" + list.length + "</span></span></div>" + '<div class="dash-occ"><span class="track"><span class="fill" style="display:block;width:' + pct + '%;--d:' + (200 + ci * 110) + 'ms"></span></span>' + '<span class="pct">إشغال <span class="num">' + pct + '%</span></span></div></div>' + "<div>" + (cur ? dashPill("progress") : next ? dashPill(next.status) : '<span class="dash-pill completed">' + ic("check") + "متاح</span>") + "</div></div>";
  }).join("") + "</div></section>" + '<section class="dash-panel dash-rise" style="--d:200ms"><header><span class="h-ic">' + ic("chart") + '</span>' + '<div><h2>إيراد آخر 7 أيام عمل</h2><div class="h-sub">المحصّل الفعلي بالجنيه — اليوم حتى الآن</div></div></header>' + '<div class="dash-rev-top"><div class="dash-rev-big"><span class="num" data-count="' + collected + '">' + collected.toLocaleString("en-US") + '</span> <small>ج.م اليوم</small></div>' + '<span class="dash-delta">' + ic("trending") + "قيمة مواعيد باقي اليوم <span class=\"num\">" + live.concat(waiting, upcoming).reduce(function (s2, a) {
    return s2 + PROC[a.proc].price;
  }, 0).toLocaleString("en-US") + "</span> ج.م</span></div>" + '<div class="dash-chart">' + revDays.map(function (d, i) {
    var h = Math.max(9, Math.round(d.value / revMax * 138));
    return '<div class="dash-col' + (d.today ? " today" : "") + '" title="' + d.label + ": " + d.value.toLocaleString("en-US") + ' ج.م">' + '<span class="val num">' + (Math.round(d.value / 100) / 10).toLocaleString("en-US") + 'k</span>' + '<span class="bar" style="height:' + h + 'px;--d:' + i * 75 + 'ms"></span>' + '<span class="day">' + d.label + "</span></div>";
  }).join("") + "</div>" + '<div class="dash-mix"><h3>' + ic("wallet") + "وسائل تحصيل اليوم</h3>" + mixRows.map(function (m, i) {
    var pct = collected ? Math.round(mix[m[0]] / collected * 100) : 0;
    return '<div class="dash-mix-row"><span>' + m[1] + '</span><span class="track"><span class="fill" style="display:block;width:' + pct + "%;background:" + m[3] + ';--d:' + (250 + i * 110) + 'ms"></span></span>' + '<span><span class="num">' + mix[m[0]].toLocaleString("en-US") + '</span> ج.م · <span class="num">' + pct + "%</span></span></div>";
  }).join("") + "</div></section></div>" + '<div class="dash-grid3">' + '<section class="dash-panel dash-rise" style="--d:100ms"><header><span class="h-ic am">' + ic("users") + '</span>' + '<div><h2>قائمة الانتظار</h2><div class="h-sub">من وصل، ومن دوره التالي</div></div></header>' + '<div class="dash-list">' + waiting.concat(upcoming.slice(0, 2)).map(function (a, i) {
    var p = dbPatient(a.patientId);
    return '<div class="dash-qrow" style="--d:' + i * 75 + 'ms"><span class="dash-qpos num">' + (i + 1) + "</span>" + '<div><div class="nm">' + esc(p.ar) + '</div><div class="meta">' + procName(a.proc) + (a.tooth ? ' · <span class="num">FDI ' + a.tooth + "</span>" : "") + " · " + esc(dbDoctor(a.docId).ar) + "</div></div>" + '<div class="end"><div class="dash-time" style="font-size:17px">' + dashTime(a.time) + "</div>" + dashPill(a.status) + "</div></div>";
  }).join("") + "</div></section>" + '<section class="dash-panel dash-rise" style="--d:180ms">' + '<figure class="dash-photo dash-panel-photo"><img src="assets/photo-instruments.jpg" alt="أدوات أسنان معقمة على صينية"></figure>' + '<header><span class="h-ic co">' + ic("alert") + '</span><div><h2>تنبيهات تحتاج إجراء</h2>' + '<div class="h-sub">مرتبة حسب الأثر على تشغيل اليوم</div></div></header>' + '<div class="dash-list">' + '<div class="dash-alert"><span class="a-ic co">' + ic("shield") + '</span><div><div class="t">حساسية بنسلين — جلسة جارية الآن</div>' + '<div class="s">مريم سامي على كرسي 1، تركيبة سن <span class="num">26</span>. التنبيه موثق في ملفها.</div>' + '<button type="button" class="go" data-goto="patient">فتح ملف المريض ' + ic("arrow") + "</button></div></div>" + '<div class="dash-alert" style="--d:80ms"><span class="a-ic am">' + ic("box") + '</span><div><div class="t"><span class="cnt">تحت الحد الأدنى: <span class="num">' + lowItems.length + "</span></span></div>" + '<div class="s">' + lowItems.map(function (i) {
    return esc(i.ar) + " (" + i.qty + " " + i.unitAr + ")";
  }).join(" · ") + "</div>" + '<button type="button" class="go" data-goto="stock">مراجعة المخزون وطلب الشراء ' + ic("arrow") + "</button></div></div>" + '<div class="dash-alert" style="--d:160ms"><span class="a-ic aq">' + ic("file") + '</span><div><div class="t">' + "<span class=\"cnt\">الفواتير بأرصدة مستحقة: <span class=\"num\">" + txOpenInvoices().length + "</span></span>" + '</div><div class="s">إجمالي المتبقي <span class="num">' + txOutstanding().toLocaleString("en-US") + '</span> ج.م، منها <span class="num">' + txInvTotals(txInvByNo(INVOICE.no)).due.toLocaleString("en-US") + '</span> ج.م على فاتورة مريم سامي.</div>' + '<button type="button" class="go" data-goto="treatments">مراجعة العلاجات والفواتير ' + ic("arrow") + "</button></div></div>" + '<div class="dash-alert" style="--d:240ms"><span class="a-ic am">' + ic("calendar") + '</span><div><div class="t"><span class="cnt">مواعيد غدًا: <span class="num">' + tomorrow.length + "</span></span>" + (tomorrowUnconfirmed ? " · <span class=\"cnt\">بلا تأكيد: <span class=\"num\">" + tomorrowUnconfirmed + "</span></span>" : " — كلها مؤكدة") + "</div>" + '<div class="s">أول موعد ' + dashTime(tomorrow[0].time) + " — " + esc(dbPatient(tomorrow[0].patientId).ar) + "، " + procName(tomorrow[0].proc) + ".</div>" + '<button type="button" class="go" data-goto="appointments">' + (tomorrowUnconfirmed ? "تأكيد مواعيد الغد" : "مراجعة مواعيد الغد") + " " + ic("arrow") + "</button></div></div>" + "</div></section>" + '<section class="dash-panel dash-rise" style="--d:260ms">' + '<figure class="dash-photo dash-panel-photo"><img src="assets/photo-session.jpg" alt="جلسة علاج تحت إضاءة الكرسي"></figure>' + '<header><span class="h-ic aq">' + ic("steth") + '</span><div><h2>أطباء وردية اليوم</h2>' + '<div class="h-sub"><span class="cnt">أطباء الوردية: <span class="num">4</span></span> · <span class="cnt">أطباء الفريق: <span class="num">' + DB.doctors.length + "</span></span></div></div></header>" + '<div class="dash-docs">' + DB.doctors.slice(0, 4).map(function (d, i) {
    var list = today.filter(function (a) {
      return a.docId === d.id;
    });
    var dDone = list.filter(function (a) {
      return a.status === "completed";
    }).length;
    var dRev = list.reduce(function (s, a) {
      return s + (a.paid || 0);
    }, 0) + (d.id === 1 ? DB.extraPaymentToday.amount : 0);
    return '<div class="dash-doc-card" style="--d:' + i * 80 + 'ms"><div class="top">' + '<span class="dash-av ' + DASH_AV[i % 5] + '" aria-hidden="true">' + esc(initials(d.ar)) + "</span>" + '<span><span class="nm">' + esc(d.ar) + '</span><br><span class="spec">' + esc(d.specAr) + " · كرسي " + d.chair + "</span></span></div>" + '<div class="nums"><div>مواعيد اليوم:<b class="num">' + list.length + '</b></div>' + '<div>المكتمل:<b class="num">' + dDone + '</b></div>' + '<div>المحصّل (ج.م):<b class="num">' + dRev.toLocaleString("en-US") + '</b></div></div></div>';
  }).join("") + "</div></section></div>" + dashPhotoStrip() + '<section class="dash-quarter dash-rise" style="--d:140ms"><h2>' + ic("activity") + "العيادة في الربع الحالي</h2>" + '<div class="q-sub">أكتوبر – ديسمبر 2026 · إجمالي المحصّل <span class="num">' + quarterCollected.toLocaleString("en-US") + '</span> ج.م · <span class="cnt">المرضى الجدد: <span class="num">' + DB.patients.filter(function (p) {
    return p.registered >= "2026-12-01";
  }).length + "</span></span></div>" + '<div class="dash-qgrid">' + '<div class="dash-qstat"><div class="l">المرضى المسجلون:</div><div class="v" data-count="' + DB.patients.length + '">' + DB.patients.length + '</div></div>' + '<div class="dash-qstat"><div class="l">أطباء الفريق:</div><div class="v" data-count="' + DB.doctors.length + '">' + DB.doctors.length + '</div></div>' + '<div class="dash-qstat"><div class="l">كراسي العلاج المجهزة:</div><div class="v" data-count="' + DB.chairs.length + '">' + DB.chairs.length + '</div></div>' + '<div class="dash-qstat"><div class="l">مواعيد الربع:</div><div class="v" data-count="' + DB.appointments.length + '">' + DB.appointments.length + '</div></div>' + "</div></section>" + "</div>" + dashMnav() + dashDrawer() + "</div>";
  return html;
}
var APPT_DAYNAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
var APPT_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
var PROC_DUR = {
  check: 30,
  clean: 45,
  fill: 45,
  root: 60,
  crown: 60,
  implant: 90,
  ortho: 30,
  extract: 45,
  whiten: 60,
  xray: 20
};
var TOOTH_PROCS = {
  fill: 1,
  root: 1,
  crown: 1,
  implant: 1,
  extract: 1
};
var BOOK_SLOTS = ["09:00", "09:45", "10:30", "11:15", "12:00", "12:45", "13:30", "14:15", "15:00", "15:45", "16:30", "17:15", "18:00", "18:45", "19:30", "20:15"];
var CLINIC_OPEN = 540,
  CLINIC_CLOSE = 1260;
function parseISO(iso) {
  var p = iso.split("-");
  return new Date(+p[0], +p[1] - 1, +p[2]);
}
function toISO(d) {
  return d.getFullYear() + "-" + (d.getMonth() + 1 < 10 ? "0" : "") + (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate();
}
function addDaysISO(iso, n) {
  var d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
function fmtDateAr(iso) {
  var d = parseISO(iso);
  return APPT_DAYNAMES[d.getDay()] + " " + d.getDate() + " " + APPT_MONTHS[d.getMonth()] + " " + d.getFullYear();
}
function fmtShortAr(iso) {
  var d = parseISO(iso);
  return d.getDate() + " " + APPT_MONTHS[d.getMonth()];
}
function isFriday(iso) {
  return parseISO(iso).getDay() === 5;
}
function weekStartISO(iso) {
  var d = parseISO(iso);
  var diff = (d.getDay() + 1) % 7;
  d.setDate(d.getDate() - diff);
  return toISO(d);
}
function timeMins(t) {
  return +t.slice(0, 2) * 60 + +t.slice(3, 5);
}
function minsTime(m) {
  var h = Math.floor(m / 60),
    mm = m % 60;
  return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm;
}
function apptFiltered(list) {
  return list.filter(function (a) {
    if (S.apptChair !== "all" && a.chair !== +S.apptChair) return false;
    if (S.apptDoc !== "all" && a.docId !== +S.apptDoc) return false;
    if (S.apptStatus !== "all" && a.status !== S.apptStatus) return false;
    if (S.apptQuery) {
      var p = dbPatient(a.patientId),
        q = S.apptQuery.trim();
      if (p.ar.indexOf(q) === -1 && p.phone.replace(/ /g, "").indexOf(q.replace(/ /g, "")) === -1) return false;
    }
    return true;
  });
}
function slotConflict(date, time, dur, chair, docId) {
  var start = timeMins(time),
    end = start + dur;
  if (end > CLINIC_CLOSE) return "ينتهي الموعد بعد إغلاق العيادة 9 مساءً";
  var hit = DB.appointments.filter(function (a) {
    if (a.date !== date || a.status === "cancelled") return false;
    var s2 = timeMins(a.time),
      e2 = s2 + (a.duration || PROC_DUR[a.proc] || 30);
    return start < e2 && s2 < end && (a.chair === chair || a.docId === docId);
  })[0];
  if (!hit) return null;
  return hit.chair === chair ? "الكرسي " + chair + " مشغول في هذا الوقت" : "الطبيب لديه موعد متداخل في هذا الوقت";
}
function dashPhotoStrip() {
  var shots = [["photo-xray.jpg", "image", "التشخيص والأشعة", "مراجعة الأشعة البانوراما قبل اعتماد خطة العلاج", "أشعة بانوراما للأسنان على شاشة"], ["photo-ortho.jpg", "activity", "تقويم الأسنان", "جلسات متابعة وشدّ دورية على كرسي التقويم", "جلسة تقويم أسنان عن قرب"], ["photo-care.jpg", "steth", "جلسات العلاج", "طبيب ومساعد مع كل مريض على الكرسي", "طبيب ومساعد يعالجان مريضًا على كرسي الأسنان"], ["photo-operatory2.jpg", "armchair", "غرف علاج مجهزة", "أربعة كراسي جاهزة لوردية اليوم", "غرفة علاج أسنان مجهزة وكرسي خالٍ"]];
  return '<section class="dash-strip dash-rise" style="--d:120ms" aria-label="من داخل العيادة">' + '<div class="dash-strip-head"><span class="h-ic">' + ic("image") + '</span><div>' + '<h2>من داخل العيادة</h2><div class="h-sub">التشخيص، التقويم، جلسات العلاج، وغرف الكراسي الأربعة</div></div></div>' + '<div class="dash-strip-grid">' + shots.map(function (sh, i) {
    return '<figure class="dash-shot" style="--d:' + i * 90 + 'ms"><img src="assets/' + sh[0] + '" alt="' + sh[4] + '" loading="lazy">' + '<figcaption><span class="cap-t">' + ic(sh[1]) + sh[2] + '</span><span class="cap-s">' + sh[3] + "</span></figcaption></figure>";
  }).join("") + "</div></section>";
}
function apptQuickActs(a) {
  var acts = "",
    nm = esc(dbPatient(a.patientId).ar);
  function qb(action, icon, label) {
    return '<button type="button" class="tl-act" data-quick-action="' + action + '" data-quick-id="' + a.id + '" aria-label="' + label + " — موعد " + nm + '" title="' + label + '">' + ic(icon) + '<span class="act-lb">' + label + "</span></button>";
  }
  if (a.status === "scheduled") acts += qb("confirmed", "check", "تأكيد");else if (a.status === "confirmed") acts += qb("waiting", "usercheck", "وصول");else if (a.status === "waiting") acts += qb("progress", "play", "بدء");else if (a.status === "progress") acts += qb("completed", "check", "إنهاء");else acts += '<button type="button" class="tl-act" data-book-open data-book-patient="' + nm + '" data-book-proc="' + a.proc + '" data-book-doc="' + a.docId + '" data-book-chair="' + a.chair + '"' + (a.tooth ? ' data-book-tooth="' + a.tooth + '"' : "") + ' aria-label="حجز متابعة — ' + nm + '" title="حجز متابعة">' + ic("plus") + '<span class="act-lb">متابعة</span></button>';
  if (a.status === "scheduled" || a.status === "confirmed" || a.status === "waiting") acts += '<button type="button" class="tl-act ghost act-cancel" data-quick-action="cancelled" data-quick-id="' + a.id + '" aria-label="إلغاء موعد ' + nm + '" title="إلغاء">' + ic("x") + "</button>";
  acts += '<button type="button" class="tl-act ghost act-detail" data-appt="' + a.id + '" aria-label="تفاصيل موعد ' + nm + '" title="التفاصيل">' + ic("file") + "</button>";
  return '<span class="acts">' + acts + "</span>";
}
function tlLayout(list) {
  var items = list.map(function (a) {
    var s = timeMins(a.time);
    return {
      id: a.id,
      start: s,
      end: s + (a.duration || 30),
      col: 0,
      cols: 1
    };
  });
  items.sort(function (x, y) {
    return x.start - y.start || y.end - x.end;
  });
  var cluster = [],
    clusterEnd = -1;
  function flush() {
    if (!cluster.length) return;
    var colEnds = [],
      i,
      it,
      c;
    for (i = 0; i < cluster.length; i++) {
      it = cluster[i];
      c = 0;
      while (c < colEnds.length && colEnds[c] > it.start) c++;
      it.col = c;
      colEnds[c] = it.end;
    }
    for (i = 0; i < cluster.length; i++) cluster[i].cols = colEnds.length;
    cluster = [];
    clusterEnd = -1;
  }
  items.forEach(function (it) {
    if (cluster.length && it.start >= clusterEnd) flush();
    cluster.push(it);
    clusterEnd = Math.max(clusterEnd, it.end);
  });
  flush();
  var map = {};
  items.forEach(function (it) {
    map[it.id] = it;
  });
  return map;
}
function apptCard(a, i, lay) {
  var p = dbPatient(a.patientId),
    d = dbDoctor(a.docId);
  var span = CLINIC_CLOSE - CLINIC_OPEN;
  var top = Math.max(0, (timeMins(a.time) - CLINIC_OPEN) / span * 100);
  var h = Math.min(a.duration / span * 100, 100 - top);
  var tier = a.duration <= 20 ? "tl-xs" : a.duration <= 35 ? "tl-sm" : a.duration <= 50 ? "tl-md" : "tl-lg";
  var narrow = lay && lay.cols > 1;
  var pos = "";
  if (narrow) {
    var gap = 6,
      wAdj = ((lay.cols - 1) * gap / lay.cols).toFixed(1),
      sAdj = (lay.col * gap / lay.cols).toFixed(1);
    pos = ";inset-inline-start:calc(" + (lay.col * 100 / lay.cols).toFixed(2) + "% + " + sAdj + "px)" + ";width:calc(" + (100 / lay.cols).toFixed(2) + "% - " + wAdj + "px)";
  }
  var what = procName(a.proc) + (a.tooth ? ' · <span class="num">FDI ' + a.tooth + "</span>" : "") + " · " + esc(d.ar);
  var full = p.ar + " — " + procName(a.proc) + " · " + d.ar;
  var acts = apptQuickActs(a);
  var actsTop = tier === "tl-xs" || tier === "tl-sm" || tier === "tl-md" && !narrow;
  return '<article class="tl-block st-' + a.status + " " + tier + (narrow ? " is-narrow" : "") + '" style="--d:' + i * 60 + 'ms;top:' + top.toFixed(2) + "%;height:" + h.toFixed(2) + "%" + pos + '" tabindex="0" role="button" data-appt="' + a.id + '" title="' + esc(full) + '" aria-label="تفاصيل موعد ' + esc(full) + " — " + t("status")[a.status] + '"، المدة ' + a.duration + ' دقيقة">' + '<span class="r1"><span class="tm">' + dashTime(a.time) + "</span>" + (tier === "tl-lg" ? '<span class="dur">· <span class="num">' + a.duration + "</span> دقيقة</span>" : tier === "tl-sm" ? '<span class="dur">· <span class="num">' + a.duration + "</span> د</span>" : "") + (actsTop ? acts : "") + "</span>" + '<span class="tl-lines"><span class="who-nm">' + esc(p.ar) + "</span>" + '<span class="what2">' + (tier === "tl-md" || tier === "tl-xs" ? '<span class="num">' + a.duration + "</span> دقيقة · " : "") + what + "</span></span>" + (actsTop ? "" : acts) + "</article>";
}
function tlAxis() {
  var out = '<div class="tl-axis" aria-hidden="true">';
  for (var h = 9; h <= 21; h++) {
    var pct = (h * 60 - CLINIC_OPEN) / (CLINIC_CLOSE - CLINIC_OPEN) * 100;
    out += '<span style="top:' + pct + "%" + (h === 9 ? ";transform:translateY(2px)" : h === 21 ? ";transform:translateY(calc(-100% - 2px))" : "") + '">' + dashTime((h < 10 ? "0" : "") + h + ":00") + "</span>";
  }
  return out + "</div>";
}
function apptDayLanes(date) {
  var all = dbOn(date).slice().sort(function (x, y) {
    return x.time < y.time ? -1 : 1;
  });
  var shown = apptFiltered(all);
  var chairs = S.apptChair === "all" ? DB.chairs : DB.chairs.filter(function (c) {
    return c.no === +S.apptChair;
  });
  var legend = '<div class="tl-legend dash-rise" aria-label="دليل ألوان الحالات">' + '<span class="lt">' + ic("clock") + "تايملاين اليوم 9 صباحًا – 9 مساءً</span>" + [["confirmed", "مؤكد"], ["waiting", "منتظر"], ["progress", "جارٍ الآن"], ["completed", "مكتمل"], ["cancelled", "ملغي"], ["scheduled", "مجدول"]].map(function (x) {
    return '<span class="lg lg-' + x[0] + '"><i></i>' + x[1] + "</span>";
  }).join("") + "</div>";
  return legend + '<div class="appt-lanes' + (chairs.length === 1 ? " one-chair" : "") + '">' + chairs.map(function (ch, ci) {
    var list = shown.filter(function (a) {
      return a.chair === ch.no;
    });
    var dayList = all.filter(function (a) {
      return a.chair === ch.no;
    });
    var mins = dayList.filter(function (a) {
      return a.status !== "cancelled" && a.status !== "noshow";
    }).reduce(function (s, a) {
      return s + a.duration;
    }, 0);
    var pct = Math.min(100, Math.round(mins / (CLINIC_CLOSE - CLINIC_OPEN) * 100));
    var docToday = DB.doctors.filter(function (d) {
      return d.chair === ch.no;
    })[0];
    return '<section class="appt-lane" style="--d:' + ci * 80 + 'ms" aria-label="كرسي ' + ch.no + '">' + '<header><div class="row"><span class="no"><b class="num">' + ch.no + '</b><span>كرسي</span></span>' + '<div><h2>كرسي ' + ch.no + " · " + esc(ch.labelAr) + '</h2><div class="sub">' + esc(docToday.ar) + " · " + '<span class="cnt">مواعيد هذا اليوم: <span class="num">' + dayList.length + "</span></span></div></div></div>" + '<div class="occ"><div class="track"><div class="fill" style="width:' + pct + '%;--d:' + (200 + ci * 100) + 'ms"></div></div>' + '<div class="occ-t">إشغال اليوم <span class="num">' + pct + '%</span> · <span class="num">' + mins + "</span> دقيقة من <span class=\"num\">720</span></div></div></header>" + '<div class="tl-body">' + tlAxis() + '<div class="tl-track">' + (list.length ? function () {
      var lay = tlLayout(list);
      return list.map(function (a, i) {
        return apptCard(a, i, lay[a.id]);
      }).join("");
    }() : '<div class="tl-empty-note"><div class="t">لا مواعيد مطابقة على كرسي ' + ch.no + '</div>' + '<div class="s">الكرسي متاح للحجز في ' + fmtShortAr(date) + ' من 9 صباحًا إلى 9 مساءً، أو غيّر عوامل التصفية.</div>' + '<button type="button" class="dash-btn solid" data-book-open data-book-chair="' + ch.no + '">' + ic("plus") + "احجز على كرسي " + ch.no + "</button></div>") + "</div></div></section>";
  }).join("") + "</div>";
}
function apptWeekView(date) {
  var start = weekStartISO(date),
    days = [];
  for (var i = 0; i < 7; i++) days.push(addDaysISO(start, i));
  var head = '<div class="week-head"><div>' + ic("calendar") + "اليوم</div>" + DB.chairs.map(function (ch) {
    return "<div>" + ic("armchair") + "كرسي " + ch.no + "</div>";
  }).join("") + "<div>" + ic("chart") + "إجمالي اليوم</div></div>";
  return '<div class="week-grid" aria-label="شبكة الأسبوع: 7 أيام في 4 كراسي">' + head + days.map(function (iso, di) {
    var d = parseISO(iso),
      all = dbOn(iso),
      list = apptFiltered(all);
    var dayMins = list.filter(function (a) {
      return a.status !== "cancelled" && a.status !== "noshow";
    }).reduce(function (s, a) {
      return s + a.duration;
    }, 0);
    var dayPct = Math.min(100, Math.round(dayMins / ((CLINIC_CLOSE - CLINIC_OPEN) * DB.chairs.length) * 100));
    var value = list.filter(function (a) {
      return a.status !== "cancelled" && a.status !== "noshow";
    }).reduce(function (s, a) {
      return s + PROC[a.proc].price;
    }, 0);
    var dayCol = '<div class="week-day"><h2>' + APPT_DAYNAMES[d.getDay()] + '</h2>' + '<span class="ds">' + fmtShortAr(iso) + " " + d.getFullYear() + "</span>" + (iso === DB.todayISO ? '<span class="today-badge">اليوم الحالي</span>' : "") + (isFriday(iso) ? "" : '<span class="rowbtns"><button type="button" class="dash-btn petrol" data-appt-day="' + iso + '">' + ic("calendar") + 'عرض اليوم</button>' + '<button type="button" class="dash-btn line" data-book-open data-book-date="' + iso + '">' + ic("plus") + "حجز</button></span>") + "</div>";
    if (isFriday(iso)) {
      return '<section class="week-row" style="--d:' + di * 60 + 'ms">' + dayCol + '<div class="week-closed"><img src="assets/photo-operatory2.jpg" alt="غرفة علاج هادئة في يوم الإجازة">' + '<span class="ct">العيادة مغلقة يوم الجمعة — الحجز من السبت إلى الخميس، 9 صباحًا إلى 9 مساءً.</span></div></section>';
    }
    var cells = DB.chairs.map(function (ch) {
      var cl = list.filter(function (a) {
        return a.chair === ch.no;
      });
      var cm = cl.filter(function (a) {
        return a.status !== "cancelled" && a.status !== "noshow";
      }).reduce(function (s, a) {
        return s + a.duration;
      }, 0);
      var cp = Math.min(100, Math.round(cm / (CLINIC_CLOSE - CLINIC_OPEN) * 100));
      return '<button type="button" class="week-cell" data-appt-day-chair="' + iso + "|" + ch.no + '" aria-label="مواعيد ' + APPT_DAYNAMES[d.getDay()] + ' على كرسي ' + ch.no + '">' + '<span class="cl">' + ic("armchair") + "كرسي " + ch.no + " · " + esc(ch.labelAr) + "</span>" + '<span class="cv"><small>المواعيد:</small> <span class="num">' + cl.length + '</span></span>' + '<span class="track"><span class="fill" style="display:block;width:' + cp + '%;--d:' + di * 60 + 'ms"></span></span>' + '<span class="occ">إشغال <span class="num">' + cp + '%</span> · <span class="num">' + cm + "</span> دقيقة</span></button>";
    }).join("");
    var total = '<div class="week-total"><span class="cv"><small>مواعيد اليوم:</small> <span class="num">' + list.length + '</span></span>' + '<span class="occ">إشغال الكراسي الأربعة <span class="num">' + dayPct + "%</span></span>" + (list.length ? '<span class="val">قيمة المواعيد <span class="num">' + value.toLocaleString("en-US") + "</span> ج.م</span>" : '<span class="val">لا مواعيد مطابقة للتصفية</span>') + "</div>";
    return '<section class="week-row' + (iso === DB.todayISO ? " is-today" : "") + '" style="--d:' + di * 60 + 'ms">' + dayCol + cells + total + "</section>";
  }).join("") + "</div>";
}
function apptPhotoCards() {
  var cards = [["photo-xray.jpg", "xray", "كشف وأشعة بانوراما", "ابدأ خطة العلاج بتشخيص موثق على الشاشة", "أشعة بانوراما للأسنان"], ["photo-ortho.jpg", "ortho", "جلسة تقويم", "متابعة وشدّ دوري على كرسي التقويم", "جلسة تقويم أسنان"], ["photo-care.jpg", "check", "كشف وتشخيص", "فحص كامل وخطة علاج بأسعار واضحة", "طبيب يعالج مريضًا على الكرسي"], ["photo-instruments.jpg", "clean", "تنظيف وتلميع", "جلسة تنظيف بأدوات معقمة لكل مريض", "أدوات أسنان معقمة"]];
  return '<section class="dash-strip dash-rise" style="--d:100ms" aria-label="حجز سريع حسب الإجراء">' + '<div class="dash-strip-head"><span class="h-ic">' + ic("plus") + '</span><div>' + '<h2>حجز سريع حسب الإجراء</h2><div class="h-sub">اختر الإجراء وسيُفتح درج الحجز مهيأً به</div></div></div>' + '<div class="dash-strip-grid">' + cards.map(function (c, i) {
    return '<button type="button" class="dash-shot" style="--d:' + i * 90 + 'ms" data-book-open data-book-proc="' + c[1] + '" aria-label="حجز ' + c[2] + '"><img src="assets/' + c[0] + '" alt="' + c[4] + '" loading="lazy">' + '<figcaption><span class="cap-t">' + ic("plus") + c[2] + '</span><span class="cap-s">' + c[3] + "</span></figcaption></button>";
  }).join("") + "</div></section>";
}
function appt4() {
  var date = S.apptDate,
    week = S.apptView === "week";
  var rangeDates = week ? [0, 1, 2, 3, 4, 5, 6].map(function (i) {
    return addDaysISO(weekStartISO(date), i);
  }) : [date];
  var range = rangeDates.reduce(function (acc, iso) {
    return acc.concat(dbOn(iso));
  }, []);
  var shown = apptFiltered(range);
  var confirmed = shown.filter(function (a) {
    return a.status === "confirmed" || a.status === "scheduled";
  }).length;
  var liveWait = shown.filter(function (a) {
    return a.status === "progress" || a.status === "waiting";
  }).length;
  var done = shown.filter(function (a) {
    return a.status === "completed";
  }).length;
  var value = shown.filter(function (a) {
    return a.status !== "cancelled" && a.status !== "noshow";
  }).reduce(function (s, a) {
    return s + PROC[a.proc].price;
  }, 0);
  var dateLabel = week ? "أسبوع " + fmtShortAr(weekStartISO(date)) + " – " + fmtShortAr(addDaysISO(weekStartISO(date), 6)) : fmtDateAr(date);
  var html = '<div class="dash' + (S.counted && !S.dashAnimate ? " quiet" : "") + '">' + dashRail("appointments") + '<div class="dash-main has-sticky-book">' + '<section class="appt-hero dash-rise"><div class="appt-hero-txt">' + '<span class="dash-date">' + ic("calendar") + dateLabel + " · فرع مدينة نصر</span>" + '<h1>مواعيد <span class="aq">العيادة</span></h1>' + '<p class="lede2">' + (week ? "شبكة أسبوع كامل: <b>7 أيام × 4 كراسي</b> بعدد المواعيد ونسبة الإشغال، والجمعة إجازة. " : "تايملاين يوم كامل على <b>4 كراسي</b> من <b>9 صباحًا إلى 9 مساءً</b>، كل موعد بلوك بلون حالته. ") + 'اضغط أي موعد للتفاصيل والإجراء، أو احجز موعدًا جديدًا بفحص تعارض فوري للكرسي والطبيب.</p>' + '<div class="dash-live">' + '<span class="now"><i></i>' + ic("calendar") + "<span class=\"cnt\">مواعيد الفترة: <b class=\"num\">" + shown.length + "</b></span></span>" + '<span class="wait">' + ic("clock") + "<span class=\"cnt\">قادم ومؤكد: <b class=\"num\">" + confirmed + "</b></span></span>" + '<span class="done">' + ic("check") + "<span class=\"cnt\">المواعيد المكتملة: <b class=\"num\">" + done + "</b></span></span></div>" + '<div class="dash-actions">' + '<button type="button" class="dash-btn solid" data-book-open>' + ic("plus") + "حجز موعد جديد</button>" + '<button type="button" class="dash-btn ghostw" data-appt-today>' + ic("calendar") + "العودة إلى اليوم</button>" + "</div></div>" + '<figure class="dash-photo"><img src="assets/photo-operatory2.jpg" alt="غرفة علاج أسنان مجهزة بكرسي خالٍ"></figure>' + "</section>" + '<div class="appt-toolbar dash-rise" style="--d:80ms"><div class="appt-toolbar-top">' + '<div class="appt-seg" role="group" aria-label="عرض المواعيد">' + '<button type="button" data-appt-view="day" aria-pressed="' + !week + '">' + ic("calendar") + "يوم</button>" + '<button type="button" data-appt-view="week" aria-pressed="' + week + '">' + ic("chart") + "أسبوع</button></div>" + '<div class="appt-date-nav">' + '<button type="button" class="appt-nav-btn" data-appt-nav="-1" aria-label="' + (week ? "الأسبوع السابق" : "اليوم السابق") + '">' + ic("arrow") + "</button>" + '<div class="appt-date-label">' + dateLabel + '<span class="sub">' + (week ? "7 أيام × 4 كراسي · الجمعة إجازة" : date === DB.todayISO ? "اليوم في العيادة · 9 صباحًا – 9 مساءً" : "يوم عمل من 9 صباحًا إلى 9 مساءً") + "</span></div>" + '<button type="button" class="appt-nav-btn" data-appt-nav="1" aria-label="' + (week ? "الأسبوع التالي" : "اليوم التالي") + '" style="transform:scaleX(-1)">' + ic("arrow") + "</button></div>" + (date !== DB.todayISO ? '<button type="button" class="appt-today-btn" data-appt-today>اليوم</button>' : "") + "</div>" + '<div class="appt-filters">' + '<span class="appt-search">' + ic("search") + '<input type="search" data-appt-search placeholder="ابحث باسم المريض أو الهاتف" value="' + esc(S.apptQuery) + '" aria-label="بحث في المواعيد"></span>' + '<label>الطبيب<select data-appt-filter="doc" aria-label="تصفية حسب الطبيب">' + '<option value="all"' + (S.apptDoc === "all" ? " selected" : "") + ">كل الأطباء: " + DB.doctors.length + "</option>" + DB.doctors.map(function (d) {
    return '<option value="' + d.id + '"' + (S.apptDoc === String(d.id) ? " selected" : "") + ">" + esc(d.ar) + "</option>";
  }).join("") + "</select></label>" + '<label>الحالة<select data-appt-filter="status" aria-label="تصفية حسب الحالة">' + '<option value="all"' + (S.apptStatus === "all" ? " selected" : "") + ">كل الحالات</option>" + Object.keys(t("status")).map(function (k) {
    return '<option value="' + k + '"' + (S.apptStatus === k ? " selected" : "") + ">" + t("status")[k] + "</option>";
  }).join("") + "</select></label></div></div>" + '<div class="appt-chair-chips" role="group" aria-label="تصفية حسب الكرسي">' + '<button type="button" data-appt-chair="all" aria-pressed="' + (S.apptChair === "all") + '">' + ic("armchair") + "كل الكراسي الأربعة</button>" + DB.chairs.map(function (ch) {
    return '<button type="button" data-appt-chair="' + ch.no + '" aria-pressed="' + (S.apptChair === String(ch.no)) + '">' + ic("armchair") + "كرسي " + ch.no + " · " + esc(ch.labelAr) + "</button>";
  }).join("") + "</div>" + '<section class="appt-kpis" aria-label="ملخص الفترة">' + '<div class="dash-kpi k-petrol is-count dash-rise" style="--d:60ms"><div class="ic-disc">' + ic("calendar") + '</div>' + '<div class="v"><span class="cur">' + (week ? "مواعيد الأسبوع:" : "مواعيد اليوم:") + '</span><span class="num">' + shown.length + '</span></div>' + '<div class="l">حسب عوامل التصفية الحالية</div>' + '<div class="s">' + ic("armchair") + "<span class=\"cnt\">كراسي العلاج: <span class=\"num\">" + DB.chairs.length + "</span></span></div></div>" + '<div class="dash-kpi k-aqua dash-rise" style="--d:120ms"><div class="ic-disc">' + ic("banknote") + '</div>' + '<div class="v"><span class="num">' + value.toLocaleString("en-US") + '</span><span class="cur">جنيه مصري</span></div>' + '<div class="l">قيمة المواعيد المجدولة</div><div class="s">' + ic("receipt") + "حسب أسعار الإجراءات الحالية</div></div>" + '<div class="dash-kpi k-amber is-count dash-rise" style="--d:180ms"><div class="ic-disc">' + ic("clock") + '</div>' + '<div class="v"><span class="cur">قادم أو بالعيادة:</span><span class="num">' + (confirmed + liveWait) + '</span></div>' + '<div class="l">مواعيد لم تنتهِ بعد</div><div class="s">' + ic("users") + "<span class=\"cnt\">جارٍ ومنتظر: <span class=\"num\">" + liveWait + "</span></span> · <span class=\"cnt\">مؤكد ومجدول: <span class=\"num\">" + confirmed + "</span></span></div></div>" + '<div class="dash-kpi k-green is-count dash-rise" style="--d:240ms"><div class="ic-disc">' + ic("check") + '</div>' + '<div class="v"><span class="cur">الزيارات المكتملة:</span><span class="num">' + done + '</span></div>' + '<div class="l">في الفترة المعروضة</div><div class="s">' + ic("trending") + "<span class=\"cnt\">مواعيد الفترة: <span class=\"num\">" + shown.length + "</span></span></div></div>" + "</section>" + (week ? apptWeekView(date) : isFriday(date) ? '<section class="appt-closed dash-rise"><div class="txt"><h2>الجمعة إجازة العيادة</h2>' + '<p>' + fmtDateAr(date) + ' — لا مواعيد في هذا اليوم. يمكنك الحجز من السبت إلى الخميس، ' + 'من 9 صباحًا إلى 9 مساءً على الكراسي الأربعة.</p>' + '<div class="dash-actions"><button type="button" class="dash-btn solid" data-appt-day="' + addDaysISO(date, 1) + '">' + ic("calendar") + "عرض السبت " + fmtShortAr(addDaysISO(date, 1)) + "</button>" + '<button type="button" class="dash-btn line" data-book-open data-book-date="' + addDaysISO(date, 1) + '">' + ic("plus") + "احجز يوم السبت</button></div></div>" + '<figure class="dash-photo"><img src="assets/photo-operatory2.jpg" alt="غرفة علاج هادئة في يوم الإجازة"></figure></section>' : apptDayLanes(date)) + apptPhotoCards() + "</div>" + '<div class="appt-sticky-book"><div class="t"><b>' + dateLabel + '</b>' + '<span class="cnt">مواعيد الفترة: <span class="num">' + shown.length + '</span></span> · <span class="cnt">القيمة: <span class="num">' + value.toLocaleString("en-US") + "</span> ج.م</span></div>" + '<button type="button" class="dash-btn solid" data-book-open>' + ic("plus") + "حجز موعد</button></div>" + dashMnav("appointments") + (S.booking ? bookingDrawer() : dashDrawer()) + "</div>";
  return html;
}
function newBooking(prefill) {
  prefill = prefill || {};
  var date = prefill.date || (isFriday(S.apptDate) ? addDaysISO(S.apptDate, 1) : S.apptDate);
  return {
    patient: prefill.patient || "",
    phone: prefill.phone || "",
    proc: prefill.proc || "check",
    docId: prefill.docId || 1,
    chair: prefill.chair || 1,
    date: date,
    time: "",
    tooth: prefill.tooth || "",
    notes: "",
    duration: PROC_DUR[prefill.proc || "check"]
  };
}
function bookingDrawer() {
  var b = S.booking,
    dur = b.duration || PROC_DUR[b.proc],
    price = PROC[b.proc].price;
  var matched = DB.patients.filter(function (p) {
    return p.ar === (b.patient || "").trim();
  })[0];
  var friday = isFriday(b.date);
  var slots = BOOK_SLOTS.map(function (tm) {
    var conflict = friday ? "العيادة مغلقة يوم الجمعة" : slotConflict(b.date, tm, dur, b.chair, b.docId);
    return '<button type="button" data-book-slot="' + tm + '" aria-pressed="' + (b.time === tm) + '"' + (conflict ? ' disabled title="' + conflict + '"' : "") + '><span class="num">' + tm + "</span></button>";
  }).join("");
  var missing = bookMissing(b);
  return '<div class="dash-scrim" data-book-close></div>' + '<aside class="dash-drawer book-drawer" role="dialog" aria-modal="true" aria-label="حجز موعد جديد">' + '<figure class="dash-photo dr-photo"><img src="assets/photo-care.jpg" alt="جلسة علاج أسنان داخل العيادة"></figure>' + '<div class="dr-body"><div class="dr-top"><div><h2>حجز موعد جديد</h2>' + '<div class="muted3" style="margin-top:7px;font-size:15.5px">اختر المريض والإجراء والكرسي، ' + 'وستظهر الأوقات المتاحة فقط بعد فحص تعارض الكرسي والطبيب.</div></div>' + '<button type="button" class="dash-close" data-book-close aria-label="إغلاق">' + ic("x") + "</button></div>" + '<form class="book-form" id="bookForm" novalidate>' + '<div class="book-error' + (S.bookError ? " show" : "") + '" role="alert">' + ic("alert") + "<span>" + esc(S.bookError) + "</span></div>" + '<div class="book-field"><label for="bkPatient">' + ic("users") + "المريض</label>" + '<div class="book-combo">' + '<input id="bkPatient" data-book-text="patient" role="combobox" aria-expanded="false" ' + 'aria-controls="bkPatientList" aria-autocomplete="list" autocomplete="off" ' + 'placeholder="اكتب اسم مريض مسجل أو اسمًا جديدًا" value="' + esc(b.patient) + '">' + '<ul class="book-listbox" id="bkPatientList" role="listbox" ' + 'aria-label="اقتراحات المرضى المسجلين" hidden></ul>' + '<div class="book-nomatch" id="bkNoMatch" role="status" hidden></div></div>' + '<div class="hint2"><span class="cnt">المرضى المسجلون: <span class="num">' + DB.patients.length + '</span></span> — ابحث بالاسم أو رقم الهاتف، أو اكتب اسمًا جديدًا مع رقم الهاتف.</div></div>' + '<div class="book-field"><label for="bkPhone">' + ic("phone") + "رقم الموبايل</label>" + '<input id="bkPhone" data-book-text="phone" type="tel" inputmode="tel" dir="ltr" style="text-align:end" ' + 'placeholder="+20 1xx xxx xxxx" value="' + esc(b.phone || (matched ? matched.phone : "")) + '">' + '<div class="hint2">' + (matched ? "مريض مسجل " + matched.id + " — هذا رقمه في الملف، عدّله فقط عند الحاجة." : "رقم مصري بصيغة +20، مطلوب لتسجيل مريض جديد.") + "</div></div>" + '<div class="book-2col"><div class="book-field"><label for="bkProc">' + ic("tooth") + "الإجراء</label>" + '<select id="bkProc" data-book-field="proc">' + Object.keys(PROC).map(function (k) {
    return '<option value="' + k + '"' + (b.proc === k ? " selected" : "") + ">" + procName(k) + " · " + PROC[k].price.toLocaleString("en-US") + " ج.م</option>";
  }).join("") + "</select></div>" + '<div class="book-field"><label for="bkDur">' + ic("clock") + "مدة الجلسة</label>" + '<select id="bkDur" data-book-field="duration">' + [20, 30, 45, 60, 90, 120].map(function (m) {
    return '<option value="' + m + '"' + (dur === m ? " selected" : "") + ">" + m + " دقيقة</option>";
  }).join("") + "</select>" + '<div class="hint2">المدة الافتراضية للإجراء ' + PROC_DUR[b.proc] + " دقيقة.</div></div></div>" + (TOOTH_PROCS[b.proc] ? '<div class="book-field"><label for="bkTooth">' + ic("tooth") + "رقم السن FDI</label>" + '<input id="bkTooth" data-book-text="tooth" type="number" min="11" max="48" step="1" ' + 'placeholder="مثال: 26" value="' + esc(b.tooth) + '">' + '<div class="hint2">ترقيم FDI: 11–18، 21–28، 31–38، 41–48.</div></div>' : "") + '<div class="book-field"><label for="bkDoc">' + ic("steth") + "الطبيب</label>" + '<select id="bkDoc" data-book-field="docId">' + DB.doctors.map(function (d) {
    return '<option value="' + d.id + '"' + (b.docId === d.id ? " selected" : "") + ">" + esc(d.ar) + " — " + esc(d.specAr) + "</option>";
  }).join("") + "</select></div>" + '<div class="book-field"><label>' + ic("armchair") + "الكرسي</label>" + '<div class="book-chairs" role="group" aria-label="اختيار الكرسي">' + DB.chairs.map(function (ch) {
    return '<button type="button" data-book-chair="' + ch.no + '" aria-pressed="' + (b.chair === ch.no) + '">' + ic("armchair") + '<b>كرسي <span class="num">' + ch.no + "</span></b><span>" + esc(ch.labelAr) + "</span></button>";
  }).join("") + "</div></div>" + '<div class="book-field"><label for="bkDate">' + ic("calendar") + "التاريخ</label>" + '<input id="bkDate" data-book-field="date" type="date" aria-label="تاريخ الموعد" value="' + b.date + '" min="2026-10-01" max="2027-01-31">' + '<div class="hint2">' + fmtDateAr(b.date) + (friday ? " — العيادة مغلقة يوم الجمعة، اختر يومًا آخر." : " · العمل 9 صباحًا – 9 مساءً") + "</div></div>" + '<div class="book-field"><label>' + ic("clock") + "الوقت المتاح على كرسي " + b.chair + "</label>" + '<div class="book-slots" role="group" aria-label="أوقات الحجز">' + slots + "</div>" + '<div class="hint2">الأوقات المشطوبة متعارضة مع موعد قائم على الكرسي أو مع الطبيب المختار.</div></div>' + '<div class="book-field"><label for="bkNotes">' + ic("file") + "ملاحظة للاستقبال (اختياري)</label>" + '<textarea id="bkNotes" data-book-text="notes" placeholder="مثال: تأكيد هاتفي قبل الموعد بيوم">' + esc(b.notes) + "</textarea></div>" + '<div class="book-summary" aria-label="ملخص الحجز">' + '<div class="row"><span>الإجراء</span><b>' + procName(b.proc) + (TOOTH_PROCS[b.proc] && b.tooth ? ' · <span class="num">FDI ' + esc(b.tooth) + "</span>" : "") + "</b></div>" + '<div class="row"><span>الموعد</span><b>' + fmtShortAr(b.date) + (b.time ? " · " + dashTime(b.time) + " – " + dashTime(minsTime(timeMins(b.time) + dur)) : " · اختر وقتًا") + "</b></div>" + '<div class="row"><span>الطبيب والكرسي</span><b>' + esc(dbDoctor(b.docId).ar) + " · كرسي " + b.chair + "</b></div>" + '<div class="row"><span>المريض والموبايل</span><b>' + esc(b.patient || "—") + (matched || b.phone ? ' · <span class="num" dir="ltr">' + esc(b.phone || matched.phone) + "</span>" : "") + "</b></div>" + '<div class="row"><span>المدة</span><b><span class="num">' + dur + "</span> دقيقة</b></div>" + '<div class="row total"><span>سعر الإجراء</span><b><span class="num">' + price.toLocaleString("en-US") + "</span> ج.م</b></div></div>" + '<div class="dash-dr-acts" style="margin-top:2px"><div class="book-submit-row">' + '<button type="submit" class="dash-btn solid" data-book-submit aria-describedby="bookReason"' + (missing.length ? ' disabled aria-disabled="true"' : "") + ">" + ic("check") + "تأكيد الحجز</button>" + '<span class="book-reason' + (missing.length ? "" : " ready") + '" id="bookReason" role="status">' + ic(missing.length ? "alert" : "check") + bookReasonText(missing) + "</span></div>" + '<button type="button" class="dash-btn line" data-book-close>' + ic("x") + "إلغاء</button>" + "</div></form></div></aside>";
}
function bookMissing(b) {
  var m = [];
  if (!(b.patient || "").trim()) m.push("المريض");
  if (TOOTH_PROCS[b.proc] && !validFDI(parseInt(b.tooth, 10))) m.push("رقم السن");
  if (!b.time) m.push("الوقت");
  return m;
}
function bookReasonText(missing) {
  return missing.length ? "اختار " + missing.join(" و") + " عشان تفعّل التأكيد" : "جاهز للتأكيد — راجع الملخص ثم أكّد الحجز";
}
function updateBookSubmit() {
  if (!S.booking) return;
  var missing = bookMissing(S.booking);
  var btn = document.querySelector("[data-book-submit]");
  var reason = document.getElementById("bookReason");
  if (btn) {
    btn.disabled = missing.length > 0;
    if (missing.length) __tunnel.setAttr(btn, "aria-disabled", "true");else btn.removeAttribute("aria-disabled");
  }
  if (reason) {
    reason.className = "book-reason" + (missing.length ? "" : " ready");
    __tunnel.setInnerHTML(reason, ic(missing.length ? "alert" : "check") + bookReasonText(missing), "innerHTML");
  }
}
function bookPatientMatches(q) {
  q = (q || "").trim();
  var digits = q.replace(/[^0-9]/g, "");
  var list = q ? DB.patients.filter(function (p) {
    return p.ar.indexOf(q) > -1 || digits && p.phone.replace(/[^0-9]/g, "").indexOf(digits) > -1;
  }) : DB.patients.slice(0, 8);
  return list.slice(0, 8);
}
function renderBookList() {
  var list = document.getElementById("bkPatientList");
  var input = document.getElementById("bkPatient");
  var nomatch = document.getElementById("bkNoMatch");
  if (!list || !S.booking) return;
  var ms = bookPatientMatches(S.booking.patient);
  S.bookMatches = ms.map(function (p) {
    return p.id;
  });
  if (S.bookActive >= ms.length) S.bookActive = ms.length - 1;
  __tunnel.setInnerHTML(list, ms.map(function (p, i) {
    return '<li role="option" id="bk-opt-' + p.id + '" data-book-option="' + p.id + '" aria-selected="' + (i === S.bookActive) + '"><span class="nm">' + esc(p.ar) + "</span>" + '<span class="meta"><span class="num">' + p.id + '</span> · <span class="num" dir="ltr">' + p.phone + "</span>" + (p.allergy ? " · حساسية: " + esc(p.allergy) : "") + "</span></li>";
  }).join(""), "innerHTML");
  var open = !!S.bookListOpen && ms.length > 0;
  list.hidden = !open;
  if (input) {
    __tunnel.setAttr(input, "aria-expanded", open ? "true" : "false");
    if (open && S.bookActive >= 0 && ms[S.bookActive]) __tunnel.setAttr(input, "aria-activedescendant", "bk-opt-" + ms[S.bookActive].id);else input.removeAttribute("aria-activedescendant");
  }
  if (nomatch) {
    var show = !!S.bookListOpen && !ms.length && (S.booking.patient || "").trim().length > 0;
    nomatch.hidden = !show;
    if (show) nomatch.textContent = "لا مريض مطابق — سيُسجل «" + S.booking.patient.trim() + "» كمريض جديد برقم الهاتف.";
  }
}
function chooseBookPatient(id) {
  var p = dbPatient(id);
  if (!p || !S.booking) return;
  S.booking.patient = p.ar;
  S.booking.phone = p.phone;
  S.bookListOpen = false;
  S.bookActive = -1;
  S.bookError = "";
  renderStage(false);
  animateDrawer();
  setTimeout(function () {
    var f = document.getElementById("bkPatient");
    if (f) {
      f.focus();
      try {
        f.setSelectionRange(f.value.length, f.value.length);
      } catch (err) {}
    }
  }, 90);
}
function validFDI(n) {
  return [11, 12, 13, 14, 15, 16, 17, 18, 21, 22, 23, 24, 25, 26, 27, 28, 31, 32, 33, 34, 35, 36, 37, 38, 41, 42, 43, 44, 45, 46, 47, 48].indexOf(n) > -1;
}
function submitBooking() {
  var b = S.booking;
  function fail(msg) {
    S.bookError = msg;
    renderStage(false);
    animateDrawer();
    var e = document.querySelector(".book-error");
    if (e) e.scrollIntoView({
      block: "center",
      behavior: "smooth"
    });
  }
  var name = (b.patient || "").trim();
  if (!name) return fail("اكتب اسم المريض أو اختره من القائمة المسجلة.");
  if (isFriday(b.date)) return fail("العيادة مغلقة يوم الجمعة — اختر يومًا من السبت إلى الخميس.");
  if (!b.time) return fail("اختر وقتًا متاحًا من شبكة الأوقات.");
  var tooth = null;
  if (TOOTH_PROCS[b.proc]) {
    tooth = parseInt(b.tooth, 10);
    if (!validFDI(tooth)) return fail("هذا الإجراء مرتبط بسن — أدخل رقم سن صحيح بترقيم FDI، مثال 26.");
  }
  var dur = b.duration || PROC_DUR[b.proc];
  var conflict = slotConflict(b.date, b.time, dur, b.chair, b.docId);
  if (conflict) return fail(conflict + " — اختر وقتًا أو كرسيًا أو طبيبًا آخر.");
  var patient = DB.patients.filter(function (p) {
    return p.ar === name;
  })[0];
  var rawPhone = (b.phone || (patient ? patient.phone : "")).trim();
  var digits = rawPhone.replace(/[^0-9]/g, "");
  if (digits.indexOf("20") === 0) digits = digits.slice(2);
  if (digits.indexOf("0") === 0) digits = digits.slice(1);
  var phoneOk = /^1[0125][0-9]{8}$/.test(digits);
  var fmtPhone = phoneOk ? "+20 " + digits.slice(0, 3) + " " + digits.slice(3, 6) + " " + digits.slice(6) : rawPhone;
  if (rawPhone && !phoneOk) return fail("رقم الموبايل غير صحيح — أدخل رقمًا مصريًا بصيغة +20 1xx xxx xxxx.");
  if (!patient) {
    if (!phoneOk) return fail("هذا اسم جديد — أدخل رقم موبايل مصري صحيحًا بصيغة +20 لتسجيل المريض قبل الحجز.");
    var maxP = DB.patients.reduce(function (m, p) {
      return Math.max(m, parseInt(p.id.slice(2), 10) || 0);
    }, 0);
    patient = {
      id: "P-" + ("0000" + (maxP + 1)).slice(-4),
      ar: name,
      en: name,
      age: 30,
      phone: fmtPhone,
      blood: "—",
      allergy: null,
      registered: DB.todayISO
    };
    DB.patients.push(patient);
  }
  var maxA = DB.appointments.reduce(function (m, a) {
    return Math.max(m, parseInt(a.id.slice(2), 10) || 0);
  }, 0);
  var appt = {
    id: "A-" + ("0000" + (maxA + 1)).slice(-4),
    date: b.date,
    time: b.time,
    patientId: patient.id,
    docId: b.docId,
    proc: b.proc,
    tooth: tooth,
    chair: b.chair,
    status: "confirmed",
    paid: 0,
    method: null,
    duration: dur,
    notes: (b.notes || "").trim()
  };
  DB.appointments.push(appt);
  DB.appointments.sort(function (x, y) {
    return x.date + x.time < y.date + y.time ? -1 : 1;
  });
  if (patient && fmtPhone) patient.phone = fmtPhone;
  S.booking = null;
  S.bookError = "";
  S.apptDate = b.date;
  S.apptView = "day";
  S.apptChair = "all";
  S.apptDoc = "all";
  S.apptStatus = "all";
  S.apptQuery = "";
  toast("تم حجز موعد " + patient.ar + " — " + fmtShortAr(b.date) + " " + b.time + " على كرسي " + b.chair);
  openDrawer(appt.id);
}
var PF_STATE_ORDER = ["healthy", "filling", "crown", "extracted", "root", "implant", "treating"];
var PF_STATES = {
  healthy: {
    ar: "سليم",
    fill: "#FFFFFF",
    sw: "#FFFFFF"
  },
  filling: {
    ar: "حشو",
    fill: "#E8A33D",
    sw: "#E8A33D"
  },
  crown: {
    ar: "تاج",
    fill: "#5B3A8E",
    sw: "#5B3A8E"
  },
  extracted: {
    ar: "خلع",
    fill: "#DCE8EC",
    sw: "linear-gradient(45deg,transparent 42%,#5E7A84 42%,#5E7A84 58%,transparent 58%),linear-gradient(-45deg,transparent 42%,#5E7A84 42%,#5E7A84 58%,transparent 58%),#DCE8EC"
  },
  root: {
    ar: "جذور",
    fill: "#0E3A45",
    sw: "linear-gradient(90deg,#0E3A45 40%,#2BB3A3 40%,#2BB3A3 60%,#0E3A45 60%)"
  },
  implant: {
    ar: "زراعة",
    fill: "#2E7FC2",
    sw: "repeating-linear-gradient(180deg,#2E7FC2 0 4px,#FFFFFF 4px 6px)"
  },
  treating: {
    ar: "تحت العلاج",
    fill: "PATTERN",
    sw: "radial-gradient(circle at 50% 38%,#D64545 0 26%,transparent 28%),repeating-linear-gradient(45deg,#2BB3A3 0 5px,#FFFFFF 5px 10px)"
  }
};
function pfSwatch(k) {
  var extra = k === "extracted" ? 'border-style:dashed;border-color:#5E7A84;' : "";
  return '<span class="sw" style="background:' + PF_STATES[k].sw + ";" + extra + '"></span>';
}
var PF_TEETH = {
  11: {
    state: "healthy",
    diag: "تآكل بسيط في الحافة القاطعة — تحت الملاحظة",
    plan: "ملاحظة في الزيارة القادمة"
  },
  15: {
    state: "treating",
    diag: "حشو مجدول في موعد 27 ديسمبر",
    plan: "حشو تجميلي — 27 ديسمبر، كرسي 2"
  },
  16: {
    state: "filling",
    diag: "حشو قديم سليم",
    plan: "متابعة دورية"
  },
  24: {
    state: "crown",
    diag: "تركيبة سابقة (2023) بحالة جيدة",
    plan: "لا إجراء"
  },
  25: {
    state: "filling",
    diag: "حشو تجميلي أُنجز في زيارة 16 ديسمبر",
    plan: "متابعة دورية"
  },
  26: {
    state: "root",
    diag: "علاج جذور مكتمل 15 ديسمبر — تركيبة زيركون قيد التنفيذ اليوم",
    plan: "تركيبة زيركون (اليوم، كرسي 1)"
  },
  36: {
    state: "treating",
    diag: "تسوس سطحي إطباقي",
    plan: "حشو تجميلي — 29 ديسمبر"
  },
  38: {
    state: "treating",
    diag: "كسر جزئي في حدبة",
    plan: "تقييم في الزيارة القادمة"
  },
  46: {
    state: "extracted",
    diag: "سن مفقود منذ 2024",
    plan: "زراعة مقترحة — لم تُعتمد بعد"
  }
};
function pfInfo(fdi) {
  return PF_TEETH[fdi] || {
    state: "healthy",
    diag: "لا ملاحظات مسجلة — السن سليم في آخر فحص",
    plan: "لا إجراء مخطط"
  };
}
function pfCounts() {
  var c = {};
  PF_STATE_ORDER.forEach(function (k) {
    c[k] = 0;
  });
  [11, 12, 13, 14, 15, 16, 17, 18, 21, 22, 23, 24, 25, 26, 27, 28, 31, 32, 33, 34, 35, 36, 37, 38, 41, 42, 43, 44, 45, 46, 47, 48].forEach(function (f) {
    c[pfInfo(f).state]++;
  });
  return c;
}
function pfToothSVG(fdi, state, upper) {
  var pos = fdi % 10,
    molar = pos >= 6,
    premolar = pos === 4 || pos === 5;
  var fill = PF_STATES[state].fill;
  var defs = "";
  if (fill === "PATTERN") {
    fill = "url(#pfSt" + fdi + ")";
    defs = '<defs><pattern id="pfSt' + fdi + '" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' + '<rect width="7" height="7" fill="#FFFFFF"/><rect width="3.5" height="7" fill="#2BB3A3"/></pattern></defs>';
  }
  var crown, roots;
  if (molar) {
    crown = "M4 4 Q15 0 26 4 L25 16 Q15 20 5 16 Z";
    roots = '<path d="M8 17 L10 30 Q11 33 13 30 L14 19 M22 17 L20 30 Q19 33 17 30 L16 19" fill="' + fill + '" stroke="#0E3A45" stroke-width="1.5"/>';
  } else if (premolar || pos === 3) {
    crown = "M6 6 Q15 0 24 6 L23 16 Q15 20 7 16 Z";
    roots = '<path d="M11 18 L13.5 32 Q15 35 16.5 32 L19 18" fill="' + fill + '" stroke="#0E3A45" stroke-width="1.5"/>';
  } else {
    crown = "M7 4 Q15 1 23 4 L22 16 Q15 19 8 16 Z";
    roots = '<path d="M11 17 L13.5 31 Q15 34 16.5 31 L19 17" fill="' + fill + '" stroke="#0E3A45" stroke-width="1.5"/>';
  }
  var extra = "";
  if (state === "extracted") extra = '<path d="M7 7 L23 25 M23 7 L7 25" stroke="#5E7A84" stroke-width="2.6" stroke-linecap="round"/>';
  if (state === "implant") extra = '<path d="M9.5 20.5 h11 M10.5 24.5 h9 M11.5 28.5 h7" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>';
  if (state === "root") extra = '<path d="M15 6 L15 27" stroke="#2BB3A3" stroke-width="2.2" stroke-linecap="round"/>';
  if (state === "treating") extra = '<circle cx="15" cy="10" r="3.2" fill="#D64545" stroke="#0E3A45" stroke-width="1.2"/>';
  var dash = state === "extracted" ? ' stroke-dasharray="3.5 3"' : "";
  var inner = defs + roots + '<path d="' + crown + '" fill="' + fill + '" stroke="#0E3A45" stroke-width="1.6"' + dash + '/>' + extra;
  var flip = upper ? "" : ' transform="translate(0 36) scale(1 -1)"';
  return '<svg viewBox="0 0 30 36" aria-hidden="true"><g' + flip + ">" + inner + "</g></svg>";
}
function pfQuad(cls, label, list, upper, startIdx) {
  return '<div class="pf-quad ' + cls + '"><div class="pf-quad-label"><i></i>' + label + ' · <span class="num">' + list[0] + "–" + list[list.length - 1] + "</span></div>" + '<div class="pf-teeth">' + list.map(function (fdi, i) {
    var st = pfInfo(fdi).state;
    return '<button type="button" class="pf-tooth' + (S.pfTooth === fdi ? " sel" : "") + (S.pfHighlight && S.pfHighlight !== st ? " dim" : "") + '" style="--d:' + (startIdx + i) * 28 + 'ms" data-pf-tooth="' + fdi + '" aria-pressed="' + (S.pfTooth === fdi) + '" aria-label="سن ' + fdi + " — " + PF_STATES[st].ar + '">' + pfToothSVG(fdi, st, upper) + '<span class="tn">' + fdi + "</span></button>";
  }).join("") + "</div></div>";
}
function pfToothDetail() {
  var fdi = S.pfTooth,
    info = pfInfo(fdi),
    st = PF_STATES[info.state];
  var quad = fdi < 20 ? "الفك العلوي · يمين المريض" : fdi < 30 ? "الفك العلوي · يسار المريض" : fdi < 40 ? "الفك السفلي · يسار المريض" : "الفك السفلي · يمين المريض";
  var visits = DB.appointments.filter(function (a) {
    return a.patientId === (window.__CUR || "P-0148") && a.tooth === fdi;
  }).sort(function (x, y) {
    return x.date + x.time < y.date + y.time ? 1 : -1;
  });
  var steps = PLAN.concat(S.pfPlanExtra).filter(function (s) {
    return s.tooth === fdi;
  });
  var hist = visits.map(function (a) {
    return '<div class="hi"><b>' + procName(a.proc) + "</b> · " + fmtShortAr(a.date) + " · " + esc(dbDoctor(a.docId).ar) + " · كرسي " + a.chair + " · " + t("status")[a.status] + "</div>";
  }).join("") + steps.map(function (s) {
    return '<div class="hi"><b>' + procName(s.proc) + "</b> · خطوة خطة: " + (s.state === "done" ? "مكتملة" : s.state === "now" ? "جارية اليوم" : "معتمدة") + " · " + (s.dateAr || fmtShortAr(s.date)) + "</div>";
  }).join("");
  return '<aside class="pf-tooth-detail" id="pfToothDetail" aria-label="تفاصيل السن ' + fdi + '">' + '<div class="pf-td-top"><div class="pf-td-no"><b class="num">' + fdi + '</b><span>FDI</span></div>' + '<div><div style="font-size:20px;font-weight:800;color:var(--petrol);line-height:1.5">سن ' + '<span class="num">' + fdi + "</span></div>" + '<div class="muted3">' + quad + "</div>" + '<span class="pf-td-state" style="margin-top:10px;background:#F2F8F9;border-color:var(--line);color:var(--petrol)">' + pfSwatch(info.state) + st.ar + "</span></div></div>" + '<div class="pf-td-mid"><div>' + kv("التشخيص", esc(info.diag)) + kv("العلاج المخطط", esc(info.plan)) + "</div>" + (hist ? '<div class="pf-cond-label" style="margin-top:18px">زيارات وخطوات مرتبطة بالسن</div>' + '<div class="pf-td-hist">' + hist + "</div>" : '<p class="muted3" style="margin-top:16px;font-size:15px">لا زيارات أو خطوات خطة مرتبطة بهذا السن.</p>') + "</div>" + '<div class="pf-td-cond"><div class="pf-cond-label">تحديث حالة السن</div>' + '<div class="pf-cond-grid" role="group" aria-label="حالة السن ' + fdi + '">' + PF_STATE_ORDER.map(function (k) {
    return '<button type="button" data-pf-cond="' + k + '" class="' + (info.state === k ? "on" : "") + '" aria-pressed="' + (info.state === k) + '">' + pfSwatch(k) + PF_STATES[k].ar + "</button>";
  }).join("") + "</div></div></aside>";
}
function pfChart() {
  var counts = pfCounts();
  var recorded = 32 - counts.healthy;
  return '<section class="pf-chart-panel dash-rise" style="--d:80ms" aria-label="مخطط الأسنان FDI">' + '<header><span class="h-ic">' + ic("tooth") + '</span><div><h2>مخطط الأسنان <span class="num">FDI</span></h2>' + '<div class="h-sub"><span class="cnt">الأسنان الدائمة: <span class="num">32</span></span> — اضغط أي سن لعرض حالته وتشخيصه وخطة علاجه</div></div>' + '<div class="h-end"><span class="dash-count"><span class="cnt">الأسنان بحالات مسجلة: <span class="num">' + recorded + "</span></span></span></div></header>" + '<div class="pf-chart-body"><div class="pf-chart">' + '<div class="pf-jawlabels"><span>يسار المريض</span><span class="mid">الفك العلوي · FDI · الفك السفلي</span><span>يمين المريض</span></div>' + '<div class="pf-quads">' + pfQuad("q-ur", "الفك العلوي · يمين المريض", [18, 17, 16, 15, 14, 13, 12, 11], true, 0) + pfQuad("q-ul", "الفك العلوي · يسار المريض", [21, 22, 23, 24, 25, 26, 27, 28], true, 8) + pfQuad("q-lr", "الفك السفلي · يمين المريض", [48, 47, 46, 45, 44, 43, 42, 41], false, 16) + pfQuad("q-ll", "الفك السفلي · يسار المريض", [31, 32, 33, 34, 35, 36, 37, 38], false, 24) + "</div>" + '<div class="pf-legend" role="group" aria-label="دليل حالات الأسنان">' + PF_STATE_ORDER.map(function (k) {
    return '<button type="button" data-pf-legend="' + k + '" aria-pressed="' + (S.pfHighlight === k) + '">' + pfSwatch(k) + PF_STATES[k].ar + ': <span class="n num">' + counts[k] + "</span></button>";
  }).join("") + "</div>" + '<p class="pf-chart-hint">' + ic("tooth") + "المخطط يُقرأ كما لو واجهت المريض: يمينه على يسارك. اضغط حالة في الدليل لإبراز أسنانها، واضغطها مجددًا للإلغاء.</p>" + "</div>" + pfToothDetail() + "</div></section>";
}
function pfRail() {
  var tt = invTotals();
  return '<aside class="pf-rail" aria-label="الحساسية والتشخيص">' + '<div class="box allergy"><div class="t">' + ic("alert") + "حساسية موثقة — بنسلين</div>" + "<p>حساسية من البنسلين موثقة في التاريخ المرضي منذ التسجيل. انتبه قبل أي إجراء أو وصفة، " + "والجلسة الجارية اليوم على كرسي 1 ضمن هذا التنبيه.</p></div>" + '<div class="box diag"><div class="t">' + ic("steth") + "التشخيص الرئيسي</div>" + "<p>تسوس عميق سن <span class=\"num\">26</span> عولج جذريًا 15 ديسمبر، والتركيبة الزيركون " + "تُنفذ اليوم. تسوس سطحي سن <span class=\"num\">36</span> مجدول حشوه 29 ديسمبر، " + "وكسر جزئي سن <span class=\"num\">38</span> يحتاج تقييمًا.</p></div>" + '<div class="pf-rail-card pf-plan-card"><h2>' + ic("file") + "الخطة والمستحق</h2>" + '<div style="margin-top:8px">' + kv("خطة العلاج", "تركيبة 26 اليوم · حشو 36 في 29 ديسمبر") + kv("فاتورة INV-2026-0148", "متبقي " + money(tt.due) + " ج.م · استحقاق 29 ديسمبر") + kv("حشو لم يُفوتر بعد", money(900) + " ج.م") + "</div>" + '<div class="pf-due">' + ic("wallet") + '<span class="amt"><span class="num">' + (PATIENT.total - PATIENT.paid).toLocaleString("en-US") + '</span> ج.م</span>' + '<span class="lbl">إجمالي المستحق على الملف</span></div></div>' + '<div class="pf-rail-card pf-medical-card"><h2>' + ic("shield") + "بيانات طبية</h2>" + '<div style="margin-top:8px">' + kv("فصيلة الدم", '<span dir="ltr">' + PATIENT.blood + "</span>") + kv("أمراض مزمنة", "لا يوجد مسجل") + kv("أدوية حالية", "لا يوجد") + kv("عمليات سابقة", "استئصال زائدة 2019") + kv("مسجلة منذ", "2 ديسمبر 2026") + "</div></div></aside>";
}
function pfPlanStepsHTML() {
  return PLAN.concat(S.pfPlanExtra).map(function (s, i) {
    var icon = s.state === "done" ? "check" : s.state === "now" ? "armchair" : "calendar";
    var stateAr = s.state === "done" ? "مكتملة" : s.state === "now" ? "جارية الآن على الكرسي" : "معتمدة ومجدولة";
    var dateAr = s.dateAr || fmtShortAr(s.date);
    var docAr = s.docId ? " · " + esc(dbDoctor(s.docId).ar) : "";
    return '<div class="pf-plan-step ' + s.state + '" style="--d:' + i * 70 + 'ms">' + '<span class="st">' + ic(icon) + "</span>" + '<div><div class="tt">' + procName(s.proc) + (s.tooth ? ' — سن <span class="num">' + s.tooth + "</span>" : "") + "</div>" + '<div class="dd">' + stateAr + " · " + dateAr + docAr + "</div></div>" + '<div class="amt"><span class="num">' + (s.price != null ? s.price : PROC[s.proc].price).toLocaleString("en-US") + "</span> ج.م</div></div>";
  }).join("");
}
function pfOverview() {
  var pct = PATIENT.total ? Math.min(100, Math.round(PATIENT.paid / PATIENT.total * 100)) : 0;
  var shots = [["photo-instruments.jpg", "shield", "تعقيم لكل جلسة", "أدوات معقمة مجهزة قبل كل إجراء", "أدوات أسنان معقمة على صينية"], ["photo-operatory.jpg", "armchair", "غرفة علاج مجهزة", "كراسي العلاج الأربعة في فرع مدينة نصر", "غرفة علاج أسنان مجهزة"]];
  return '<section class="pf-panel" role="tabpanel" aria-label="نظرة عامة">' + '<header><span class="h-ic">' + ic("activity") + '</span><div><h2>نظرة عامة على الملف</h2>' + '<div class="h-sub">خطة العلاج النشطة، والموقف المالي، والجلسة الجارية والقادمة</div></div></header>' + '<div class="body"><div class="pf-grid2"><div>' + '<h3 style="margin:0 0 6px;font-size:20px;font-weight:800;color:var(--petrol)">خطة العلاج النشطة</h3>' + pfPlanStepsHTML() + '<div class="pf-next">' + '<div class="pf-next-card live"><div class="k">' + ic("armchair") + "الجلسة الجارية الآن</div>" + '<div class="v">تركيبة زيركون — سن <span class="num">26</span></div>' + '<div class="s">اليوم 4:00 م · كرسي 1 · د. أحمد الشريف</div></div>' + '<div class="pf-next-card"><div class="k">' + ic("calendar") + "الموعد القادم</div>" + '<div class="v">حشو تجميلي — سن <span class="num">15</span></div>' + '<div class="s">27 ديسمبر 10:45 ص · كرسي 2 · د. سارة منصور</div></div>' + "</div></div>" + '<div class="pf-money"><h3>' + ic("wallet") + "الموقف المالي للملف</h3>" + '<div class="row"><span>إجمالي خطة العلاج</span><b><span class="num">' + PATIENT.total.toLocaleString("en-US") + "</span> ج.م</b></div>" + '<div class="row"><span>المدفوع حتى اليوم</span><b><span class="num">' + PATIENT.paid.toLocaleString("en-US") + "</span> ج.م</b></div>" + '<div class="row due"><span>المتبقي المستحق</span><b><span class="num">' + (PATIENT.total - PATIENT.paid).toLocaleString("en-US") + "</span> ج.م</b></div>" + '<div class="track"><div class="fill" style="width:' + pct + '%"></div></div>' + '<div class="pct">المسدّد <span class="num">' + pct + "%</span> من الخطة · دفعة اليوم " + '<span class="num">2,000</span> ج.م نقدي</div></div></div>' + '<div class="dash-strip-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:22px">' + shots.map(function (sh, i) {
    return '<figure class="dash-shot" style="--d:' + i * 90 + 'ms;height:230px"><img src="assets/' + sh[0] + '" alt="' + sh[4] + '" loading="lazy"><figcaption><span class="cap-t">' + ic(sh[1]) + sh[2] + '</span><span class="cap-s">' + sh[3] + "</span></figcaption></figure>";
  }).join("") + "</div></div></section>";
}
function pfTimelineEntries() {
  var entries = [];
  DB.appointments.filter(function (a) {
    return a.patientId === (window.__CUR || "P-0148");
  }).forEach(function (a) {
    entries.push({
      date: a.date,
      time: a.time,
      kind: a.status === "progress" ? "live" : a.status === "completed" ? "done" : "future",
      title: procName(a.proc) + (a.tooth ? ' — سن <span class="num">' + a.tooth + "</span>" : ""),
      dateLabel: fmtDateAr(a.date),
      timeLabel: dashTime(a.time),
      doc: esc(dbDoctor(a.docId).ar),
      chair: a.chair,
      status: a.status,
      amount: a.paid || PROC[a.proc].price,
      amountLabel: a.paid ? "محصّل" : "سعر الإجراء"
    });
  });
  entries.push({
    date: "2026-12-15",
    time: "12:00",
    kind: "done",
    title: 'علاج جذور — سن <span class="num">26</span>',
    dateLabel: fmtDateAr("2026-12-15"),
    timeLabel: "",
    doc: "خطوة مكتملة من خطة العلاج",
    chair: null,
    status: "completed",
    amount: 2500,
    amountLabel: "ضمن فاتورة INV-2026-0148"
  });
  entries.push({
    date: "2026-12-08",
    time: "12:00",
    kind: "done",
    title: "كشف وتشخيص وأشعة بانوراما",
    dateLabel: fmtDateAr("2026-12-08"),
    timeLabel: "",
    doc: "تشخيص: تسوس عميق 26 وتسوس سطحي 36 — اعتُمدت الخطة",
    chair: null,
    status: "completed",
    amount: 250,
    amountLabel: "أشعة ضمن الفاتورة"
  });
  entries.push({
    date: "2026-12-02",
    time: "12:00",
    kind: "done",
    title: "تسجيل المريضة وإنشاء الملف P-0148",
    dateLabel: fmtDateAr("2026-12-02"),
    timeLabel: "",
    doc: "حساسية البنسلين وُثقت في التاريخ المرضي",
    chair: null,
    status: "completed",
    amount: null,
    amountLabel: ""
  });
  entries.push({
    date: "2026-12-29",
    time: "12:00",
    kind: "future",
    title: 'حشو تجميلي — سن <span class="num">36</span>',
    dateLabel: fmtDateAr("2026-12-29"),
    timeLabel: "",
    doc: "خطوة معتمدة في خطة العلاج",
    chair: null,
    status: "scheduled",
    amount: 900,
    amountLabel: "سعر الإجراء"
  });
  S.pfPlanExtra.forEach(function (s) {
    entries.push({
      date: s.date,
      time: "12:00",
      kind: "future",
      title: procName(s.proc) + (s.tooth ? ' — سن <span class="num">' + s.tooth + "</span>" : ""),
      dateLabel: fmtDateAr(s.date),
      timeLabel: "",
      doc: "خطوة مضافة لخطة العلاج" + (s.docId ? " · " + esc(dbDoctor(s.docId).ar) : ""),
      chair: null,
      status: "scheduled",
      amount: PROC[s.proc].price,
      amountLabel: "سعر الإجراء"
    });
  });
  entries.sort(function (x, y) {
    return x.date + x.time < y.date + y.time ? 1 : -1;
  });
  return entries;
}
function pfHistory() {
  var entries = pfTimelineEntries();
  return '<section class="pf-panel" role="tabpanel" aria-label="تاريخ العلاج">' + '<header><span class="h-ic aq">' + ic("clock") + '</span><div><h2>تاريخ العلاج</h2>' + '<div class="h-sub">كل زيارة وإجراء بالطبيب والكرسي والمبلغ — الأحدث أولًا</div></div>' + '<div class="h-end"><span class="dash-count"><span class="cnt">سجلات الملف: <span class="num">' + entries.length + "</span></span></span></div></header>" + '<div class="body"><div class="pf-timeline">' + entries.map(function (e, i) {
    var icon = e.kind === "done" ? "check" : e.kind === "live" ? "armchair" : "calendar";
    return '<div class="pf-tl-item ' + e.kind + '" style="--d:' + i * 60 + 'ms">' + '<span class="pf-tl-dot">' + ic(icon) + '</span><div class="pf-tl-card">' + '<div class="pf-tl-top"><span class="pf-tl-date">' + e.dateLabel + (e.timeLabel ? " · " + e.timeLabel : "") + "</span>" + dashPill(e.status) + (e.amount ? '<span class="pf-tl-amt"><span class="num">' + e.amount.toLocaleString("en-US") + "</span> ج.م · " + e.amountLabel + "</span>" : "") + '</div><div class="pf-tl-title">' + e.title + "</div>" + '<div class="pf-tl-meta"><span>' + ic("steth") + e.doc + "</span>" + (e.chair ? '<span>' + ic("armchair") + "كرسي " + e.chair + "</span>" : "") + "</div></div></div>";
  }).join("") + "</div></div></section>";
}
function pfInvoices() {
  var tt = invTotals();
  return '<section class="pf-panel" role="tabpanel" aria-label="الفواتير">' + '<header><span class="h-ic">' + ic("receipt") + '</span><div><h2>فاتورة <span class="num">' + INVOICE.no + '</span></h2><div class="h-sub">صدرت 15 ديسمبر 2026 · الاستحقاق 29 ديسمبر 2026 · ' + 'كل بند مرتبط بسن FDI وخطوة خطة</div></div>' + '<div class="h-end"><span class="dash-pill waiting">' + ic("clock") + "مدفوعة جزئيًا</span></div></header>" + '<div class="body"><div class="pf-grid2"><div><div class="pf-inv-items">' + INVOICE.items.map(function (i) {
    return '<div class="pf-inv-item"><div><div class="nm">' + procName(i.proc) + "</div>" + '<div class="sub">' + (i.tooth ? 'سن <span class="num">FDI ' + i.tooth + "</span> · " : "") + "خطوة خطة علاج</div></div>" + '<span class="qty">× <span class="num">' + i.qty + "</span></span>" + '<span class="amt"><span class="num">' + ((i.price != null ? i.price : PROC[i.proc].price) * i.qty).toLocaleString("en-US") + "</span> ج.م</span></div>";
  }).join("") + '<div class="pf-inv-item"><div><div class="nm">خصم معتمد</div>' + '<div class="sub">على إجمالي الفاتورة</div></div><span class="qty"></span>' + '<span class="amt">−<span class="num">' + INVOICE.discount.toLocaleString("en-US") + "</span> ج.م</span></div>" + "</div>" + '<h3 style="margin:24px 0 4px;font-size:19px;font-weight:800;color:var(--petrol)">سجل المدفوعات</h3>' + INVOICE.payments.map(function (p) {
    return '<div class="kv" style="padding:13px 0;font-size:15.5px;border-bottom:1.5px solid var(--ground)">' + '<span class="k" style="color:var(--muted2);font-weight:700">' + p.dateAr + " · " + (p.method === "cash" ? "نقدي" : "بطاقة") + '</span><span class="v" style="font-weight:800;color:var(--petrol)">' + '<span class="num">' + p.amount.toLocaleString("en-US") + "</span> ج.م</span></div>";
  }).join("") + "</div>" + '<div class="pf-money"><h3>' + ic("wallet") + "ملخص الفاتورة والمستحق</h3>" + '<div class="row"><span>إجمالي الفاتورة بعد الخصم</span><b><span class="num">' + tt.total.toLocaleString("en-US") + "</span> ج.م</b></div>" + '<div class="row"><span>المدفوع</span><b><span class="num">' + tt.paid.toLocaleString("en-US") + "</span> ج.م</b></div>" + '<div class="row due"><span>المتبقي على الفاتورة</span><b><span class="num">' + tt.due.toLocaleString("en-US") + "</span> ج.م</b></div>" + '<div class="row"><span>حشو لم يُفوتر بعد</span><b><span class="num">900</span> ج.م</b></div>' + '<div class="row due"><span>إجمالي المستحق على الملف</span><b><span class="num">' + (PATIENT.total - PATIENT.paid).toLocaleString("en-US") + "</span> ج.م</b></div>" + '<div class="pct">الاستحقاق 29 ديسمبر 2026 — لم يحل بعد</div></div>' + "</div></div></section>";
}
function pfAttachments() {
  var files = [["image", "أشعة بانوراما", "8 ديسمبر 2026 · أساس تشخيص سن 26 و36 واعتماد الخطة"], ["file", "موافقة خطة العلاج الموقعة", "8 ديسمبر 2026 · علاج جذور وتركيبة 26 وحشو 36"], ["receipt", "نسخة فاتورة INV-2026-0148", "15 ديسمبر 2026 · مرتبطة ببنود الخطة والمدفوعات"]];
  return '<section class="pf-panel" role="tabpanel" aria-label="الأشعة والمرفقات">' + '<header><span class="h-ic aq">' + ic("image") + '</span><div><h2>الأشعة والمرفقات</h2>' + '<div class="h-sub">الأشعة البانوراما ووثائق الملف المرتبطة بالتشخيص والخطة</div></div></header>' + '<div class="body"><div class="pf-attach-grid">' + '<figure class="pf-xray"><img src="assets/photo-xray.jpg" alt="أشعة بانوراما للأسنان على شاشة">' + '<figcaption><div class="cap-t">أشعة بانوراما — 8 ديسمبر 2026</div>' + '<div class="cap-s">أظهرت التسوس العميق في سن 26 والتسوس السطحي في سن 36، وعلى أساسها اعتُمدت خطة العلاج.</div>' + "</figcaption></figure>" + "<div>" + files.map(function (f, i) {
    return '<div class="pf-attach" style="--d:' + i * 70 + 'ms"><span class="a-ic">' + ic(f[0]) + '</span><div><div class="nm">' + f[1] + '</div><div class="meta">' + f[2] + "</div></div></div>";
  }).join("") + '<p class="muted3" style="font-size:15px;line-height:1.8">كل مرفق مرتبط بتاريخه وخطوة العلاج التي صدر عنها، ' + "حتى يبقى ملف المريضة قابلًا للتتبع زيارة بعد زيارة.</p>" + "</div></div></div></section>";
}
function pfNotesList() {
  if (!S.pfNotes) S.pfNotes = [{
    when: "اليوم 22 ديسمبر",
    who: "د. أحمد الشريف",
    text: "تركيبة الزيركون لسن 26 تُنفذ اليوم على كرسي 1. سُجلت دفعة 2,000 ج.م نقدي، والمتبقي على الفاتورة 3,000 ج.م حتى 29 ديسمبر."
  }, {
    when: "15 ديسمبر",
    who: "د. أحمد الشريف",
    text: "اكتمل علاج جذور سن 26 وصدرت فاتورة INV-2026-0148. التركيبة في الزيارة التالية بعد التأكد من سلامة الجذور."
  }, {
    when: "8 ديسمبر",
    who: "الاستقبال والتشخيص",
    text: "اعتُمدت خطة العلاج بعد الأشعة البانوراما. حساسية البنسلين موثقة — يُمنع وصف البنسلين أو مشتقاته لهذه المريضة."
  }];
  return S.pfNotes;
}
function pfNotes() {
  return '<section class="pf-panel" role="tabpanel" aria-label="ملاحظات">' + '<header><span class="h-ic am">' + ic("file") + '</span><div><h2>ملاحظات الملف</h2>' + '<div class="h-sub">ملاحظات إكلينيكية وإدارية موثقة بالتاريخ والكاتب</div></div>' + '<div class="h-end"><button type="button" class="dash-btn solid" data-pf-open="note">' + ic("plus") + "إضافة ملاحظة</button></div></header>" + '<div class="body">' + pfNotesList().map(function (n, i) {
    return '<article class="pf-note" style="--d:' + i * 70 + 'ms"><div class="top">' + '<span class="dash-av aq" style="width:44px;height:44px;font-size:14px" aria-hidden="true">' + esc(initials(n.who.replace("د. ", ""))) + "</span>" + '<span class="who">' + esc(n.who) + '</span><span class="when">' + n.when + "</span></div>" + "<p>" + esc(n.text) + "</p></article>";
  }).join("") + "</div></section>";
}
function pfTabs() {
  var tabs = [["overview", "activity", "نظرة عامة"], ["history", "clock", "تاريخ العلاج"], ["invoices", "receipt", "الفواتير"], ["xray", "image", "الأشعة والمرفقات"], ["notes", "file", "ملاحظات"]];
  return '<div class="pf-tabs" role="tablist" aria-label="تبويبات ملف المريض">' + tabs.map(function (tb) {
    return '<button type="button" role="tab" data-pf-tab="' + tb[0] + '" aria-selected="' + (S.pfTab === tb[0]) + '">' + ic(tb[1]) + tb[2] + "</button>";
  }).join("") + "</div>";
}
function pfDrawerHTML() {
  if (!S.pfDrawer) return "";
  var isProc = S.pfDrawer === "proc";
  var body = isProc ? '<form class="book-form" id="pfProcForm">' + '<div class="book-field"><label for="pfProcSel">' + ic("tooth") + "الإجراء</label>" + '<select id="pfProcSel">' + Object.keys(PROC).map(function (k) {
    return '<option value="' + k + '"' + (k === "fill" ? " selected" : "") + ">" + procName(k) + " · " + PROC[k].price.toLocaleString("en-US") + " ج.م</option>";
  }).join("") + "</select>" + '<div class="hint2" id="pfProcPrice">سعر الإجراء <span class="num">' + PROC.fill.price.toLocaleString("en-US") + "</span> ج.م حسب قائمة أسعار العيادة.</div></div>" + '<div class="book-2col"><div class="book-field"><label for="pfToothIn">' + ic("tooth") + "رقم السن FDI</label>" + '<input id="pfToothIn" type="number" min="11" max="48" step="1" placeholder="مثال: 36">' + '<div class="hint2">مطلوب للإجراءات المرتبطة بسن.</div></div>' + '<div class="book-field"><label for="pfDateIn">' + ic("calendar") + "التاريخ المقترح</label>" + '<input id="pfDateIn" type="date" aria-label="التاريخ المقترح" value="2026-12-29" min="2026-12-22" max="2027-03-31"></div></div>' + '<div class="book-field"><label for="pfDocSel">' + ic("steth") + "الطبيب المسؤول</label>" + '<select id="pfDocSel">' + DB.doctors.map(function (d) {
    return '<option value="' + d.id + '"' + (d.id === 1 ? " selected" : "") + ">" + esc(d.ar) + " — " + esc(d.specAr) + "</option>";
  }).join("") + "</select></div>" + '<div class="dash-dr-acts" style="margin-top:2px">' + '<button type="submit" class="dash-btn solid">' + ic("plus") + "إضافة لخطة العلاج</button>" + '<button type="button" class="dash-btn line" data-pf-close>' + ic("x") + "إلغاء</button>" + "</div></form>" : '<form class="book-form" id="pfNoteForm">' + '<div class="book-field"><label for="pfNoteText">' + ic("file") + "نص الملاحظة</label>" + '<textarea id="pfNoteText" required placeholder="اكتب ملاحظة إكلينيكية أو إدارية عن ملف مريم سامي"></textarea>' + '<div class="hint2">ستُسجل بتاريخ اليوم وباسم د. أحمد الشريف في تبويب الملاحظات.</div></div>' + '<div class="dash-dr-acts" style="margin-top:2px">' + '<button type="submit" class="dash-btn solid">' + ic("check") + "حفظ الملاحظة</button>" + '<button type="button" class="dash-btn line" data-pf-close>' + ic("x") + "إلغاء</button>" + "</div></form>";
  return '<div class="dash-scrim" data-pf-close></div>' + '<aside class="dash-drawer" role="dialog" aria-modal="true" aria-label="' + (isProc ? "إضافة إجراء لخطة العلاج" : "إضافة ملاحظة لملف المريض") + '">' + '<figure class="dash-photo dr-photo"><img src="assets/' + (isProc ? "photo-instruments.jpg" : "photo-care.jpg") + '" alt="' + (isProc ? "أدوات أسنان معقمة" : "جلسة علاج أسنان داخل العيادة") + '"></figure>' + '<div class="dr-body"><div class="dr-top"><div><h2>' + (isProc ? "إضافة إجراء" : "إضافة ملاحظة") + '</h2>' + '<div class="muted3" style="margin-top:7px;font-size:15.5px">' + (isProc ? "خطوة جديدة في خطة علاج مريم سامي — تظهر فورًا في النظرة العامة وتاريخ العلاج." : "ملاحظة جديدة في ملف مريم سامي P-0148.") + '</div></div><button type="button" class="dash-close" data-pf-close aria-label="إغلاق">' + ic("x") + "</button></div>" + body + "</div></aside>";
}
function patient4() {
  var p = dbPatient(window.__CUR || "P-0148");
  var facts = [["user", "السن", p.age + " سنة"], ["phone", "رقم الموبايل", '<a href="tel:' + p.phone.replace(/ /g, "") + '"><span class="num" dir="ltr">' + p.phone + "</span></a>"], ["building", "الفرع", "فرع مدينة نصر"], ["steth", "الطبيب المسؤول", "د. أحمد الشريف — زراعة وتركيبات"], ["calendar", "مسجلة منذ", (p.registered ? fmtDateAr(p.registered) : "—")], ["shield", "فصيلة الدم", '<span dir="ltr">' + p.blood + "</span>"]];
  var tabBody = S.pfTab === "history" ? pfHistory() : S.pfTab === "invoices" ? pfInvoices() : S.pfTab === "xray" ? pfAttachments() : S.pfTab === "notes" ? pfNotes() : pfOverview();
  return '<div class="dash' + (S.counted && !S.dashAnimate ? " quiet" : "") + '">' + dashRail("patient") + '<div class="dash-main pf-wrap">' + '<section class="pf-head dash-rise"><div class="pf-head-txt">' + '<span class="dash-date">' + ic("users") + "ملف المريض · فرع مدينة نصر</span>" + '<div class="pf-idrow" style="margin-top:20px">' + '<span class="pf-av" aria-hidden="true">' + esc(initials(p.ar)) + "</span>" + "<div><h1>" + esc(p.ar) + "</h1>" + '<div class="pf-fileline">' + '<span class="pf-chip">' + ic("file") + 'رقم الملف <span class="num">' + p.id + "</span></span>" + '<span class="pf-chip live">' + ic("activity") + "ملف نشط — قيد العلاج</span>" + (p.allergy ? '<span class="pf-chip" style="background:var(--coral);border-color:var(--coral);color:#fff">' + ic("alert") + esc(p.allergy) + "</span>" : "") + "</div></div></div>" + '<div class="pf-facts">' + facts.map(function (f) {
    return '<div class="pf-fact' + (f[0] === "phone" ? " pf-fact-phone" : "") + '"><div class="k">' + ic(f[0]) + f[1] + '</div><div class="v">' + f[2] + "</div></div>";
  }).join("") + "</div>" + '<div class="dash-actions">' + '<button type="button" class="dash-btn solid" data-book-open data-book-patient="' + esc(p.ar) + '">' + ic("calendar") + "حجز موعد</button>" + '<button type="button" class="dash-btn ghostw" data-pf-open="proc">' + ic("plus") + "إضافة إجراء</button>" + '<button type="button" class="dash-btn ghostw" data-pf-open="note">' + ic("file") + "إضافة ملاحظة</button>" + "</div></div>" + '<figure class="dash-photo"><img src="assets/photo-care.jpg" alt="طبيب ومساعد يعالجان مريضة على كرسي الأسنان"></figure>' + "</section>" + pfChart() + '<div class="pf-main">' + pfTabs() + tabBody + "</div>" + pfRail() + "</div>" + dashMnav("patient") + (S.booking ? bookingDrawer() : S.pfDrawer ? pfDrawerHTML() : dashDrawer()) + "</div>";
}
function cal4() {
  return '<div class="d4 v4">' + d4Ctx("appointments") + '<div class="d4-main">' + '<div class="d4-head"><div><h2>' + t("calendarTitle") + " — " + t("date") + '</h2><div class="sub">' + L("أعمدة الكراسي الثلاثة. الموعد الجاري مظلل بالكحلي؛ المنتظر بالأصفر.", "Three chair columns. In-progress highlighted navy; waiting amber.") + '</div></div><div class="acts">' + mockBtn("primary", "plus", t("bookAppt")) + "</div></div>" + photo("photo-operatory.jpg", "ph-strip", "غرفة علاج أسنان", "Dental clinic") + '<div style="margin-top:20px;overflow-x:auto">' + calendarGrid() + "</div>" + '<div class="d2-panel" style="margin-top:18px"><header><h3>' + L("تفاصيل الموعد المحدد", "Selected appointment") + "</h3></header>" + '<div style="padding:6px 16px 12px">' + kv(L("المريضة", "Patient"), (S.lang === "ar" ? PATIENT.ar : PATIENT.en) + " · " + PATIENT.id) + kv(L("الإجراء", "Procedure"), procName("crown") + " — " + t("tooth") + ' <span class="num">26</span>') + kv(L("الطبيب / الكرسي", "Doctor / chair"), docName(1) + " · " + t("chair") + ' <span class="num">1</span>') + kv(L("الحالة", "Status"), t("status").progress) + "</div></div></div></div>";
}
var TX_CATS = {
  diag: "تشخيص ووقاية",
  cons: "علاج تحفظي",
  pros: "تركيبات وزراعة",
  cosm: "تجميل وتقويم"
};
var TX_META = {
  check: {
    cat: "diag",
    icon: "steth",
    cls: "aq",
    desc: "فحص شامل للأسنان واللثة وخطة علاج موثقة بالأسعار قبل أي إجراء."
  },
  clean: {
    cat: "diag",
    icon: "shield",
    cls: "gr",
    desc: "إزالة الجير والتلميع بأدوات معقمة، مع إرشادات عناية منزلية."
  },
  xray: {
    cat: "diag",
    icon: "image",
    cls: "bl",
    desc: "أشعة بانوراما كاملة تُحفظ في ملف المريض وتُبنى عليها خطة العلاج."
  },
  fill: {
    cat: "cons",
    icon: "tooth",
    cls: "am",
    desc: "حشو بلون السن للأسنان المصابة بتسوس سطحي أو متوسط."
  },
  root: {
    cat: "cons",
    icon: "activity",
    cls: "vi",
    desc: "تنظيف وتعقيم قنوات الجذور وحشوها لإنقاذ سن مصاب بعمق."
  },
  extract: {
    cat: "cons",
    icon: "tooth",
    cls: "",
    desc: "خلع جراحي أو بسيط مع تعليمات ما بعد الخلع ومتابعة الالتئام."
  },
  crown: {
    cat: "pros",
    icon: "tooth",
    cls: "vi",
    desc: "تركيبة زيركون ثابتة بلون طبيعي، تُنفذ بعد علاج الجذور أو الكسر."
  },
  implant: {
    cat: "pros",
    icon: "plus",
    cls: "bl",
    desc: "غرسة زراعة تعوض سنًا مفقودًا، على مراحل مجدولة في خطة العلاج."
  },
  ortho: {
    cat: "cosm",
    icon: "activity",
    cls: "aq",
    desc: "جلسة متابعة وشدّ دوري ضمن خطة تقويم الأسنان."
  },
  whiten: {
    cat: "cosm",
    icon: "trending",
    cls: "am",
    desc: "تبييض احترافي داخل العيادة في جلسة واحدة مع إرشادات الحفاظ على النتيجة."
  }
};
var TX_CATALOG = Object.keys(PROC).map(function (k) {
  var m = TX_META[k] || {
    cat: "cons",
    icon: "tooth",
    cls: "",
    desc: ""
  };
  return {
    key: k,
    cat: m.cat,
    icon: m.icon,
    cls: m.cls,
    desc: m.desc,
    active: true
  };
});
function txCatItem(k) {
  return TX_CATALOG.filter(function (c) {
    return c.key === k;
  })[0];
}
function txMoney(n) {
  return '<span class="num">' + n.toLocaleString("en-US") + "</span> ج.م";
}
function txPatientByName(ar) {
  return DB.patients.filter(function (p) {
    return p.ar === ar;
  })[0] || DB.patients[0];
}
INVOICE.items.forEach(function (i) {
  if (i.price == null) i.price = PROC[i.proc].price;
});
PLAN.forEach(function (s, i) {
  if (s.price == null) s.price = PROC[s.proc].price;
  s.invoiced = i < 2;
});
function txInv(no, patientAr, issued, due, items, discount, payments) {
  return {
    no: no,
    patientId: txPatientByName(patientAr).id,
    issued: issued,
    due: due,
    items: items.map(function (i) {
      return {
        proc: i[0],
        tooth: i[1] || null,
        qty: i[2] || 1,
        price: PROC[i[0]].price
      };
    }),
    discount: discount || 0,
    payments: (payments || []).map(function (p) {
      return {
        date: p[0],
        method: p[1],
        amount: p[2]
      };
    })
  };
}
var TX_INVOICES = [txInv("INV-2026-0145", "أحمد محمود", "2026-12-08", "2026-12-15", [["implant", 46]], 0, [["2026-12-08", "card", 7500]]), txInv("INV-2026-0146", "هدى إبراهيم", "2026-12-12", "2026-12-12", [["ortho", null]], 0, [["2026-12-12", "card", 800]]), txInv("INV-2026-0147", "ليلى حسن", "2026-12-14", "2026-12-14", [["clean", null]], 0, [["2026-12-14", "cash", 600]]), {
  no: INVOICE.no,
  patientId: (window.__CUR || "P-0148"),
  issued: "2026-12-15",
  due: "2026-12-29",
  items: INVOICE.items,
  discount: INVOICE.discount,
  payments: INVOICE.payments,
  planLinked: true
}, txInv("INV-2026-0149", "محمود حسن", "2026-12-18", "2026-12-20", [["root", 36]], 0, []), txInv("INV-2026-0150", "كريم وليد", "2026-12-19", "2026-12-27", [["root", 36], ["fill", 36]], 0, [["2026-12-19", "cash", 1700]]), txInv("INV-2026-0151", "سارة خالد", "2026-12-20", "2026-12-28", [["ortho", null], ["clean", null]], 200, []), txInv("INV-2026-0152", "فاطمة الزهراء", "2026-12-22", "2026-12-22", [["fill", null]], 0, [["2026-12-22", "card", 900]]), txInv("INV-2026-0153", "عمر فاروق", "2026-12-22", "2026-12-22", [["extract", null]], 0, [["2026-12-22", "cash", 700]]), txInv("INV-2026-0154", "نورهان علي", "2026-12-22", "2026-12-22", [["check", null]], 0, [["2026-12-22", "transfer", 300]]), txInv("INV-2026-0155", "هدى إبراهيم", "2026-12-22", "2026-12-22", [["ortho", null]], 0, [["2026-12-22", "card", 800]]), txInv("INV-2026-0156", "محمود حسن", "2026-12-22", "2026-12-22", [["clean", null]], 0, [["2026-12-22", "cash", 600]])];
var TX_STATUS = {
  paid: {
    ar: "مدفوعة",
    icon: "check"
  },
  partial: {
    ar: "جزئية",
    icon: "clock"
  },
  unpaid: {
    ar: "غير مدفوعة",
    icon: "receipt"
  },
  overdue: {
    ar: "متأخرة",
    icon: "alert"
  }
};
function txInvTotals(inv) {
  var sub = inv.items.reduce(function (s, i) {
    return s + (i.price != null ? i.price : PROC[i.proc].price) * (i.qty || 1);
  }, 0);
  var total = sub - (inv.discount || 0);
  var paid = inv.payments.reduce(function (s, p) {
    return s + p.amount;
  }, 0);
  return {
    sub: sub,
    total: total,
    paid: paid,
    due: Math.max(0, total - paid)
  };
}
function txInvStatus(inv) {
  var tt = txInvTotals(inv);
  if (tt.due <= 0) return "paid";
  if (inv.due < DB.todayISO) return "overdue";
  return tt.paid > 0 ? "partial" : "unpaid";
}
function txInvByNo(no) {
  return TX_INVOICES.filter(function (i) {
    return i.no === no;
  })[0];
}
function txOpenInvoices() {
  return TX_INVOICES.filter(function (i) {
    return txInvStatus(i) !== "paid";
  });
}
function txSyncOutstanding() {
  DB.outstanding = txOutstanding();
  DB.unpaidInvoices = txOpenInvoices().length;
}
function txOutstanding() {
  return txOpenInvoices().reduce(function (s, i) {
    return s + txInvTotals(i).due;
  }, 0);
}
function txPill(st) {
  return '<span class="tx-pill ' + st + '">' + ic(TX_STATUS[st].icon) + TX_STATUS[st].ar + "</span>";
}
function txMethodAr(m) {
  return m === "cash" ? "نقدي" : m === "card" ? "بطاقة" : "تحويل بنكي";
}
function txPlanSteps() {
  return PLAN.concat(S.pfPlanExtra);
}
function arCount(n, one, two, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  return '<span class="num">' + n + "</span> " + many;
}
function txStepsAr(n) {
  return arCount(n, "خطوة واحدة", "خطوتان", "خطوات");
}
function txUninvoicedSteps() {
  return txPlanSteps().filter(function (s) {
    return !s.invoiced;
  });
}
function txCatalogCard(c, i) {
  var toothReq = !!TOOTH_PROCS[c.key];
  return '<article class="tx-card' + (c.active ? "" : " off") + '" style="--d:' + i * 60 + 'ms">' + '<div class="top"><span class="tx-ic ' + c.cls + '">' + ic(c.icon) + "</span>" + "<div><h3>" + esc(procName(c.key)) + '</h3><span class="tx-cat">' + ic("file") + TX_CATS[c.cat] + "</span></div>" + (c.active ? "" : '<span class="tx-off-pill">غير نشط</span>') + "</div>" + '<p class="desc">' + esc(c.desc) + "</p>" + '<div class="tx-meta"><span>' + ic("clock") + '<span class="num">' + (PROC_DUR[c.key] || 30) + "</span> دقيقة للجلسة</span>" + "<span>" + ic("tooth") + (toothReq ? "مرتبط بسن FDI" : "لا يرتبط بسن محدد") + "</span></div>" + '<div class="tx-price"><span class="v"><span class="num">' + PROC[c.key].price.toLocaleString("en-US") + '</span></span><span class="cur">جنيه مصري</span>' + '<span class="per">سعر الجلسة الواحدة</span></div>' + '<div class="tx-acts">' + '<button type="button" class="dash-btn line" data-tx-open="edit" data-tx-key="' + c.key + '">' + ic("settings") + "تعديل</button>" + '<button type="button" class="dash-btn solid" data-tx-open="link" data-tx-key="' + c.key + '"' + (c.active ? "" : " disabled") + ">" + ic("plus") + "ربط بخطة مريم</button>" + "</div></article>";
}
function txPlanPanel() {
  var uninvoiced = txUninvoicedSteps();
  var uninvoicedAmt = uninvoiced.reduce(function (s, st) {
    return s + (st.price != null ? st.price : PROC[st.proc].price);
  }, 0);
  var pct = PATIENT.total ? Math.round(PATIENT.paid / PATIENT.total * 100) : 0;
  return '<aside class="tx-plan dash-rise" style="--d:140ms" aria-label="خطة علاج مريم سامي">' + '<header><span class="h-ic">' + ic("file") + '</span><div><h2>خطة علاج مريم سامي</h2>' + '<div class="h-sub">ملف <span class="num">P-0148</span> · كل خطوة مرتبطة بسن وسعر موثق</div></div></header>' + '<div class="body">' + pfPlanStepsHTML() + '<div class="pf-money"><h3>' + ic("wallet") + "موقف الخطة المالي</h3>" + '<div class="row"><span>إجمالي الخطة</span><b>' + txMoney(PATIENT.total) + "</b></div>" + '<div class="row"><span>المدفوع</span><b>' + txMoney(PATIENT.paid) + "</b></div>" + '<div class="row due"><span>المتبقي</span><b>' + txMoney(PATIENT.total - PATIENT.paid) + "</b></div>" + '<div class="track"><div class="fill" style="width:' + pct + '%"></div></div>' + '<div class="pct">المسدّد <span class="num">' + pct + "%</span> من الخطة</div></div>" + (uninvoiced.length ? '<p class="muted3" style="margin-top:16px;font-size:15px;line-height:1.8">' + '<b style="color:var(--petrol)"><span class="cnt">خطوات غير مفوترة: <span class="num">' + uninvoiced.length + "</span></span></b> بقيمة " + txMoney(uninvoicedAmt) + " — أنشئ فاتورة منها مباشرة.</p>" : '<p class="muted3" style="margin-top:16px;font-size:15px;line-height:1.8">' + "كل خطوات الخطة الحالية مفوترة. اربط علاجًا جديدًا من الكتالوج لتظهر هنا.</p>") + '<button type="button" class="dash-btn solid" data-tx-open="create">' + ic("receipt") + "إنشاء فاتورة من خطة العلاج</button>" + '<button type="button" class="dash-btn line" data-goto="patient">' + ic("users") + "فتح ملف المريض والمخطط</button>" + "</div></aside>";
}
function txTreatmentsTab() {
  var active = TX_CATALOG.filter(function (c) {
    return c.active;
  });
  var avgDur = Math.round(active.reduce(function (s, c) {
    return s + (PROC_DUR[c.key] || 30);
  }, 0) / Math.max(1, active.length));
  var q = S.txQuery.trim();
  var shown = TX_CATALOG.filter(function (c) {
    if (S.txCat !== "all" && c.cat !== S.txCat) return false;
    if (q && (procName(c.key) + " " + TX_CATS[c.cat] + " " + c.desc).indexOf(q) < 0) return false;
    return true;
  });
  var kpis = [["k-petrol", "tooth", active.length, "العلاجات النشطة:", "في كتالوج العلاجات", "<span class=\"cnt\">العلاجات المسجّلة: <span class=\"num\">" + TX_CATALOG.length + "</span></span>", true], ["k-aqua", "file", Object.keys(TX_CATS).length, "فئات العلاج:", "تشخيص ووقاية · تحفظي", "تركيبات · تجميل", true], ["k-slate", "clock", avgDur, "دقيقة", "متوسط مدة الجلسة", "حسب المدد الافتراضية للعلاجات النشطة", false], ["k-green", "activity", txPlanSteps().length, "خطوات خطة مريم:", "خطة مريم سامي النشطة", "<span class=\"cnt\">خطوات غير مفوترة: <span class=\"num\">" + txUninvoicedSteps().length + "</span></span>", true]];
  return '<section class="appt-kpis" aria-label="ملخص العلاجات">' + kpis.map(function (k, i) {
    return '<div class="dash-kpi ' + k[0] + (k[6] ? " is-count" : "") + ' dash-rise" style="--d:' + (60 + i * 60) + 'ms">' + '<div class="ic-disc">' + ic(k[1]) + '</div><div class="v">' + (k[6] ? '<span class="cur">' + k[3] + '</span><span class="num" data-count="' + k[2] + '">' + k[2] + '</span>' : '<span class="num" data-count="' + k[2] + '">' + k[2] + '</span><span class="cur">' + k[3] + '</span>') + '</div><div class="l">' + k[4] + '</div><div class="s">' + ic("check") + k[5] + "</div></div>";
  }).join("") + "</section>" + '<div class="tx-toolbar dash-rise" style="--d:100ms">' + '<label class="tx-search">' + ic("search") + '<input type="search" data-tx-search placeholder="ابحث باسم العلاج أو الفئة" value="' + esc(S.txQuery) + '" aria-label="بحث في كتالوج العلاجات"></label>' + '<div class="tx-chips" role="group" aria-label="تصفية العلاجات حسب الفئة">' + '<button type="button" data-tx-cat="all" aria-pressed="' + (S.txCat === "all") + '">' + ic("file") + 'كل العلاجات: <span class="n num">' + TX_CATALOG.length + "</span></button>" + Object.keys(TX_CATS).map(function (cat) {
    var n = TX_CATALOG.filter(function (c) {
      return c.cat === cat;
    }).length;
    return '<button type="button" data-tx-cat="' + cat + '" aria-pressed="' + (S.txCat === cat) + '">' + TX_CATS[cat] + ': <span class="n num">' + n + "</span></button>";
  }).join("") + "</div></div>" + '<div class="tx-layout"><div class="tx-grid">' + (shown.length ? shown.map(txCatalogCard).join("") : '<div class="tx-empty"><div class="t">لا علاجات مطابقة</div>' + '<div class="s">جرّب كلمة بحث أخرى أو اختر «كل العلاجات» لعرض الكتالوج كاملًا.</div></div>') + "</div>" + txPlanPanel() + "</div>";
}
function txInvoiceRow(inv, i) {
  var tt = txInvTotals(inv),
    st = txInvStatus(inv),
    p = dbPatient(inv.patientId);
  var pct = tt.total ? Math.round(tt.paid / tt.total * 100) : 100;
  var first = inv.items[0];
  var itemsTxt = procName(first.proc) + (first.tooth ? ' — سن <span class="num">' + first.tooth + "</span>" : "") + (inv.items.length > 1 ? ' <span class="muted3">+ <span class="num">' + "<span class=\"cnt\">بنود إضافية: <span class=\"num\">" + (inv.items.length - 1) + "</span></span></span>" : "");
  return '<tr class="' + (st === "overdue" ? "is-overdue" : "") + '" style="--d:' + i * 55 + '" tabindex="0" role="button" data-tx-invoice="' + inv.no + '" aria-label="تفاصيل فاتورة ' + inv.no + " — " + esc(p.ar) + '">' + '<td class="c-inv"><span class="tx-inv-no num">' + inv.no + "</span>" + '<div class="tx-cell-sub">ملف <span class="num">' + p.id + "</span></div>" + '<div class="tx-cell-sub tx-inv-dates">إصدار ' + fmtShortAr(inv.issued) + "<br>استحقاق " + fmtShortAr(inv.due) + "</div></td>" + '<td class="c-patient" data-label="المريض"><div class="dash-pat">' + '<span class="dash-av ' + DASH_AV[i % 5] + '" aria-hidden="true">' + esc(initials(p.ar)) + "</span>" + '<span><span class="nm">' + esc(p.ar) + '</span><br><span class="muted3 num" dir="ltr">' + p.phone + "</span></span></div></td>" + '<td class="c-items" data-label="البنود"><span class="dash-proc">' + itemsTxt + "</span></td>" + '<td class="c-dates" data-label="التواريخ"><div style="font-weight:700">إصدار ' + fmtShortAr(inv.issued) + '</div><div class="tx-cell-sub">استحقاق ' + fmtShortAr(inv.due) + "</div></td>" + '<td class="c-total" data-label="الإجمالي"><span class="tx-money">' + txMoney(tt.total) + "</span></td>" + '<td class="c-paid" data-label="المدفوع"><span class="tx-money">' + txMoney(tt.paid) + "</span>" + '<div class="tx-bar" aria-hidden="true"><i style="width:' + pct + "%;--d:" + i * 55 + 'ms"></i></div>' + '<div class="tx-cell-sub">المسدّد <span class="num">' + pct + "%</span></div></td>" + '<td class="c-due" data-label="المتبقي"><span class="tx-money ' + (tt.due > 0 ? "due" : "zero") + '">' + txMoney(tt.due) + "</span>" + '<div class="tx-cell-sub tx-due-sub">مدفوع ' + txMoney(tt.paid) + " من " + txMoney(tt.total) + "</div></td>" + '<td class="c-status">' + txPill(st) + "</td>" + '<td class="c-acts"><div class="tx-row-acts">' + '<button type="button" class="view" data-tx-invoice="' + inv.no + '">' + ic("file") + "التفاصيل</button>" + (tt.due > 0 ? '<button type="button" class="pay" data-tx-pay="' + inv.no + '">' + ic("wallet") + "تسجيل دفعة</button>" : "") + "</div></td></tr>";
}
function txInvoicesTab() {
  var open = txOpenInvoices();
  var overdue = open.filter(function (i) {
    return txInvStatus(i) === "overdue";
  });
  var overdueAmt = overdue.reduce(function (s, i) {
    return s + txInvTotals(i).due;
  }, 0);
  var paidCount = TX_INVOICES.length - open.length;
  var collected = dbCollected(DB.todayISO);
  var q = S.txInvQuery.trim();
  var order = {
    overdue: 0,
    unpaid: 1,
    partial: 2,
    paid: 3
  };
  var shown = TX_INVOICES.filter(function (inv) {
    if (S.txInvFilter !== "all" && txInvStatus(inv) !== S.txInvFilter) return false;
    if (q) {
      var p = dbPatient(inv.patientId);
      var hay = inv.no + " " + p.ar + " " + inv.items.map(function (i) {
        return procName(i.proc);
      }).join(" ");
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }).sort(function (a, b) {
    var d = order[txInvStatus(a)] - order[txInvStatus(b)];
    if (d) return d;
    return a.due < b.due ? -1 : a.due > b.due ? 1 : a.no < b.no ? 1 : -1;
  });
  var kpis = [["k-petrol", "wallet", txOutstanding(), "جنيه مصري مستحق", "إجمالي المتبقي على الفواتير", "<span class=\"cnt\">الفواتير المفتوحة: <span class=\"num\">" + open.length + "</span></span>", false], ["k-coral", "alert", overdueAmt, "جنيه مصري متأخر", "فواتير تجاوزت الاستحقاق", "<span class=\"cnt\">الفواتير المتأخرة: <span class=\"num\">" + overdue.length + "</span></span>", false], ["k-aqua", "banknote", collected, "جنيه مصري محصّل", "محصّل اليوم", "من زيارات اليوم ودفعات الفواتير", false], ["k-green", "check", paidCount, "الفواتير المدفوعة:", "من فواتير العيادة", "<span class=\"cnt\">الفواتير المسجّلة: <span class=\"num\">" + TX_INVOICES.length + "</span></span>", true]];
  return '<section class="appt-kpis" aria-label="ملخص الفواتير">' + kpis.map(function (k, i) {
    return '<div class="dash-kpi ' + k[0] + (k[6] ? " is-count" : "") + ' dash-rise" style="--d:' + (60 + i * 60) + 'ms">' + '<div class="ic-disc">' + ic(k[1]) + '</div><div class="v">' + (k[6] ? '<span class="cur">' + k[3] + '</span><span class="num" data-count="' + k[2] + '">' + k[2].toLocaleString("en-US") + '</span>' : '<span class="num" data-count="' + k[2] + '">' + k[2].toLocaleString("en-US") + '</span><span class="cur">' + k[3] + '</span>') + '</div><div class="l">' + k[4] + '</div><div class="s">' + ic("receipt") + k[5] + "</div></div>";
  }).join("") + "</section>" + '<div class="tx-toolbar dash-rise" style="--d:100ms">' + '<label class="tx-search">' + ic("search") + '<input type="search" data-tx-inv-search placeholder="ابحث برقم الفاتورة أو اسم المريض أو العلاج" value="' + esc(S.txInvQuery) + '" aria-label="بحث في الفواتير"></label>' + '<div class="tx-chips" role="group" aria-label="تصفية الفواتير حسب الحالة">' + '<button type="button" data-tx-inv-filter="all" aria-pressed="' + (S.txInvFilter === "all") + '">' + ic("receipt") + 'كل الفواتير: <span class="n num">' + TX_INVOICES.length + "</span></button>" + ["paid", "partial", "unpaid", "overdue"].map(function (st) {
    var n = TX_INVOICES.filter(function (i) {
      return txInvStatus(i) === st;
    }).length;
    return '<button type="button" data-tx-inv-filter="' + st + '" aria-pressed="' + (S.txInvFilter === st) + '">' + ic(TX_STATUS[st].icon) + TX_STATUS[st].ar + ': <span class="n num">' + n + "</span></button>";
  }).join("") + "</div></div>" + '<section class="tx-inv-panel dash-rise" style="--d:140ms" aria-label="قائمة الفواتير">' + '<header><span class="h-ic">' + ic("receipt") + '</span><div><h2>فواتير العيادة</h2>' + '<div class="h-sub">اضغط أي فاتورة لعرض بنودها ومدفوعاتها والمتبقي عليها</div></div>' + '<div class="h-end"><span class="dash-count"><span class="cnt">الفواتير المعروضة: <span class="num">' + shown.length + "</span></span></span>" + '<button type="button" class="dash-btn solid" data-tx-open="create">' + ic("plus") + "فاتورة من خطة العلاج</button></div></header>" + '<div class="tx-tablewrap">' + (shown.length ? '<table class="tx-table"><thead><tr><th>الفاتورة</th><th>المريض</th><th>البنود</th>' + '<th class="c-dates-h">التواريخ</th><th class="c-total-h">الإجمالي</th><th class="c-paid-h">المدفوع</th>' + "<th>المتبقي</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>" + shown.map(txInvoiceRow).join("") + "</tbody></table>" : '<div class="tx-empty"><div class="t">لا فواتير مطابقة</div>' + '<div class="s">جرّب حالة أخرى أو كلمة بحث مختلفة لعرض باقي الفواتير.</div></div>') + "</div></section>";
}
function txPhotoStrip() {
  var shots = S.txTab === "invoices" ? [["photo-care.jpg", "shield", "متابعة المستحقات", "كل فاتورة مرتبطة بملف مريض وخطوة علاج", "جلسة علاج أسنان داخل العيادة"], ["photo-session.jpg", "wallet", "تحصيل موثق", "كل دفعة مسجلة بالتاريخ ووسيلة الدفع", "جلسة علاج على كرسي الأسنان"], ["photo-operatory.jpg", "armchair", "أربع كراسي علاج", "الفواتير تصدر من جلسات الكراسي الأربعة", "غرفة علاج أسنان مجهزة"], ["photo-xray.jpg", "image", "تشخيص قبل الفوترة", "بنود الفاتورة مبنية على تشخيص موثق", "أشعة بانوراما للأسنان"]] : [["photo-instruments.jpg", "shield", "تعقيم لكل جلسة", "أدوات معقمة مجهزة قبل كل علاج", "أدوات أسنان معقمة على صينية"], ["photo-ortho.jpg", "activity", "تقويم الأسنان", "جلسات متابعة وشدّ بأسعار واضحة", "جلسة تقويم أسنان"], ["photo-xray.jpg", "image", "أشعة بانوراما", "تشخيص موثق قبل اعتماد خطة العلاج", "أشعة بانوراما للأسنان"], ["photo-operatory2.jpg", "armchair", "غرف علاج مجهزة", "كراسي العلاج الأربعة في فرع مدينة نصر", "غرفة علاج أسنان مجهزة"]];
  return '<section class="dash-strip dash-rise" style="--d:120ms" aria-label="من داخل العيادة">' + '<div class="dash-strip-head"><span class="h-ic">' + ic("image") + '</span><div>' + "<h2>من داخل العيادة</h2>" + '<div class="h-sub">العلاجات والفواتير مرتبطة بجلسات حقيقية على كراسي العيادة</div></div></div>' + '<div class="dash-strip-grid">' + shots.map(function (sh, i) {
    return '<figure class="dash-shot" style="--d:' + i * 90 + 'ms"><img src="assets/' + sh[0] + '" alt="' + sh[4] + '" loading="lazy"><figcaption><span class="cap-t">' + ic(sh[1]) + sh[2] + '</span><span class="cap-s">' + sh[3] + "</span></figcaption></figure>";
  }).join("") + "</div></section>";
}
function treatments4() {
  var open = txOpenInvoices();
  var overdue = open.filter(function (i) {
    return txInvStatus(i) === "overdue";
  }).length;
  var active = TX_CATALOG.filter(function (c) {
    return c.active;
  }).length;
  return '<div class="dash' + (S.counted && !S.dashAnimate ? " quiet" : "") + '">' + dashRail("treatments") + '<div class="dash-main tx-main">' + '<section class="appt-hero dash-rise"><div class="appt-hero-txt">' + '<span class="dash-date">' + ic("receipt") + "الثلاثاء 22 ديسمبر 2026 · فرع مدينة نصر</span>" + '<h1>العلاجات <span class="aq">والفواتير</span></h1>' + '<p class="lede2">كتالوج علاجات بأسعار واضحة يُربط بخطة علاج المريض، ' + 'وفواتير بحالاتها ومدفوعاتها والمتبقي عليها — كل بند مرتبط بسن ' + '<b>FDI</b> وخطوة خطة.</p>' + '<div class="dash-live">' + '<span class="now"><i></i>' + ic("tooth") + "<span class=\"cnt\">العلاجات النشطة: <b class=\"num\">" + active + "</b></span></span>" + '<span class="wait">' + ic("receipt") + "<span class=\"cnt\">الفواتير المفتوحة: <b class=\"num\">" + open.length + "</b></span></span>" + '<span class="due">' + ic("wallet") + "<span class=\"cnt\">المستحق: <b class=\"num\">" + txOutstanding().toLocaleString("en-US") + "</b> ج.م</span></span></div>" + '<div class="dash-actions">' + '<button type="button" class="dash-btn solid" data-tx-open="add">' + ic("plus") + "إضافة علاج</button>" + '<button type="button" class="dash-btn ghostw" data-tx-open="create">' + ic("receipt") + "إنشاء فاتورة من خطة العلاج</button>" + "</div></div>" + '<figure class="dash-photo"><img src="assets/photo-room.jpg" ' + 'alt="غرفة علاج أسنان مجهزة داخل العيادة"></figure></section>' + '<div class="tx-tabs" role="group" aria-label="العلاجات أو الفواتير">' + '<button type="button" data-tx-tab="treatments" aria-pressed="' + (S.txTab === "treatments") + '">' + ic("tooth") + 'كتالوج العلاجات: <span class="n num">' + TX_CATALOG.length + "</span></button>" + '<button type="button" data-tx-tab="invoices" aria-pressed="' + (S.txTab === "invoices") + '">' + ic("receipt") + 'الفواتير: <span class="n num">' + TX_INVOICES.length + "</span></button></div>" + (S.txTab === "invoices" ? txInvoicesTab() : txTreatmentsTab()) + txPhotoStrip() + "</div>" + dashMnav("treatments") + (S.txDrawer ? txDrawerHTML() : dashDrawer()) + "</div>";
}
function txDrawerShell(title, sub, photo, alt, body) {
  return '<div class="dash-scrim" data-tx-close></div>' + '<aside class="dash-drawer" role="dialog" aria-modal="true" aria-label="' + title + '">' + '<figure class="dash-photo dr-photo"><img src="assets/' + photo + '" alt="' + alt + '"></figure>' + '<div class="dr-body"><div class="dr-top"><div><h2>' + title + "</h2>" + '<div class="muted3" style="margin-top:7px;font-size:15.5px;line-height:1.75">' + sub + '</div></div><button type="button" class="dash-close" data-tx-close aria-label="إغلاق">' + ic("x") + "</button></div>" + body + "</div></aside>";
}
function txTreatForm(d) {
  var editing = d.type === "edit",
    c = editing ? txCatItem(d.key) : null;
  var name = editing ? procName(d.key) : "";
  var price = editing ? PROC[d.key].price : "";
  var dur = editing ? PROC_DUR[d.key] || 30 : 45;
  var cat = editing ? c.cat : "cons";
  var desc = editing ? c.desc : "";
  if (d.toothReq == null) d.toothReq = editing ? !!TOOTH_PROCS[d.key] : false;
  if (d.active == null) d.active = editing ? c.active : true;
  var body = '<form class="book-form" id="txTreatForm">' + '<div class="book-field"><label for="txName">' + ic("tooth") + "اسم العلاج</label>" + '<input id="txName" type="text" aria-label="اسم العلاج" required value="' + esc(name) + '" placeholder="مثال: علاج لثة"></div>' + '<div class="book-2col"><div class="book-field"><label for="txPrice">' + ic("banknote") + "سعر الجلسة (ج.م)</label>" + '<input id="txPrice" type="number" aria-label="سعر الجلسة بالجنيه" min="10" step="10" required value="' + price + '" placeholder="مثال: 900"></div>' + '<div class="book-field"><label for="txDur">' + ic("clock") + "مدة الجلسة (دقيقة)</label>" + '<input id="txDur" type="number" aria-label="مدة الجلسة بالدقيقة" min="5" step="5" required value="' + dur + '"></div></div>' + '<div class="book-field"><label for="txCatSel">' + ic("file") + "الفئة</label>" + '<select id="txCatSel">' + Object.keys(TX_CATS).map(function (k) {
    return '<option value="' + k + '"' + (k === cat ? " selected" : "") + ">" + TX_CATS[k] + "</option>";
  }).join("") + "</select></div>" + '<div class="book-field"><label for="txDesc">' + ic("file") + "وصف مختصر</label>" + '<textarea id="txDesc" aria-label="وصف مختصر للعلاج" placeholder="وصف يظهر في بطاقة العلاج بالكتالوج">' + esc(desc) + "</textarea></div>" + '<div class="book-field"><label>' + ic("tooth") + "الارتباط بسن وحالة العلاج</label>" + '<div class="tx-toggle-row">' + '<button type="button" data-tx-toggle="toothReq" aria-pressed="' + d.toothReq + '">' + ic("tooth") + "مرتبط بسن FDI</button>" + '<button type="button" data-tx-toggle="active" aria-pressed="' + d.active + '">' + ic("check") + "علاج نشط</button></div>" + '<div class="hint2">السعر الجديد يسري على خطوات الخطة والفواتير الجديدة؛ ' + "الفواتير الصادرة تحتفظ بأسعارها.</div></div>" + '<div class="dash-dr-acts" style="margin-top:2px">' + '<button type="submit" class="dash-btn solid">' + ic(editing ? "check" : "plus") + (editing ? "حفظ تعديل العلاج" : "إضافة العلاج للكتالوج") + "</button>" + '<button type="button" class="dash-btn line" data-tx-close>' + ic("x") + "إلغاء</button>" + "</div></form>";
  return txDrawerShell(editing ? "تعديل علاج" : "إضافة علاج جديد", editing ? "تعديل «" + esc(name) + "» في كتالوج العيادة — السعر والمدة والفئة والحالة." : "علاج جديد يظهر فورًا في الكتالوج وفي قوائم الحجز وخطة العلاج.", "photo-instruments.jpg", "أدوات أسنان معقمة", body);
}
function txLinkForm(d) {
  var c = txCatItem(d.key),
    toothReq = !!TOOTH_PROCS[d.key];
  var body = '<form class="book-form" id="txLinkForm">' + '<div class="dash-dr-card" style="margin-top:0">' + kv("العلاج", esc(procName(d.key)) + " · " + TX_CATS[c.cat]) + kv("المريضة", "مريم سامي · ملف P-0148") + kv("سعر الخطوة", txMoney(PROC[d.key].price)) + kv("حساسية موثقة", "بنسلين — انتبه قبل الإجراء") + "</div>" + (toothReq ? '<div class="book-field"><label for="txToothIn">' + ic("tooth") + "رقم السن FDI</label>" + '<input id="txToothIn" type="number" aria-label="رقم السن FDI" min="11" max="48" step="1" placeholder="مثال: 36">' + '<div class="hint2">هذا العلاج مرتبط بسن محدد في مخطط FDI.</div></div>' : "") + '<div class="book-2col"><div class="book-field"><label for="txDateIn">' + ic("calendar") + "التاريخ المقترح</label>" + '<input id="txDateIn" type="date" aria-label="التاريخ المقترح" value="2026-12-29" ' + 'min="2026-12-22" max="2027-03-31"></div>' + '<div class="book-field"><label for="txDocSel">' + ic("steth") + "الطبيب المسؤول</label>" + '<select id="txDocSel">' + DB.doctors.map(function (doc) {
    return '<option value="' + doc.id + '"' + (doc.id === 1 ? " selected" : "") + ">" + esc(doc.ar) + " — " + esc(doc.specAr) + "</option>";
  }).join("") + "</select></div></div>" + '<div class="dash-dr-acts" style="margin-top:2px">' + '<button type="submit" class="dash-btn solid">' + ic("plus") + "إضافة الخطوة لخطة مريم</button>" + '<button type="button" class="dash-btn line" data-tx-close>' + ic("x") + "إلغاء</button>" + "</div></form>";
  return txDrawerShell("ربط علاج بخطة العلاج", "خطوة جديدة في خطة مريم سامي بسعر الكتالوج الحالي، تظهر في ملف المريض وفواتير الخطة.", "photo-care.jpg", "جلسة علاج أسنان داخل العيادة", body);
}
function txInvoiceDetail(d) {
  var inv = txInvByNo(d.no);
  if (!inv) return "";
  var tt = txInvTotals(inv),
    st = txInvStatus(inv),
    p = dbPatient(inv.patientId);
  var pct = tt.total ? Math.round(tt.paid / tt.total * 100) : 100;
  var body = '<div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">' + txPill(st) + '<span class="dash-count">إصدار ' + fmtDateAr(inv.issued) + "</span>" + '<span class="dash-count">استحقاق ' + fmtDateAr(inv.due) + "</span></div>" + '<div class="dash-dr-card">' + kv("المريض", esc(p.ar) + " · ملف " + p.id) + kv("الموبايل", '<span class="num" dir="ltr">' + p.phone + "</span>") + (p.allergy ? kv("حساسية موثقة", esc(p.allergy)) : "") + "</div>" + '<h3 style="margin:24px 0 4px;font-size:19px;font-weight:800;color:var(--petrol)">بنود الفاتورة</h3>' + '<div class="pf-inv-items">' + inv.items.map(function (i) {
    return '<div class="pf-inv-item"><div><div class="nm">' + esc(procName(i.proc)) + "</div>" + '<div class="sub">' + (i.tooth ? 'سن <span class="num">FDI ' + i.tooth + "</span> · " : "") + (inv.planLinked ? "خطوة خطة علاج" : "بند علاج") + "</div></div>" + '<span class="qty">× <span class="num">' + (i.qty || 1) + "</span></span>" + '<span class="amt">' + txMoney((i.price != null ? i.price : PROC[i.proc].price) * (i.qty || 1)) + "</span></div>";
  }).join("") + (inv.discount ? '<div class="pf-inv-item"><div><div class="nm">خصم معتمد</div>' + '<div class="sub">على إجمالي الفاتورة</div></div><span class="qty"></span>' + '<span class="amt">−' + txMoney(inv.discount) + "</span></div>" : "") + "</div>" + '<div class="pf-money" style="margin-top:20px"><h3>' + ic("wallet") + "ملخص الفاتورة</h3>" + '<div class="row"><span>الإجمالي الفرعي</span><b>' + txMoney(tt.sub) + "</b></div>" + (inv.discount ? '<div class="row"><span>الخصم</span><b>−' + txMoney(inv.discount) + "</b></div>" : "") + '<div class="row"><span>إجمالي الفاتورة</span><b>' + txMoney(tt.total) + "</b></div>" + '<div class="row"><span>المدفوع</span><b>' + txMoney(tt.paid) + "</b></div>" + '<div class="row due"><span>المتبقي</span><b>' + txMoney(tt.due) + "</b></div>" + '<div class="track"><div class="fill" style="width:' + pct + '%"></div></div>' + '<div class="pct">المسدّد <span class="num">' + pct + "%</span> من الفاتورة" + (st === "overdue" ? " — تجاوزت تاريخ الاستحقاق" : "") + "</div></div>" + '<h3 style="margin:24px 0 4px;font-size:19px;font-weight:800;color:var(--petrol)">سجل المدفوعات</h3>' + (inv.payments.length ? inv.payments.map(function (pay) {
    return '<div class="kv" style="padding:13px 0;font-size:15.5px;border-bottom:1.5px solid var(--ground)">' + '<span class="k" style="color:var(--muted2);font-weight:700">' + (pay.dateAr || fmtDateAr(pay.date)) + " · " + txMethodAr(pay.method) + '</span>' + '<span class="v" style="font-weight:800;color:var(--petrol)">' + txMoney(pay.amount) + "</span></div>";
  }).join("") : '<p class="muted3" style="font-size:15px;line-height:1.8">لا مدفوعات مسجلة على هذه الفاتورة بعد.</p>') + '<div class="dash-dr-acts">' + (tt.due > 0 ? '<button type="button" class="dash-btn solid" data-tx-pay="' + inv.no + '">' + ic("wallet") + "تسجيل دفعة — المتبقي " + txMoney(tt.due) + "</button>" : "") + (inv.patientId === (window.__CUR || "P-0148") ? '<button type="button" class="dash-btn petrol" data-goto="patient">' + ic("users") + "فتح ملف مريم سامي</button>" : "") + '<button type="button" class="dash-btn line" data-tx-close>' + ic("x") + "إغلاق</button>" + "</div>";
  return txDrawerShell('فاتورة <span class="num">' + inv.no + "</span>", "بنود مرتبطة بخطة العلاج، ومدفوعات موثقة بالتاريخ ووسيلة الدفع، والمتبقي واضح.", "photo-session.jpg", "جلسة علاج على كرسي الأسنان", body);
}
function txPayForm(d) {
  var inv = txInvByNo(d.no);
  if (!inv) return "";
  var tt = txInvTotals(inv),
    p = dbPatient(inv.patientId);
  if (!d.method) d.method = "cash";
  var half = Math.max(50, Math.round(tt.due / 2 / 50) * 50);
  var body = '<form class="book-form" id="txPayForm">' + '<div class="dash-dr-card" style="margin-top:0">' + kv("الفاتورة", '<span class="num">' + inv.no + "</span> · " + esc(p.ar)) + kv("إجمالي الفاتورة", txMoney(tt.total)) + kv("المدفوع حتى الآن", txMoney(tt.paid)) + kv("المتبقي", txMoney(tt.due)) + "</div>" + '<div class="book-field"><label for="txPayAmt">' + ic("banknote") + "مبلغ الدفعة (ج.م)</label>" + '<input id="txPayAmt" type="number" aria-label="مبلغ الدفعة بالجنيه" min="1" max="' + tt.due + '" step="1" required value="' + tt.due + '">' + '<div class="tx-quick-amt">' + '<button type="button" data-tx-amt="' + tt.due + '">المتبقي كاملًا ' + txMoney(tt.due) + "</button>" + '<button type="button" data-tx-amt="' + half + '">النصف تقريبًا ' + txMoney(half) + "</button>" + "</div>" + '<div class="hint2">لا يمكن أن تتجاوز الدفعة المتبقي على الفاتورة.</div></div>' + '<div class="book-field"><label>' + ic("wallet") + "وسيلة الدفع</label>" + '<div class="tx-method-row" role="group" aria-label="وسيلة الدفع">' + [["cash", "banknote", "نقدي"], ["card", "card", "بطاقة"], ["transfer", "building", "تحويل بنكي"]].map(function (m) {
    return '<button type="button" data-tx-method="' + m[0] + '" aria-pressed="' + (d.method === m[0]) + '">' + ic(m[1]) + m[2] + "</button>";
  }).join("") + "</div></div>" + '<div class="dash-dr-acts" style="margin-top:2px">' + '<button type="submit" class="dash-btn solid">' + ic("check") + "تسجيل الدفعة اليوم 22 ديسمبر</button>" + '<button type="button" class="dash-btn line" data-tx-back-invoice="' + inv.no + '">' + ic("arrow") + "عودة لتفاصيل الفاتورة</button>" + "</div></form>";
  return txDrawerShell("تسجيل دفعة", "دفعة جديدة على فاتورة " + esc(p.ar) + " تُحدّث المتبقي والمستحق على العيادة فورًا.", "photo-care.jpg", "جلسة علاج أسنان داخل العيادة", body);
}
function txCreateForm(d) {
  var steps = txPlanSteps();
  var uninvoiced = steps.map(function (s, i) {
    return {
      s: s,
      i: i
    };
  }).filter(function (x) {
    return !x.s.invoiced;
  });
  var selTotal = uninvoiced.reduce(function (sum, x) {
    return sum + (S.txCreateSel[x.i] ? x.s.price != null ? x.s.price : PROC[x.s.proc].price : 0);
  }, 0);
  var body;
  if (!uninvoiced.length) {
    body = '<div class="tx-empty" style="margin-top:22px"><div class="t">كل خطوات الخطة مفوترة</div>' + '<div class="s">لا خطوات متبقية في خطة مريم سامي لإنشاء فاتورة منها. ' + "اربط علاجًا جديدًا من الكتالوج أولًا.</div></div>" + '<div class="dash-dr-acts"><button type="button" class="dash-btn solid" data-tx-close>' + ic("check") + "حسنًا</button></div>";
  } else {
    body = '<form class="book-form" id="txCreateForm">' + '<div class="book-field"><label>' + ic("file") + "خطوات الخطة غير المفوترة — اختر ما يدخل الفاتورة</label>" + '<div style="display:flex;flex-direction:column;gap:11px">' + uninvoiced.map(function (x) {
      var s = x.s,
        price = s.price != null ? s.price : PROC[s.proc].price;
      var stateAr = s.state === "done" ? "مكتملة" : s.state === "now" ? "جارية اليوم" : "معتمدة ومجدولة";
      return '<button type="button" class="tx-step-toggle" data-tx-step="' + x.i + '" aria-pressed="' + !!S.txCreateSel[x.i] + '">' + '<span class="box">' + ic("check") + '</span><span><span class="tt">' + esc(procName(s.proc)) + (s.tooth ? ' — سن <span class="num">' + s.tooth + "</span>" : "") + '</span><span class="dd" style="display:block">' + stateAr + " · " + (s.dateAr || fmtShortAr(s.date)) + "</span></span>" + '<span class="amt">' + txMoney(price) + "</span></button>";
    }).join("") + "</div></div>" + '<div class="book-2col"><div class="book-field"><label for="txDueIn">' + ic("calendar") + "تاريخ الاستحقاق</label>" + '<input id="txDueIn" type="date" aria-label="تاريخ الاستحقاق" value="2026-12-29" ' + 'min="2026-12-22" max="2027-03-31"></div>' + '<div class="book-field"><label for="txDiscountIn">' + ic("banknote") + "خصم (ج.م)</label>" + '<input id="txDiscountIn" type="number" aria-label="الخصم بالجنيه" min="0" step="10" value="0"></div></div>' + '<div class="pf-money"><h3>' + ic("receipt") + "إجمالي الفاتورة الجديدة</h3>" + '<div class="row due"><span>المختار من خطوات الخطة</span><b>' + txMoney(selTotal) + "</b></div>" + '<div class="pct">تصدر اليوم 22 ديسمبر 2026 باسم مريم سامي، ' + "والمتبقي عليها يساوي إجماليها حتى أول دفعة.</div></div>" + '<div class="dash-dr-acts" style="margin-top:2px">' + '<button type="submit" class="dash-btn solid"' + (selTotal > 0 ? "" : " disabled") + ">" + ic("receipt") + "إنشاء الفاتورة</button>" + '<button type="button" class="dash-btn line" data-tx-close>' + ic("x") + "إلغاء</button>" + "</div></form>";
  }
  return txDrawerShell("إنشاء فاتورة من خطة العلاج", "فاتورة جديدة من خطوات خطة مريم سامي التي لم تُفوتر بعد، بأسعار الخطوات الموثقة.", "photo-session.jpg", "جلسة علاج على كرسي الأسنان", body);
}
function txDrawerHTML() {
  var d = S.txDrawer;
  if (!d) return "";
  if (d.type === "add" || d.type === "edit") return txTreatForm(d);
  if (d.type === "link") return txLinkForm(d);
  if (d.type === "invoice") return txInvoiceDetail(d);
  if (d.type === "pay") return txPayForm(d);
  if (d.type === "create") return txCreateForm(d);
  return "";
}
function txOpenDrawer(d) {
  S.txDrawer = d;
  renderStage(false);
  animateDrawer();
  setTimeout(function () {
    var f = document.querySelector(".dash-drawer input,.dash-drawer select,.dash-drawer textarea");
    if (f) f.focus();
  }, 430);
}
function txKeepDrawer() {
  renderStage(false);
  var dr = document.querySelector(".dash-drawer"),
    sc = document.querySelector(".dash-scrim");
  if (dr) dr.classList.add("open");
  if (sc) sc.classList.add("open");
}
function txCloseDrawer() {
  var dr = document.querySelector(".dash-drawer"),
    sc = document.querySelector(".dash-scrim");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (dr) dr.classList.remove("open");
  if (sc) sc.classList.remove("open");
  setTimeout(function () {
    S.txDrawer = null;
    renderStage(false);
  }, reduced ? 0 : 380);
}
var ST_CATS = {
  surg: "تخدير وجراحة",
  cons: "مواد علاج",
  pros: "تركيبات وزراعة",
  ster: "تعقيم واستهلاكي",
  cosm: "تقويم وتجميل"
};
var INVENTORY = [{
  id: "anaes",
  ar: "بنج موضعي — أمبولات",
  en: "Local anaesthetic cartridges",
  cat: "surg",
  icon: "activity",
  cls: "vi",
  qty: 6,
  min: 20,
  unitAr: "أمبولة",
  unitEn: "cartridges",
  expAr: "يناير 2027",
  proc: "root",
  use: "أمبولتان في جلسة علاج الجذور أو الخلع"
}, {
  id: "composite",
  ar: "كمبوزيت حشو تجميلي",
  en: "Composite filling material",
  cat: "cons",
  icon: "tooth",
  cls: "am",
  qty: 14,
  min: 10,
  unitAr: "سرنجة",
  unitEn: "syringes",
  expAr: "مارس 2027",
  proc: "fill",
  use: "سرنجة تكفي جلسات حشو متعددة"
}, {
  id: "gloves",
  ar: "قفازات فحص",
  en: "Examination gloves",
  cat: "ster",
  icon: "shield",
  cls: "gr",
  qty: 320,
  min: 200,
  unitAr: "زوج",
  unitEn: "pairs",
  expAr: "—",
  proc: null,
  use: "زوج لكل جلسة على الكراسي الأربعة"
}, {
  id: "zirconia",
  ar: "أقراص زيركون",
  en: "Zirconia discs",
  cat: "pros",
  icon: "tooth",
  cls: "vi",
  qty: 9,
  min: 8,
  unitAr: "قرص",
  unitEn: "discs",
  expAr: "فبراير 2027",
  proc: "crown",
  use: "قرص لكل تركيبة زيركون"
}, {
  id: "implants",
  ar: "غرسات زراعة",
  en: "Implant fixtures",
  cat: "pros",
  icon: "plus",
  cls: "bl",
  qty: 12,
  min: 6,
  unitAr: "غرسة",
  unitEn: "fixtures",
  expAr: "2028",
  proc: "implant",
  use: "غرسة لكل سن يُزرع"
}, {
  id: "disinfect",
  ar: "محلول تعقيم",
  en: "Disinfectant solution",
  cat: "ster",
  icon: "shield",
  cls: "aq",
  qty: 4,
  min: 6,
  unitAr: "لتر",
  unitEn: "litres",
  expAr: "أبريل 2027",
  proc: null,
  use: "تعقيم الغرف والأدوات بعد كل جلسة"
}, {
  id: "impression",
  ar: "مادة طبعة سيليكون",
  en: "Silicone impression material",
  cat: "pros",
  icon: "file",
  cls: "bl",
  qty: 5,
  min: 8,
  unitAr: "عبوة",
  unitEn: "packs",
  expAr: "يونيو 2027",
  proc: "crown",
  use: "عبوة لطبعات التركيبات"
}, {
  id: "sutures",
  ar: "خيوط جراحية",
  en: "Surgical sutures",
  cat: "surg",
  icon: "activity",
  cls: "",
  qty: 18,
  min: 12,
  unitAr: "ظرف",
  unitEn: "sachets",
  expAr: "سبتمبر 2027",
  proc: "extract",
  use: "ظرف لكل خلع جراحي"
}, {
  id: "orthoWire",
  ar: "أسلاك تقويم",
  en: "Orthodontic wires",
  cat: "cosm",
  icon: "trending",
  cls: "aq",
  qty: 26,
  min: 15,
  unitAr: "سلك",
  unitEn: "wires",
  expAr: "—",
  proc: "ortho",
  use: "سلك في جلسة الشدّ عند الحاجة"
}, {
  id: "whitenGel",
  ar: "جل تبييض احترافي",
  en: "Whitening gel",
  cat: "cosm",
  icon: "trending",
  cls: "am",
  qty: 7,
  min: 6,
  unitAr: "سرنجة",
  unitEn: "syringes",
  expAr: "مايو 2027",
  proc: "whiten",
  use: "سرنجة لكل جلسة تبييض"
}];
function invState(i) {
  if (i.qty < i.min) return "low";
  if (i.qty <= Math.ceil(i.min * 1.25)) return "soon";
  return "ok";
}
function invSync() {
  INVENTORY.forEach(function (i) {
    i.state = invState(i);
  });
}
invSync();
function invById(id) {
  return INVENTORY.filter(function (i) {
    return i.id === id;
  })[0];
}
var ST_MOVES = [{
  item: "zirconia",
  type: "out",
  qty: 1,
  date: "2026-12-22",
  reason: "تركيبة مريم سامي — سن 26"
}, {
  item: "composite",
  type: "out",
  qty: 1,
  date: "2026-12-22",
  reason: "جلسة حشو تجميلي اليوم"
}, {
  item: "anaes",
  type: "out",
  qty: 2,
  date: "2026-12-22",
  reason: "جلسات خلع وعلاج جذور اليوم"
}, {
  item: "gloves",
  type: "in",
  qty: 200,
  date: "2026-12-21",
  reason: "استلام من المورد — فرع مدينة نصر"
}, {
  item: "disinfect",
  type: "out",
  qty: 1,
  date: "2026-12-21",
  reason: "تعقيم غرف العلاج"
}, {
  item: "composite",
  type: "in",
  qty: 6,
  date: "2026-12-20",
  reason: "استلام من المورد"
}, {
  item: "orthoWire",
  type: "out",
  qty: 2,
  date: "2026-12-20",
  reason: "جلسات متابعة تقويم"
}, {
  item: "implants",
  type: "out",
  qty: 1,
  date: "2026-12-19",
  reason: "جلسة زراعة سن"
}];
function stPill(i) {
  var st = invState(i);
  if (st === "low") return '<span class="st-pill low">' + ic("alert") + "تحت الحد الأدنى</span>";
  if (st === "soon") return '<span class="st-pill soon">' + ic("clock") + "قرب الحد الأدنى</span>";
  return '<span class="st-pill ok">' + ic("check") + "مستوى آمن</span>";
}
function stLinkAr(i) {
  return i.proc ? procName(i.proc) : "كل الجلسات";
}
function stItemCard(i, idx) {
  var st = invState(i);
  var pct = Math.min(100, Math.round(i.qty / (i.min * 2) * 100));
  return '<article class="st-card' + (st === "low" ? " is-low" : st === "soon" ? " is-soon" : "") + '" style="--d:' + idx * 60 + 'ms">' + '<div class="top"><span class="tx-ic ' + i.cls + '">' + ic(i.icon) + "</span>" + "<div><h3>" + esc(i.ar) + '</h3><span class="tx-cat">' + ic("box") + ST_CATS[i.cat] + "</span></div></div>" + '<div class="st-qty"><span class="v"><span class="num">' + i.qty.toLocaleString("en-US") + '</span></span><span class="u">' + i.unitAr + " متاحة</span>" + '<span class="min">الحد الأدنى<b><span class="num">' + i.min.toLocaleString("en-US") + "</span> " + i.unitAr + "</b></span></div>" + '<div class="st-track" aria-hidden="true"><i style="width:' + pct + "%;--d:" + idx * 60 + 'ms"></i><span class="mark" style="inset-inline-start:50%"></span></div>' + '<div class="st-scale"><span>نفاد</span><span>الحد الأدنى</span><span>ضعف الحد</span></div>' + '<div class="st-meta">' + stPill(i) + '<span class="link">' + ic("tooth") + "يُستهلك في: " + esc(stLinkAr(i)) + "</span>" + "<span>" + ic("calendar") + "الصلاحية: " + esc(i.expAr) + "</span></div>" + '<div class="st-acts">' + '<button type="button" class="dash-btn line" data-st-open="detail" data-st-id="' + i.id + '">' + ic("file") + "التفاصيل</button>" + '<button type="button" class="dash-btn solid" data-st-open="move" data-st-id="' + i.id + '">' + ic("swap") + "حركة وارد / صادر</button>" + "</div></article>";
}
function stMoveRow(m, idx) {
  var i = invById(m.item);
  if (!i) return "";
  var isIn = m.type === "in";
  return '<div class="st-move" style="--d:' + idx * 55 + 'ms">' + '<span class="m-ic ' + (isIn ? "in" : "out") + '">' + ic(isIn ? "download" : "arrow") + "</span>" + '<div><div class="nm">' + esc(i.ar) + "</div>" + '<div class="meta">' + (m.date === DB.todayISO ? "اليوم" : fmtShortAr(m.date)) + " · " + esc(m.reason) + "</div></div>" + '<div class="amt ' + (isIn ? "in" : "out") + '"><span class="num">' + (isIn ? "+" : "−") + m.qty.toLocaleString("en-US") + "</span><small>" + (isIn ? "وارد" : "صادر") + " · " + i.unitAr + "</small></div></div>";
}
function stStockTab() {
  var low = INVENTORY.filter(function (i) {
    return invState(i) === "low";
  });
  var soon = INVENTORY.filter(function (i) {
    return invState(i) === "soon";
  });
  var todayMoves = ST_MOVES.filter(function (m) {
    return m.date === DB.todayISO;
  }).length;
  var q = S.stQuery.trim();
  var shown = INVENTORY.filter(function (i) {
    if (S.stFilter === "low" && invState(i) !== "low") return false;
    if (S.stFilter === "soon" && invState(i) !== "soon") return false;
    if (S.stFilter === "ok" && invState(i) !== "ok") return false;
    if (q && (i.ar + " " + ST_CATS[i.cat] + " " + stLinkAr(i)).indexOf(q) < 0) return false;
    return true;
  }).sort(function (a, b) {
    var o = {
      low: 0,
      soon: 1,
      ok: 2
    };
    return o[invState(a)] - o[invState(b)];
  });
  var kpis = [["k-petrol", "box", INVENTORY.length, "أصناف المخزن:", "أصناف مسجّلة بحدود دنيا", "مرتبطة بعلاج: " + INVENTORY.filter(function (i) {
    return i.proc;
  }).length, true], ["k-coral", "alert", low.length, "تحت الحد الأدنى:", "اطلب الآن قبل النفاد", low.length ? low.map(function (i) {
    return i.ar.split(" — ")[0];
  }).join(" · ") : "لا أصناف ناقصة", true], ["k-amber", "clock", soon.length, "قرب الحد الأدنى:", "راقبها قبل أن تنقص", soon.length ? soon.map(function (i) {
    return i.ar.split(" — ")[0];
  }).join(" · ") : "لا أصناف قريبة من الحد", true], ["k-aqua", "swap", todayMoves, "حركات مخزون اليوم:", "وارد وصادر مسجّل اليوم", "الحركات المسجّلة: " + ST_MOVES.length, true]];
  return '<section class="appt-kpis" aria-label="ملخص المخزن">' + kpis.map(function (k, i) {
    return '<div class="dash-kpi ' + k[0] + (k[6] ? " is-count" : "") + ' dash-rise" style="--d:' + (60 + i * 60) + 'ms">' + '<div class="ic-disc">' + ic(k[1]) + '</div><div class="v">' + (k[6] ? '<span class="cur">' + k[3] + '</span><span class="num" data-count="' + k[2] + '">' + k[2] + '</span>' : '<span class="num" data-count="' + k[2] + '">' + k[2] + '</span><span class="cur">' + k[3] + '</span>') + '</div><div class="l">' + k[4] + '</div><div class="s">' + ic("check") + (k[5].indexOf(": ") > 0 ? '<span class="cnt">' + esc(k[5]) + "</span>" : esc(k[5])) + "</div></div>";
  }).join("") + "</section>" + (low.length ? '<div class="st-alert dash-rise" style="--d:110ms"><span class="a-ic">' + ic("alert") + '</span><div><div class="t">تحذير نفاد — <span class="cnt">تحت الحد الأدنى: <span class="num">' + low.length + "</span></span></div>" + '<div class="s">' + low.map(function (i) {
    return esc(i.ar) + ' — متاح <span class="num">' + i.qty + "</span> من حد أدنى " + '<span class="num">' + i.min + "</span> " + i.unitAr;
  }).join(" · ") + " — سجّل واردًا عند الاستلام ليتحدث الرصيد فورًا.</div></div>" + '<button type="button" class="dash-btn solid" data-st-open="move" data-st-type="in">' + ic("download") + "تسجيل وارد</button></div>" : "") + '<div class="tx-toolbar dash-rise" style="--d:100ms">' + '<label class="tx-search">' + ic("search") + '<input type="search" data-st-search placeholder="ابحث باسم الصنف أو العلاج المرتبط" value="' + esc(S.stQuery) + '" aria-label="بحث في المخزن"></label>' + '<div class="tx-chips" role="group" aria-label="تصفية الأصناف حسب المستوى">' + [["all", "كل الأصناف", INVENTORY.length], ["low", "تحت الحد", low.length], ["soon", "قرب الحد", soon.length], ["ok", "مستوى آمن", INVENTORY.length - low.length - soon.length]].map(function (f) {
    return '<button type="button" data-st-filter="' + f[0] + '" aria-pressed="' + (S.stFilter === f[0]) + '">' + f[1] + ': <span class="n num">' + f[2] + "</span></button>";
  }).join("") + "</div></div>" + '<div class="tx-layout"><div class="st-grid">' + (shown.length ? shown.map(stItemCard).join("") : '<div class="tx-empty"><div class="t">لا أصناف مطابقة</div>' + '<div class="s">جرّب كلمة بحث أخرى أو اختر «كل الأصناف» لعرض المخزن كاملًا.</div></div>') + "</div>" + '<aside class="st-moves dash-rise" style="--d:140ms" aria-label="سجل حركة المخزن">' + '<header><span class="h-ic">' + ic("swap") + '</span><div><h2>حركة الوارد والصادر</h2>' + '<div class="h-sub">كل حركة مرتبطة بصنف وسبب — الصادر يخصم من الرصيد فورًا</div></div></header>' + '<div class="body">' + ST_MOVES.slice(0, 8).map(stMoveRow).join("") + '<button type="button" class="dash-btn solid" data-st-open="move">' + ic("plus") + "تسجيل حركة جديدة</button>" + '<button type="button" class="dash-btn line" data-st-open="add">' + ic("box") + "إضافة صنف للمخزن</button>" + "</div></aside></div>";
}
function repRange() {
  if (S.repPeriod === "week") return {
    from: addDaysISO(DB.todayISO, -6),
    to: DB.todayISO,
    label: "آخر 7 أيام — حتى اليوم"
  };
  if (S.repPeriod === "quarter") return {
    from: "2026-10-01",
    to: DB.todayISO,
    label: "أكتوبر – ديسمبر حتى اليوم"
  };
  return {
    from: "2026-12-01",
    to: DB.todayISO,
    label: "ديسمبر حتى اليوم"
  };
}
function repInRange(a, r) {
  return a.date >= r.from && a.date <= r.to;
}
function repCollected(list, r) {
  var sum = list.reduce(function (s, a) {
    return s + (a.paid || 0);
  }, 0);
  if (r.from <= DB.todayISO && DB.todayISO <= r.to) sum += DB.extraPaymentToday.amount + (DB.extraCollected || 0);
  return sum;
}
function repBuckets(r) {
  var out = [];
  function bucket(from, to, label, hot) {
    var list = DB.appointments.filter(function (a) {
      return a.date >= from && a.date <= to;
    });
    var v = repCollected(list, {
      from: from,
      to: to
    });
    out.push({
      label: label,
      value: v,
      hot: !!hot
    });
  }
  if (S.repPeriod === "week") {
    for (var i = 6; i >= 0; i--) {
      var iso = addDaysISO(DB.todayISO, -i);
      bucket(iso, iso, i === 0 ? "اليوم" : APPT_DAYNAMES[parseISO(iso).getDay()], i === 0);
    }
  } else if (S.repPeriod === "quarter") {
    bucket("2026-10-01", "2026-10-31", "أكتوبر");
    bucket("2026-11-01", "2026-11-30", "نوفمبر");
    bucket("2026-12-01", DB.todayISO, "ديسمبر", true);
  } else {
    bucket("2026-12-01", "2026-12-07", "1–7 ديسمبر");
    bucket("2026-12-08", "2026-12-14", "8–14 ديسمبر");
    bucket("2026-12-15", DB.todayISO, "15–22 ديسمبر", true);
  }
  return out;
}
function repReportsTab() {
  var r = repRange();
  var list = DB.appointments.filter(function (a) {
    return repInRange(a, r);
  });
  var done = list.filter(function (a) {
    return a.status === "completed";
  });
  var revenue = (TX_INVOICES || []).filter(function (i) {
    return i.issued >= r.from && i.issued <= r.to;
  }).reduce(function (s, i) {
    var sub = (i.items || []).reduce(function (x, it) {
      return x + (it.price != null ? it.price : PROC[it.proc].price) * it.qty;
    }, 0);
    return s + sub - (i.discount || 0);
  }, 0);
  var collected = repCollected(list, r);
  var collectPct = revenue ? Math.round(collected / revenue * 100) : 0;
  var workDays = 0;
  for (var iso = r.from; iso <= r.to; iso = addDaysISO(iso, 1)) if (!isFriday(iso)) workDays++;
  var bookedMins = list.filter(function (a) {
    return a.status !== "cancelled" && a.status !== "noshow";
  }).reduce(function (s, a) {
    return s + a.duration;
  }, 0);
  var occPct = workDays ? Math.round(bookedMins / (workDays * DB.chairs.length * 720) * 100) : 0;
  var overdue = txOpenInvoices().filter(function (i) {
    return txInvStatus(i) === "overdue";
  }).sort(function (a, b) {
    return a.due < b.due ? -1 : 1;
  });
  var overdueAmt = overdue.reduce(function (s, i) {
    return s + txInvTotals(i).due;
  }, 0);
  var buckets = repBuckets(r);
  var bMax = Math.max.apply(null, buckets.map(function (b) {
    return b.value;
  }).concat([1]));
  var byProc = {};
  done.forEach(function (a) {
    if (!byProc[a.proc]) byProc[a.proc] = {
      n: 0,
      paid: 0
    };
    byProc[a.proc].n++;
    byProc[a.proc].paid += a.paid || 0;
  });
  var top = Object.keys(byProc).map(function (k) {
    return {
      key: k,
      n: byProc[k].n,
      paid: byProc[k].paid
    };
  }).sort(function (a, b) {
    return b.n - a.n;
  }).slice(0, 5);
  var topMax = top.length ? top[0].n : 1;
  var mix = {
    cash: 0,
    card: 0,
    transfer: 0
  };
  done.forEach(function (a) {
    if (a.paid && a.method) mix[a.method] += a.paid;
  });
  if (r.from <= DB.todayISO && DB.todayISO <= r.to) {
    mix.cash += DB.extraPaymentToday.amount;
    var byM = DB.extraCollectedByMethod || {};
    Object.keys(byM).forEach(function (m) {
      mix[m] = (mix[m] || 0) + byM[m];
    });
  }
  var mixTotal = mix.cash + mix.card + mix.transfer;
  var kpis = [["k-petrol", "trending", revenue, "جنيه مصري", "إيراد الفترة — قيمة العلاجات المنفذة", "<span class=\"cnt\">الجلسات المكتملة: <span class=\"num\">" + done.length + "</span></span>"], ["k-aqua", "banknote", collected, "جنيه مصري محصّل", "التحصيل الفعلي في الفترة", "<span class=\"cnt\">نسبة التحصيل: <span class=\"num\">" + collectPct + "%</span></span> من الإيراد المنفذ"], ["k-green", "armchair", occPct, "٪ إشغال", "نسبة إشغال الكراسي الأربعة", "<span class=\"cnt\">دقائق محجوزة: <span class=\"num\">" + bookedMins.toLocaleString("en-US") + "</span></span> · <span class=\"cnt\">أيام العمل: <span class=\"num\">" + workDays + "</span></span>"], ["k-coral", "alert", overdueAmt, "جنيه مصري متأخر", "متأخرات تجاوزت الاستحقاق", "<span class=\"cnt\">الفواتير المتأخرة: <span class=\"num\">" + overdue.length + "</span></span>"]];
  return '<div class="tx-toolbar dash-rise" style="--d:80ms">' + '<div class="tx-chips" role="group" aria-label="فترة التقرير">' + [["week", "آخر 7 أيام"], ["month", "ديسمبر حتى اليوم"], ["quarter", "أكتوبر – ديسمبر"]].map(function (f) {
    return '<button type="button" data-rep-period="' + f[0] + '" aria-pressed="' + (S.repPeriod === f[0]) + '">' + ic("calendar") + f[1] + "</button>";
  }).join("") + "</div></div>" + '<section class="appt-kpis" aria-label="مؤشرات الفترة" style="margin-top:20px">' + kpis.map(function (k, i) {
    return '<div class="dash-kpi ' + k[0] + ' dash-rise" style="--d:' + (60 + i * 60) + 'ms">' + '<div class="ic-disc">' + ic(k[1]) + '</div><div class="v"><span class="num" data-count="' + k[2] + '">' + k[2].toLocaleString("en-US") + '</span><span class="cur">' + k[3] + '</span></div><div class="l">' + k[4] + '</div><div class="s">' + ic("check") + k[5] + "</div></div>";
  }).join("") + "</section>" + '<div class="rep-grid">' + '<section class="rep-panel dash-rise" style="--d:120ms" aria-label="التحصيل عبر الفترة">' + '<header><span class="h-ic">' + ic("chart") + '</span><div><h2>التحصيل عبر الفترة</h2>' + '<div class="h-sub">المحصّل الفعلي بالجنيه — ' + r.label + "</div></div>" + '<div class="h-end"><span class="dash-count"><span class="cnt">الإجمالي: <span class="num">' + collected.toLocaleString("en-US") + "</span> ج.م</span></span></div></header>" + '<div class="body"><div class="rep-chart" style="grid-template-columns:repeat(' + buckets.length + ',minmax(0,1fr))">' + buckets.map(function (b, i) {
    var h = Math.max(9, Math.round(b.value / bMax * 158));
    return '<div class="rep-col' + (b.hot ? " hot" : "") + '" title="' + b.label + ": " + b.value.toLocaleString("en-US") + ' ج.م">' + '<span class="val num">' + (Math.round(b.value / 100) / 10).toLocaleString("en-US") + "k</span>" + '<span class="bar" style="height:' + h + "px;--d:" + i * 75 + 'ms"></span>' + '<span class="day">' + b.label + "</span></div>";
  }).join("") + "</div></div></section>" + '<section class="rep-panel dash-rise" style="--d:180ms" aria-label="العلاجات الأكثر تنفيذًا">' + '<header><span class="h-ic">' + ic("tooth") + '</span><div><h2>الأكثر تنفيذًا</h2>' + '<div class="h-sub">جلسات مكتملة في الفترة ومحصّلها</div></div></header>' + '<div class="body">' + (top.length ? top.map(function (t2, i) {
    return '<div class="rep-row"><span class="nm">' + ic("tooth") + esc(procName(t2.key)) + "</span>" + '<span class="track"><span class="fill" style="display:block;width:' + Math.round(t2.n / topMax * 100) + "%;background:var(--aqua);--d:" + i * 80 + 'ms"></span></span>' + '<span class="amt"><b><span class="cnt">الجلسات: <span class="num">' + t2.n + '</span></span></b>' + "<small>محصّل " + txMoney(t2.paid) + "</small></span></div>";
  }).join("") : '<p class="muted3" style="font-size:15.5px;line-height:1.8">لا جلسات مكتملة في هذه الفترة.</p>') + "</div></section></div>" + '<div class="rep-grid">' + '<section class="rep-panel dash-rise" style="--d:140ms" aria-label="وسائل التحصيل">' + '<header><span class="h-ic">' + ic("wallet") + '</span><div><h2>وسائل التحصيل</h2>' + '<div class="h-sub">توزيع محصّل الفترة حسب وسيلة الدفع</div></div></header>' + '<div class="body">' + [["cash", "نقدي", "banknote", "var(--aqua)"], ["card", "بطاقة", "card", "var(--petrol)"], ["transfer", "تحويل بنكي", "building", "var(--slate)"]].map(function (m, i) {
    var pct = mixTotal ? Math.round(mix[m[0]] / mixTotal * 100) : 0;
    return '<div class="rep-row"><span class="nm">' + ic(m[2]) + m[1] + "</span>" + '<span class="track"><span class="fill" style="display:block;width:' + pct + "%;background:" + m[3] + ";--d:" + i * 80 + 'ms"></span></span>' + '<span class="amt"><b>' + txMoney(mix[m[0]]) + "</b><small>" + '<span class="num">' + pct + "</span>% من المحصّل</small></span></div>";
  }).join("") + "</div></section>" + '<section class="rep-panel dash-rise" style="--d:200ms" aria-label="المتأخرات">' + '<header><span class="h-ic co">' + ic("alert") + '</span><div><h2>المتأخرات</h2>' + '<div class="h-sub">فواتير تجاوزت الاستحقاق — سجّل دفعة مباشرة من هنا</div></div>' + '<div class="h-end"><span class="dash-count due"><span class="cnt">المتأخرات: <span class="num">' + overdueAmt.toLocaleString("en-US") + "</span> ج.م</span></span></div></header>" + '<div class="body">' + (overdue.length ? overdue.map(function (inv, i) {
    var p = dbPatient(inv.patientId),
      tt = txInvTotals(inv);
    var days = Math.round((parseISO(DB.todayISO) - parseISO(inv.due)) / 86400000);
    return '<div class="rep-od" style="--d:' + i * 60 + 'ms">' + '<span class="dash-av ' + DASH_AV[i % 5] + '" aria-hidden="true">' + esc(initials(p.ar)) + "</span>" + '<div><div class="nm">' + esc(p.ar) + "</div>" + '<div class="meta">فاتورة <span class="num">' + inv.no + "</span> · استحقاق " + fmtShortAr(inv.due) + "</div>" + '<span class="late">' + ic("alert") + "<span class=\"cnt\">أيام التأخير: <span class=\"num\">" + days + "</span></span></span></div>" + '<div class="end"><div class="amt">' + txMoney(tt.due) + "</div></div>" + '<button type="button" class="dash-btn solid" data-st-pay="' + inv.no + '">' + ic("wallet") + "تسجيل دفعة</button></div>";
  }).join("") : '<p class="muted3" style="font-size:15.5px;line-height:1.8">لا متأخرات — كل الفواتير داخل الاستحقاق.</p>') + "</div></section></div>";
}
function stPhotoStrip() {
  var shots = S.stTab === "reports" ? [["photo-session.jpg", "chart", "أرقام من الجلسات", "التقارير تُحسب من مواعيد وفواتير العيادة", "جلسة علاج على كرسي الأسنان"], ["photo-care.jpg", "wallet", "تحصيل موثق", "كل دفعة مسجلة بالتاريخ ووسيلة الدفع", "جلسة علاج أسنان داخل العيادة"], ["photo-operatory.jpg", "armchair", "إشغال الكراسي", "السعة محسوبة على أربع كراسي من 9 إلى 9", "غرفة علاج أسنان مجهزة"], ["photo-xray.jpg", "image", "تشخيص موثق", "الإيراد مرتبط بإجراءات موثقة بالأشعة", "أشعة بانوراما للأسنان"]] : [["photo-instruments.jpg", "shield", "تعقيم لكل جلسة", "أدوات ومستهلكات مجهزة قبل كل علاج", "أدوات أسنان معقمة على صينية"], ["photo-ortho.jpg", "activity", "مستهلكات التقويم", "أسلاك ومواد مرتبطة بجلسات الشدّ", "جلسة تقويم أسنان"], ["photo-treatment.jpg", "tooth", "استهلاك مرتبط بالعلاج", "كل صنف مربوط بالإجراء المستهلك له", "جلسة علاج أسنان"], ["photo-operatory2.jpg", "armchair", "أربع كراسي علاج", "المخزن يخدم كراسي فرع مدينة نصر الأربعة", "غرفة علاج أسنان مجهزة"]];
  return '<section class="dash-strip dash-rise" style="--d:120ms" aria-label="من داخل العيادة">' + '<div class="dash-strip-head"><span class="h-ic">' + ic("image") + "</span><div>" + "<h2>من داخل العيادة</h2>" + '<div class="h-sub">المخزن والتقارير مرتبطة بجلسات حقيقية على كراسي العيادة</div></div></div>' + '<div class="dash-strip-grid">' + shots.map(function (sh, i) {
    return '<figure class="dash-shot" style="--d:' + i * 90 + 'ms"><img src="assets/' + sh[0] + '" alt="' + sh[4] + '" loading="lazy"><figcaption><span class="cap-t">' + ic(sh[1]) + sh[2] + '</span><span class="cap-s">' + sh[3] + "</span></figcaption></figure>";
  }).join("") + "</div></section>";
}
function stock4() {
  var low = INVENTORY.filter(function (i) {
    return invState(i) === "low";
  }).length;
  var open = txOpenInvoices();
  var overdueAmt = open.filter(function (i) {
    return txInvStatus(i) === "overdue";
  }).reduce(function (s, i) {
    return s + txInvTotals(i).due;
  }, 0);
  return '<div class="dash' + (S.counted && !S.dashAnimate ? " quiet" : "") + '">' + dashRail("stock") + '<div class="dash-main tx-main">' + '<section class="appt-hero st-hero dash-rise"><div class="appt-hero-txt">' + '<span class="dash-date">' + ic("box") + "الثلاثاء 22 ديسمبر 2026 · فرع مدينة نصر</span>" + '<h1>المخزن <span class="aq">والتقارير</span></h1>' + '<p class="lede2">أصناف بكميات وحدود دنيا وتحذير نفاد وحركة وارد وصادر، ' + 'كل صنف مرتبط بالعلاج المستهلك له — وتقارير إيراد وتحصيل وإشغال ' + 'ومتأخرات محسوبة من <b>بيانات العيادة نفسها</b>.</p>' + '<div class="dash-live">' + '<span class="now"><i></i>' + ic("box") + "<span class=\"cnt\">أصناف المخزن: <b class=\"num\">" + INVENTORY.length + "</b></span></span>" + '<span class="wait">' + ic("alert") + "<span class=\"cnt\">تحت الحد الأدنى: <b class=\"num\">" + low + "</b></span></span>" + '<span class="due">' + ic("wallet") + "<span class=\"cnt\">المتأخرات: <b class=\"num\">" + overdueAmt.toLocaleString("en-US") + "</b> ج.م</span></span></div>" + '<div class="dash-actions">' + '<button type="button" class="dash-btn solid" data-st-open="move">' + ic("swap") + "تسجيل حركة مخزون</button>" + '<button type="button" class="dash-btn ghostw" data-st-open="add">' + ic("plus") + "إضافة صنف</button>" + "</div></div>" + '<figure class="dash-photo"><img src="assets/photo-instruments.jpg" ' + 'alt="أدوات أسنان معقمة مجهزة داخل العيادة"></figure></section>' + '<div class="tx-tabs" role="group" aria-label="المخزن أو التقارير">' + '<button type="button" data-st-tab="stock" aria-pressed="' + (S.stTab === "stock") + '">' + ic("box") + 'المخزن: <span class="n num">' + INVENTORY.length + "</span></button>" + '<button type="button" data-st-tab="reports" aria-pressed="' + (S.stTab === "reports") + '">' + ic("chart") + 'التقارير: <span class="n num">' + open.length + "</span></button></div>" + (S.stTab === "reports" ? repReportsTab() : stStockTab()) + stPhotoStrip() + "</div>" + dashMnav("stock") + (S.stDrawer ? stDrawerHTML() : dashDrawer()) + "</div>";
}
function stOpenDrawer(d) {
  S.stDrawer = d;
  renderStage(false);
  animateDrawer();
  setTimeout(function () {
    var f = document.querySelector(".dash-drawer input,.dash-drawer select,.dash-drawer textarea");
    if (f) f.focus();
  }, 430);
}
function stCloseDrawer() {
  var dr = document.querySelector(".dash-drawer"),
    sc = document.querySelector(".dash-scrim");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (dr) dr.classList.remove("open");
  if (sc) sc.classList.remove("open");
  setTimeout(function () {
    S.stDrawer = null;
    renderStage(false);
  }, reduced ? 0 : 380);
}
function stMoveForm(d) {
  if (!d.item) d.item = INVENTORY[0].id;
  if (!d.mtype) d.mtype = "out";
  var i = invById(d.item);
  var body = '<form class="book-form" id="stMoveForm">' + '<div class="book-field"><label>' + ic("swap") + "نوع الحركة</label>" + '<div class="tx-toggle-row" role="group" aria-label="نوع الحركة">' + '<button type="button" data-st-mtype="in" aria-pressed="' + (d.mtype === "in") + '">' + ic("download") + "وارد — استلام</button>" + '<button type="button" data-st-mtype="out" aria-pressed="' + (d.mtype === "out") + '">' + ic("arrow") + "صادر — استهلاك</button></div></div>" + '<div class="book-field"><label for="stItemSel">' + ic("box") + "الصنف</label>" + '<select id="stItemSel" aria-label="الصنف">' + INVENTORY.map(function (x) {
    return '<option value="' + x.id + '"' + (x.id === d.item ? " selected" : "") + ">" + esc(x.ar) + " — متاح " + x.qty + " " + x.unitAr + "</option>";
  }).join("") + '</select><div class="hint2">الرصيد الحالي <span class="num">' + i.qty + "</span> " + i.unitAr + " · الحد الأدنى <span class=\"num\">" + i.min + "</span> · يُستهلك في: " + esc(stLinkAr(i)) + "</div></div>" + '<div class="book-2col"><div class="book-field"><label for="stQty">' + ic("plus") + "الكمية (" + i.unitAr + ")</label>" + '<input id="stQty" type="number" aria-label="كمية الحركة" min="1" step="1" required value="' + (d.qty || "") + '" placeholder="مثال: 10"></div>' + '<div class="book-field"><label for="stReason">' + ic("file") + "السبب</label>" + '<input id="stReason" type="text" aria-label="سبب الحركة" value="' + esc(d.reason || "") + '" placeholder="' + (d.mtype === "in" ? "مثال: استلام من المورد" : "مثال: جلسة " + esc(stLinkAr(i))) + '"></div></div>' + '<div class="book-summary"><div class="row"><span>الرصيد بعد الحركة</span><b>' + (d.mtype === "in" ? "يزيد" : "ينقص") + " بمقدار الكمية المدخلة</b></div>" + '<div class="row"><span>حالة الصنف الآن</span><b>' + (invState(i) === "low" ? "تحت الحد الأدنى" : invState(i) === "soon" ? "قرب الحد الأدنى" : "مستوى آمن") + "</b></div></div>" + '<button type="submit" class="dash-btn solid" style="justify-content:center">' + ic("check") + "تسجيل الحركة وتحديث الرصيد</button></form>";
  return txDrawerShell("حركة مخزون", "وارد يرفع الرصيد وصادر يخصم منه فورًا، ويتحدث تحذير النفاد في كل الشاشات.", "photo-instruments.jpg", "أدوات أسنان معقمة", body);
}
function stAddForm(d) {
  var body = '<form class="book-form" id="stItemForm">' + '<div class="book-field"><label for="stName">' + ic("box") + "اسم الصنف</label>" + '<input id="stName" type="text" aria-label="اسم الصنف" required placeholder="مثال: أغطية كرسي disposable"></div>' + '<div class="book-2col"><div class="book-field"><label for="stCatSel">' + ic("file") + "الفئة</label><select id=\"stCatSel\" aria-label=\"فئة الصنف\">" + Object.keys(ST_CATS).map(function (c) {
    return '<option value="' + c + '">' + ST_CATS[c] + "</option>";
  }).join("") + '</select></div><div class="book-field"><label for="stUnit">' + ic("box") + "الوحدة</label>" + '<input id="stUnit" type="text" aria-label="وحدة الصنف" required placeholder="مثال: علبة"></div></div>' + '<div class="book-2col"><div class="book-field"><label for="stQty0">' + ic("plus") + "الكمية الحالية</label>" + '<input id="stQty0" type="number" aria-label="الكمية الحالية" min="0" step="1" required placeholder="مثال: 24"></div>' + '<div class="book-field"><label for="stMin">' + ic("alert") + "الحد الأدنى</label>" + '<input id="stMin" type="number" aria-label="الحد الأدنى" min="1" step="1" required placeholder="مثال: 10"></div></div>' + '<div class="book-2col"><div class="book-field"><label for="stProcSel">' + ic("tooth") + "العلاج المستهلك له</label><select id=\"stProcSel\" aria-label=\"العلاج المستهلك له\">" + '<option value="">كل الجلسات</option>' + Object.keys(PROC).map(function (k) {
    return '<option value="' + k + '">' + esc(procName(k)) + "</option>";
  }).join("") + '</select></div><div class="book-field"><label for="stExp">' + ic("calendar") + "الصلاحية</label>" + '<input id="stExp" type="text" aria-label="تاريخ الصلاحية" placeholder="مثال: مارس 2027"></div></div>' + '<button type="submit" class="dash-btn solid" style="justify-content:center">' + ic("check") + "إضافة الصنف للمخزن</button></form>";
  return txDrawerShell("إضافة صنف", "صنف جديد بكمية وحد أدنى وعلاج مستهلك — يظهر في المخزن وتحذيراته فورًا.", "photo-operatory2.jpg", "غرفة علاج أسنان مجهزة", body);
}
function stDetail(d) {
  var i = invById(d.id);
  if (!i) return "";
  var pct = Math.min(100, Math.round(i.qty / (i.min * 2) * 100));
  var moves = ST_MOVES.filter(function (m) {
    return m.item === i.id;
  });
  var body = '<div class="dash-dr-card" style="padding:20px 22px">' + '<div style="display:flex;align-items:center;gap:13px;flex-wrap:wrap">' + '<span class="tx-ic ' + i.cls + '">' + ic(i.icon) + "</span>" + "<div style=\"flex:1;min-width:0\"><div style=\"font-size:20px;font-weight:800;color:var(--petrol)\">" + esc(i.ar) + "</div>" + '<div class="muted3" style="font-size:14.5px">' + ST_CATS[i.cat] + " · الصلاحية " + esc(i.expAr) + "</div></div>" + stPill(i) + "</div>" + '<div class="st-qty"><span class="v"><span class="num">' + i.qty.toLocaleString("en-US") + '</span></span><span class="u">' + i.unitAr + " متاحة</span>" + '<span class="min">الحد الأدنى<b><span class="num">' + i.min + "</span> " + i.unitAr + "</b></span></div>" + '<div class="st-track" aria-hidden="true"><i style="width:' + pct + '%;background:' + (invState(i) === "low" ? "var(--coral)" : invState(i) === "soon" ? "var(--amber)" : "var(--green)") + '"></i><span class="mark" style="inset-inline-start:50%"></span></div>' + '<div class="st-scale"><span>نفاد</span><span>الحد الأدنى</span><span>ضعف الحد</span></div>' + '<div class="st-meta"><span class="link">' + ic("tooth") + "يُستهلك في: " + esc(stLinkAr(i)) + "</span></div>" + '<p class="muted3" style="font-size:15px;line-height:1.8;margin:14px 0 0">' + esc(i.use || "") + "</p></div>" + '<h3 style="margin:24px 0 4px;font-size:19px;font-weight:800;color:var(--petrol)">حركات هذا الصنف</h3>' + (moves.length ? moves.map(stMoveRow).join("") : '<p class="muted3" style="font-size:15px;line-height:1.8">لا حركات مسجلة على هذا الصنف بعد.</p>') + '<div class="dash-dr-acts">' + '<button type="button" class="dash-btn solid" data-st-open="move" data-st-id="' + i.id + '" data-st-type="in">' + ic("download") + "تسجيل وارد</button>" + '<button type="button" class="dash-btn petrol" data-st-open="move" data-st-id="' + i.id + '" data-st-type="out">' + ic("arrow") + "تسجيل صادر</button>" + '<button type="button" class="dash-btn line" data-st-close>' + ic("x") + "إغلاق</button></div>";
  return txDrawerShell(esc(i.ar), "الرصيد والحد الأدنى والعلاج المستهلك وسجل الحركات في مكان واحد.", "photo-instruments.jpg", "أدوات أسنان معقمة", body);
}
function stDrawerHTML() {
  var d = S.stDrawer;
  if (!d) return "";
  if (d.type === "move") return stMoveForm(d);
  if (d.type === "add") return stAddForm(d);
  if (d.type === "detail") return stDetail(d);
  return "";
}
var RENDER = {
  dashboard: dash4,
  appointments: appt4,
  patient: patient4,
  treatments: treatments4,
  stock: stock4
};
function initMotion() {
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    S.counted = true;
    return;
  }
  var counters = S.counted ? [] : document.querySelectorAll("#stage [data-count]");
  if (counters.length) S.counted = true;
  counters.forEach(function (el, i) {
    var target = +el.getAttribute("data-count"),
      t0 = null,
      dur = 950,
      delay = 250 + i * 90;
    function step(ts) {
      if (!t0) t0 = ts;
      var f = Math.min(1, Math.max(0, (ts - t0 - delay) / dur));
      var e = 1 - Math.pow(1 - f, 4);
      el.textContent = Math.round(target * e).toLocaleString("en-US");
      if (f < 1) requestAnimationFrame(step);else el.textContent = target.toLocaleString("en-US");
    }
    requestAnimationFrame(step);
  });
  document.querySelectorAll("#stage .revchart").forEach(function (svg) {
    svg.querySelectorAll("path").forEach(function (path, i) {
      if (i === 0) {
        __tunnel.setStyle(path, "opacity", "0");
        __tunnel.setStyle(path, "transition", "opacity .9s ease 300ms");
        requestAnimationFrame(function () {
          __tunnel.setStyle(path, "opacity", "1");
        });
        return;
      }
      __tunnel.setAttr(path, "pathLength", "1");
      if (i === 1) {
        __tunnel.setStyle(path, "strokeDasharray", "0.012 0.012");
        __tunnel.setStyle(path, "opacity", "0");
        __tunnel.setStyle(path, "transition", "opacity .8s ease 500ms");
        requestAnimationFrame(function () {
          __tunnel.setStyle(path, "opacity", "1");
        });
        return;
      }
      __tunnel.setStyle(path, "strokeDasharray", "1");
      __tunnel.setStyle(path, "strokeDashoffset", "1");
      __tunnel.setStyle(path, "transition", "stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1) 150ms");
      requestAnimationFrame(function () {
        __tunnel.setStyle(path, "strokeDashoffset", "0");
      });
    });
  });
}
function renderStage(animate) {
  var stage = document.getElementById("stage");
  S.dashAnimate = !!animate;
  __tunnel.setInnerHTML(stage, RENDER[S.screen](), "innerHTML");
  // الدروار المفتوح بيترندر مفتوح من أول لحظة: بنحط .open على العنصر الجديد نفسه
  // بدل ما نستنى فريمين على عنصر ممكن يكون اتبدّل في رندر تاني (سبب إن أول ضغطة تفشل).
  if (S.booking || S.drawerId || S.pfDrawer) {
    var _dr = stage.querySelector(".dash-drawer"), _sc = stage.querySelector(".dash-scrim");
    if (_dr) _dr.classList.add("open");
    if (_sc) _sc.classList.add("open");
  }
  if (animate) {
    stage.classList.remove("stage-anim");
    void stage.offsetWidth;
    stage.classList.add("stage-anim");
  }
  initMotion();
}
function renderAll(animate) {
  renderStage(animate);
}
var toastTimer = null;
function toast(msg) {
  var el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    el.classList.remove("show");
  }, 2600);
}
var PALETTE_ITEMS = function () {
  var items = APPTS.map(function (a) {
    return {
      label: patName(a),
      sub: procName(a.proc) + " · " + a.time + " · " + t("chair") + " " + a.chair,
      screen: "patient"
    };
  });
  items.push({
    label: t("bookAppt"),
    sub: t("quickActions"),
    screen: "appointments"
  });
  items.push({
    label: t("createInvoice"),
    sub: t("quickActions"),
    screen: "treatments"
  });
  items.push({
    label: t("screens").stock,
    sub: t("alerts"),
    screen: "stock"
  });
  return items;
};
function openPalette() {
  var p = document.getElementById("palette");
  p.classList.add("open");
  var inp = document.getElementById("paletteInput");
  inp.value = "";
  renderPalette("");
  setTimeout(function () {
    inp.focus();
  }, 30);
}
function closePalette() {
  document.getElementById("palette").classList.remove("open");
}
function renderPalette(q) {
  var list = PALETTE_ITEMS().filter(function (i) {
    return !q || (i.label + " " + i.sub).toLowerCase().indexOf(q.toLowerCase()) > -1;
  });
  __tunnel.setInnerHTML(document.getElementById("paletteList"), list.length ? list.slice(0, 8).map(function (i) {
    return '<button type="button" class="palette-item" data-palette-go="' + i.screen + '">' + ic("search") + "<span>" + i.label + '</span><span class="muted">' + i.sub + "</span></button>";
  }).join("") : '<div class="palette-item muted">' + t("noResults") + "</div>", "innerHTML");
}
function animateDrawer() {
  // الدروار بيتفتح من أول ضغطة: بنستنى ظهور العنصر ونعيد المحاولة كام فريم،
  // وبنعيد الكلاس لو الرندر استبدل العنصر، وبنقرّب الدروار للشاشة لو اترسم برّه الفيو.
  var tries = 0;
  function step() {
    var dr = document.querySelector(".dash-drawer"),
      sc = document.querySelector(".dash-scrim");
    if (dr) {
      if (!dr.classList.contains("open")) dr.classList.add("open");
      if (sc && !sc.classList.contains("open")) sc.classList.add("open");
      if (tries === 4 && dr.getBoundingClientRect().top > window.innerHeight - 80) {
        try { dr.scrollIntoView({ block: "nearest" }); } catch (err) { window.scrollTo(0, document.body.scrollHeight); }
      }
      var close = document.querySelector(".dash-close");
      if (close && document.activeElement !== close && tries === 2) close.focus();
    }
    if (tries++ < 14) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function openDrawer(id) {
  S.booking = null;
  S.bookListOpen = false;
  S.drawerId = id;
  renderStage(false);
  animateDrawer();
}
function closeDrawer() {
  var dr = document.querySelector(".dash-drawer"),
    sc = document.querySelector(".dash-scrim");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (dr) dr.classList.remove("open");
  if (sc) sc.classList.remove("open");
  setTimeout(function () {
    S.drawerId = null;
    S.booking = null;
    S.bookError = "";
    S.bookListOpen = false;
    if (S.screen === "dashboard" || S.screen === "appointments" || S.screen === "patient") renderStage(false);
  }, reduced ? 0 : 380);
}
function openBooking(prefill) {
  S.drawerId = null;
  S.pfDrawer = null;
  S.bookError = "";
  S.bookListOpen = false;
  S.bookActive = -1;
  S.booking = newBooking(prefill);
  if (S.screen !== "appointments" && S.screen !== "patient") {
    S.screen = "appointments";
    syncHash();
  }
  renderStage(false);
  animateDrawer();
  setTimeout(function () {
    var f = document.getElementById("bkPatient");
    if (f) f.focus();
  }, 420);
}
document.addEventListener("click", function (e) {
  var el;
  if (el = e.target.closest("[data-book-open]")) {
    openBooking({
      chair: el.getAttribute("data-book-chair") ? +el.getAttribute("data-book-chair") : null,
      date: el.getAttribute("data-book-date") || null,
      proc: el.getAttribute("data-book-proc") || null,
      patient: el.getAttribute("data-book-patient") || "",
      docId: el.getAttribute("data-book-doc") ? +el.getAttribute("data-book-doc") : null,
      tooth: el.getAttribute("data-book-tooth") || ""
    });
    return;
  }
  if (e.target.closest("[data-book-close]")) {
    closeDrawer();
    return;
  }
  if (el = e.target.closest("[data-book-chair]")) {
    S.booking.chair = +el.getAttribute("data-book-chair");
    S.booking.time = "";
    renderStage(false);
    animateDrawer();
    return;
  }
  if (el = e.target.closest("[data-book-slot]")) {
    S.booking.time = el.getAttribute("data-book-slot");
    S.bookError = "";
    renderStage(false);
    animateDrawer();
    return;
  }
  if (el = e.target.closest("[data-appt-view]")) {
    S.apptView = el.getAttribute("data-appt-view");
    renderStage(true);
    return;
  }
  if (el = e.target.closest("[data-appt-nav]")) {
    S.apptDate = addDaysISO(S.apptDate, +el.getAttribute("data-appt-nav") * (S.apptView === "week" ? 7 : 1));
    renderStage(true);
    return;
  }
  if (e.target.closest("[data-appt-today]")) {
    S.apptDate = DB.todayISO;
    renderStage(true);
    return;
  }
  if (el = e.target.closest("[data-appt-day]")) {
    S.apptDate = el.getAttribute("data-appt-day");
    S.apptView = "day";
    renderStage(true);
    document.getElementById("stage").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
    return;
  }
  if (el = e.target.closest("[data-appt-chair]")) {
    S.apptChair = el.getAttribute("data-appt-chair");
    renderStage(false);
    return;
  }
  if (el = e.target.closest("[data-dash-filter]")) {
    S.dashFilter = el.getAttribute("data-dash-filter");
    renderStage(false);
    return;
  }
  if (el = e.target.closest("[data-quick-action]")) {
    var qid = el.getAttribute("data-quick-id");
    var qappt = DB.appointments.filter(function (x) {
      return x.id === qid;
    })[0];
    if (qappt) {
      var qnext = el.getAttribute("data-quick-action");
      qappt.status = qnext;
      if (qnext === "completed" && !qappt.paid) {
        qappt.paid = PROC[qappt.proc].price;
        qappt.method = "cash";
      }
      var qp = dbPatient(qappt.patientId);
      toast(qnext === "progress" ? "بدأت جلسة " + qp.ar + " على كرسي " + qappt.chair : qnext === "waiting" ? "سُجل وصول " + qp.ar + " — في قائمة الانتظار" : qnext === "confirmed" ? "تم تأكيد موعد " + qp.ar : qnext === "cancelled" ? "أُلغي موعد " + qp.ar + " وتحرر الكرسي " + qappt.chair : "اكتملت جلسة " + qp.ar + " وسُجل التحصيل");
    }
    renderStage(false);
    return;
  }
  if (el = e.target.closest("[data-appt-day-chair]")) {
    var parts = el.getAttribute("data-appt-day-chair").split("|");
    S.apptDate = parts[0];
    S.apptChair = parts[1];
    S.apptView = "day";
    renderStage(true);
    document.getElementById("stage").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
    return;
  }
  if (el = e.target.closest("[data-appt-action]")) {
    var appt = DB.appointments.filter(function (x) {
      return x.id === S.drawerId;
    })[0];
    if (appt) {
      var next = el.getAttribute("data-appt-action");
      appt.status = next;
      if (next === "completed" && !appt.paid) {
        appt.paid = PROC[appt.proc].price;
        appt.method = "cash";
      }
      var p = dbPatient(appt.patientId);
      toast(next === "progress" ? "بدأت جلسة " + p.ar + " على كرسي " + appt.chair : next === "waiting" ? "سُجل وصول " + p.ar + " — في قائمة الانتظار" : next === "confirmed" ? "تم تأكيد موعد " + p.ar : next === "cancelled" ? "أُلغي موعد " + p.ar + " وتحرر الكرسي " + appt.chair : next === "noshow" ? "سُجل عدم حضور " + p.ar : "اكتملت جلسة " + p.ar + " وسُجل التحصيل");
    }
    closeDrawer();
    return;
  }
  if (e.target.closest("[data-drawer-close]")) {
    closeDrawer();
    return;
  }
  if (el = e.target.closest("[data-appt]")) {
    openDrawer(el.getAttribute("data-appt"));
    return;
  }
  if (el = e.target.closest("[data-st-tab]")) {
    S.stTab = el.getAttribute("data-st-tab");
    renderStage(true);
    return;
  }
  if (el = e.target.closest("[data-rep-period]")) {
    S.repPeriod = el.getAttribute("data-rep-period");
    renderStage(false);
    return;
  }
  if (el = e.target.closest("[data-st-filter]")) {
    S.stFilter = el.getAttribute("data-st-filter");
    renderStage(false);
    return;
  }
  if (el = e.target.closest("[data-st-pay]")) {
    S.screen = "treatments";
    S.txTab = "invoices";
    syncHash();
    txOpenDrawer({
      type: "pay",
      no: el.getAttribute("data-st-pay"),
      method: "cash"
    });
    return;
  }
  if (el = e.target.closest("[data-st-open]")) {
    stOpenDrawer({
      type: el.getAttribute("data-st-open"),
      id: el.getAttribute("data-st-id") || null,
      item: el.getAttribute("data-st-id") || null,
      mtype: el.getAttribute("data-st-type") || null
    });
    return;
  }
  if (el = e.target.closest("[data-st-mtype]")) {
    if (S.stDrawer) {
      var qEl = document.getElementById("stQty"),
        rEl = document.getElementById("stReason");
      if (qEl) S.stDrawer.qty = qEl.value;
      if (rEl) S.stDrawer.reason = rEl.value;
      S.stDrawer.mtype = el.getAttribute("data-st-mtype");
      txKeepDrawer();
    }
    return;
  }
  if (e.target.closest("[data-st-close]")) {
    stCloseDrawer();
    return;
  }
  if (el = e.target.closest("[data-tx-tab]")) {
    S.txTab = el.getAttribute("data-tx-tab");
    renderStage(true);
    return;
  }
  if (el = e.target.closest("[data-tx-cat]")) {
    S.txCat = el.getAttribute("data-tx-cat");
    renderStage(false);
    return;
  }
  if (el = e.target.closest("[data-tx-inv-filter]")) {
    S.txInvFilter = el.getAttribute("data-tx-inv-filter");
    renderStage(false);
    return;
  }
  if (el = e.target.closest("[data-tx-pay]")) {
    txOpenDrawer({
      type: "pay",
      no: el.getAttribute("data-tx-pay"),
      method: "cash"
    });
    return;
  }
  if (el = e.target.closest("[data-tx-back-invoice]")) {
    txOpenDrawer({
      type: "invoice",
      no: el.getAttribute("data-tx-back-invoice")
    });
    return;
  }
  if (el = e.target.closest("[data-tx-open]")) {
    var txType = el.getAttribute("data-tx-open");
    if (txType === "create") S.txCreateSel = {};
    txOpenDrawer({
      type: txType,
      key: el.getAttribute("data-tx-key") || null
    });
    return;
  }
  if (el = e.target.closest("[data-tx-toggle]")) {
    var tg = el.getAttribute("data-tx-toggle");
    if (S.txDrawer) {
      S.txDrawer[tg] = !S.txDrawer[tg];
      txKeepDrawer();
    }
    return;
  }
  if (el = e.target.closest("[data-tx-method]")) {
    if (S.txDrawer) {
      S.txDrawer.method = el.getAttribute("data-tx-method");
      txKeepDrawer();
    }
    return;
  }
  if (el = e.target.closest("[data-tx-amt]")) {
    var amtIn = document.getElementById("txPayAmt");
    if (amtIn) {
      amtIn.value = el.getAttribute("data-tx-amt");
      amtIn.focus();
    }
    return;
  }
  if (el = e.target.closest("[data-tx-step]")) {
    var stepIdx = el.getAttribute("data-tx-step");
    S.txCreateSel[stepIdx] = !S.txCreateSel[stepIdx];
    txKeepDrawer();
    return;
  }
  if (e.target.closest("[data-tx-close]")) {
    if (S.stDrawer) stCloseDrawer();else txCloseDrawer();
    return;
  }
  if (el = e.target.closest("[data-tx-invoice]")) {
    txOpenDrawer({
      type: "invoice",
      no: el.getAttribute("data-tx-invoice")
    });
    return;
  }
  if (el = e.target.closest("[data-goto]")) {
    S.drawerId = null;
    S.booking = null;
    S.pfDrawer = null;
    S.txDrawer = null;
    S.stDrawer = null;
    S.bookListOpen = false;
    if (el.getAttribute("data-goto-tab")) S.txTab = el.getAttribute("data-goto-tab");
    S.screen = el.getAttribute("data-goto");
    syncHash();
    renderAll(true);
    document.getElementById("stage").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
    return;
  }
  if (el = e.target.closest("[data-pf-open]")) {
    S.pfDrawer = el.getAttribute("data-pf-open");
    renderStage(false);
    animateDrawer();
    setTimeout(function () {
      var f = document.getElementById(S.pfDrawer === "proc" ? "pfProcSel" : "pfNoteText");
      if (f) f.focus();
    }, 430);
    return;
  }
  if (e.target.closest("[data-pf-close]")) {
    var pdr = document.querySelector(".dash-drawer"),
      psc = document.querySelector(".dash-scrim");
    var pred = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (pdr) pdr.classList.remove("open");
    if (psc) psc.classList.remove("open");
    setTimeout(function () {
      S.pfDrawer = null;
      renderStage(false);
    }, pred ? 0 : 380);
    return;
  }
  if (el = e.target.closest("[data-pf-tab]")) {
    S.pfTab = el.getAttribute("data-pf-tab");
    renderStage(false);
    var tb = document.querySelector('[data-pf-tab="' + S.pfTab + '"]');
    if (tb) tb.focus({
      preventScroll: true
    });
    return;
  }
  if (el = e.target.closest("[data-pf-tooth]")) {
    S.pfTooth = +el.getAttribute("data-pf-tooth");
    renderStage(false);
    var toothBtn = document.querySelector('[data-pf-tooth="' + S.pfTooth + '"]');
    if (toothBtn) toothBtn.focus({
      preventScroll: true
    });
    if (window.innerWidth <= 900) {
      var det = document.getElementById("pfToothDetail");
      if (det) det.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    }
    return;
  }
  if (el = e.target.closest("[data-pf-cond]")) {
    var condKey = el.getAttribute("data-pf-cond");
    if (!PF_TEETH[S.pfTooth]) PF_TEETH[S.pfTooth] = {
      state: "healthy",
      diag: "لا ملاحظات مسجلة — السن سليم في آخر فحص",
      plan: "لا إجراء مخطط"
    };
    PF_TEETH[S.pfTooth].state = condKey;
    renderStage(false);
    toast("حُدّثت حالة السن " + S.pfTooth + " إلى «" + PF_STATES[condKey].ar + "» في ملف المريضة");
    var condBtn = document.querySelector('[data-pf-cond="' + condKey + '"]');
    if (condBtn) condBtn.focus({
      preventScroll: true
    });
    return;
  }
  if (el = e.target.closest("[data-pf-legend]")) {
    var legKey = el.getAttribute("data-pf-legend");
    S.pfHighlight = S.pfHighlight === legKey ? "" : legKey;
    renderStage(false);
    var legBtn = document.querySelector('[data-pf-legend="' + legKey + '"]');
    if (legBtn) legBtn.focus({
      preventScroll: true
    });
    return;
  }
  if (el = e.target.closest("[data-dent]")) {
    S.dentition = el.getAttribute("data-dent");
    S.tooth = S.dentition === "primary" ? 55 : 26;
    renderStage(false);
    return;
  }
  if (el = e.target.closest("[data-tooth]")) {
    S.tooth = +el.getAttribute("data-tooth");
    renderStage(false);
    return;
  }
  if (el = e.target.closest("[data-cond]")) {
    if (!TEETH[S.tooth]) TEETH[S.tooth] = {
      cond: "healthy"
    };
    TEETH[S.tooth].cond = el.getAttribute("data-cond");
    renderStage(false);
    toast(t("savedDemo"));
    return;
  }
  if (el = e.target.closest("[data-surface]")) {
    var code = el.getAttribute("data-surface");
    if (!SURFACES[S.tooth]) SURFACES[S.tooth] = {};
    var cur = SURFACES[S.tooth][code] || "";
    SURFACES[S.tooth][code] = cur === "" ? "caries" : cur === "caries" ? "filling" : "";
    if (!SURFACES[S.tooth][code]) delete SURFACES[S.tooth][code];
    renderStage(false);
    toast(t("savedDemo"));
    return;
  }
  if (el = e.target.closest("[data-tab]")) {
    S.tab = el.getAttribute("data-tab");
    renderStage(false);
    return;
  }
  if (e.target.closest("[data-palette]")) {
    openPalette();
    return;
  }
  if (el = e.target.closest("[data-palette-go]")) {
    S.screen = el.getAttribute("data-palette-go");
    closePalette();
    renderAll(true);
    return;
  }
  if (e.target.id === "palette") {
    closePalette();
    return;
  }
  if (e.target.closest("[data-mock]")) {
    toast(t("mockNote"));
    return;
  }
});
document.addEventListener("change", function (e) {
  if (e.target.id === "stItemSel" && S.stDrawer) {
    var sq = document.getElementById("stQty"),
      sr = document.getElementById("stReason");
    if (sq) S.stDrawer.qty = sq.value;
    if (sr) S.stDrawer.reason = sr.value;
    S.stDrawer.item = e.target.value;
    txKeepDrawer();
    return;
  }
  if (e.target.id === "pfProcSel") {
    var priceEl = document.getElementById("pfProcPrice");
    if (priceEl) __tunnel.setInnerHTML(priceEl, 'سعر الإجراء <span class="num">' + PROC[e.target.value].price.toLocaleString("en-US") + "</span> ج.م حسب قائمة أسعار العيادة.", "innerHTML");
    return;
  }
  var el = e.target.closest("[data-appt-filter]");
  if (el) {
    if (el.getAttribute("data-appt-filter") === "doc") S.apptDoc = el.value;else S.apptStatus = el.value;
    renderStage(false);
    return;
  }
  el = e.target.closest("[data-book-field]");
  if (el && S.booking) {
    var f = el.getAttribute("data-book-field");
    S.booking[f] = f === "docId" || f === "duration" ? +el.value : el.value;
    if (f === "proc") {
      S.booking.duration = PROC_DUR[el.value];
    }
    if (f === "proc" || f === "docId" || f === "date" || f === "duration") S.booking.time = "";
    S.bookError = "";
    renderStage(false);
    animateDrawer();
  }
});
document.addEventListener("input", function (e) {
  var el = e.target.closest("[data-book-text]");
  if (el && S.booking) {
    S.booking[el.getAttribute("data-book-text")] = el.value;
    if (el.getAttribute("data-book-text") === "patient") {
      S.bookListOpen = true;
      S.bookActive = -1;
      renderBookList();
    }
    updateBookSubmit();
    return;
  }
  el = e.target.closest("[data-appt-search]");
  if (el) {
    S.apptQuery = el.value;
    var pos = el.selectionStart;
    renderStage(false);
    var again = document.querySelector("[data-appt-search]");
    if (again) {
      again.focus();
      try {
        again.setSelectionRange(pos, pos);
      } catch (err) {}
    }
    return;
  }
  el = e.target.closest("[data-tx-search]");
  if (el) {
    S.txQuery = el.value;
    var tpos = el.selectionStart;
    renderStage(false);
    var tagain = document.querySelector("[data-tx-search]");
    if (tagain) {
      tagain.focus();
      try {
        tagain.setSelectionRange(tpos, tpos);
      } catch (err) {}
    }
    return;
  }
  el = e.target.closest("[data-tx-inv-search]");
  if (el) {
    S.txInvQuery = el.value;
    var ipos = el.selectionStart;
    renderStage(false);
    var iagain = document.querySelector("[data-tx-inv-search]");
    if (iagain) {
      iagain.focus();
      try {
        iagain.setSelectionRange(ipos, ipos);
      } catch (err) {}
    }
    return;
  }
  el = e.target.closest("[data-st-search]");
  if (el) {
    S.stQuery = el.value;
    var spos = el.selectionStart;
    renderStage(false);
    var sagain = document.querySelector("[data-st-search]");
    if (sagain) {
      sagain.focus();
      try {
        sagain.setSelectionRange(spos, spos);
      } catch (err) {}
    }
  }
});
document.addEventListener("submit", function (e) {
  if (e.target.id === "bookForm") {
    e.preventDefault();
    submitBooking();
  }
  if (e.target.id === "txTreatForm") {
    e.preventDefault();
    var d = S.txDrawer || {};
    var txName = document.getElementById("txName").value.trim();
    var txPrice = parseInt(document.getElementById("txPrice").value, 10);
    var txDur = parseInt(document.getElementById("txDur").value, 10);
    var txCat = document.getElementById("txCatSel").value;
    var txDesc = document.getElementById("txDesc").value.trim();
    if (!txName || !(txPrice > 0) || !(txDur > 0)) {
      toast("أدخل اسم العلاج وسعرًا ومدة صحيحين");
      return;
    }
    if (d.type === "edit" && txCatItem(d.key)) {
      var item = txCatItem(d.key);
      PROC[d.key].ar = txName;
      PROC[d.key].price = txPrice;
      PROC_DUR[d.key] = txDur;
      item.cat = txCat;
      item.desc = txDesc;
      item.active = !!d.active;
      if (d.toothReq) TOOTH_PROCS[d.key] = 1;else delete TOOTH_PROCS[d.key];
      S.txDrawer = null;
      renderStage(false);
      toast("حُفظ تعديل «" + txName + "» — السعر الجديد " + txPrice.toLocaleString("en-US") + " ج.م للخطوات والفواتير الجديدة");
    } else {
      var newKey = "custom" + Date.now().toString(36);
      PROC[newKey] = {
        ar: txName,
        en: txName,
        price: txPrice
      };
      PROC_DUR[newKey] = txDur;
      if (d.toothReq) TOOTH_PROCS[newKey] = 1;
      TX_CATALOG.push({
        key: newKey,
        cat: txCat,
        icon: "tooth",
        cls: "aq",
        desc: txDesc || "علاج مضاف لكتالوج العيادة.",
        active: !!d.active
      });
      S.txDrawer = null;
      S.txCat = "all";
      S.txQuery = "";
      renderStage(false);
      toast("أُضيف «" + txName + "» إلى كتالوج العلاجات بسعر " + txPrice.toLocaleString("en-US") + " ج.م");
    }
  }
  if (e.target.id === "txLinkForm") {
    e.preventDefault();
    var ld = S.txDrawer || {},
      lkey = ld.key;
    var toothRaw2 = document.getElementById("txToothIn");
    var tooth2 = toothRaw2 && toothRaw2.value ? parseInt(toothRaw2.value, 10) : null;
    if (TOOTH_PROCS[lkey] && !validFDI(tooth2)) {
      toast("هذا العلاج مرتبط بسن — أدخل رقم سن صحيح بترقيم FDI، مثال 36");
      if (toothRaw2) toothRaw2.focus();
      return;
    }
    var ldate = document.getElementById("txDateIn").value || "2026-12-29";
    S.pfPlanExtra.push({
      proc: lkey,
      tooth: tooth2,
      state: "approved",
      date: ldate,
      price: PROC[lkey].price,
      docId: +document.getElementById("txDocSel").value
    });
    PATIENT.total += PROC[lkey].price;
    txSyncOutstanding();
    S.txDrawer = null;
    renderStage(false);
    toast("أُضيفت خطوة «" + procName(lkey) + (tooth2 ? " — سن " + tooth2 : "") + "» إلى خطة علاج مريم سامي في " + fmtShortAr(ldate));
  }
  if (e.target.id === "txPayForm") {
    e.preventDefault();
    var pd = S.txDrawer || {},
      inv = txInvByNo(pd.no);
    if (!inv) return;
    var tt2 = txInvTotals(inv);
    var amount = parseInt(document.getElementById("txPayAmt").value, 10);
    if (!(amount > 0) || amount > tt2.due) {
      toast("مبلغ الدفعة يجب أن يكون بين 1 و" + tt2.due.toLocaleString("en-US") + " ج.م");
      document.getElementById("txPayAmt").focus();
      return;
    }
    inv.payments.push({
      date: DB.todayISO,
      dateAr: "اليوم 22 ديسمبر",
      method: pd.method || "cash",
      amount: amount
    });
    txSyncOutstanding();
    DB.extraCollected = (DB.extraCollected || 0) + amount;
    DB.extraCollectedByMethod = DB.extraCollectedByMethod || {};
    DB.extraCollectedByMethod[pd.method || "cash"] = (DB.extraCollectedByMethod[pd.method || "cash"] || 0) + amount;
    if (inv.patientId === (window.__CUR || "P-0148")) PATIENT.paid += amount;
    var remaining = txInvTotals(inv).due;
    S.txTab = "invoices";
    txOpenDrawer({
      type: "invoice",
      no: inv.no
    });
    toast("سُجلت دفعة " + amount.toLocaleString("en-US") + " ج.م " + txMethodAr(pd.method || "cash") + " على فاتورة " + inv.no + (remaining > 0 ? " — المتبقي " + remaining.toLocaleString("en-US") + " ج.م" : " — الفاتورة مدفوعة بالكامل"));
  }
  if (e.target.id === "txCreateForm") {
    e.preventDefault();
    var steps2 = txPlanSteps();
    var chosen = steps2.map(function (s, i) {
      return {
        s: s,
        i: i
      };
    }).filter(function (x) {
      return !x.s.invoiced && S.txCreateSel[x.i];
    });
    if (!chosen.length) {
      toast("اختر خطوة واحدة على الأقل من خطة العلاج");
      return;
    }
    var discount2 = parseInt(document.getElementById("txDiscountIn").value, 10) || 0;
    var sub2 = chosen.reduce(function (sum, x) {
      return sum + (x.s.price != null ? x.s.price : PROC[x.s.proc].price);
    }, 0);
    if (discount2 < 0 || discount2 >= sub2) {
      toast("الخصم يجب أن يكون أقل من إجمالي الخطوات المختارة");
      document.getElementById("txDiscountIn").focus();
      return;
    }
    var maxNo = TX_INVOICES.reduce(function (m, i) {
      return Math.max(m, parseInt(i.no.slice(-4), 10) || 0);
    }, 0);
    var newInv = {
      no: "INV-2026-" + ("0000" + (maxNo + 1)).slice(-4),
      patientId: (window.__CUR || "P-0148"),
      issued: DB.todayISO,
      due: document.getElementById("txDueIn").value || "2026-12-29",
      items: chosen.map(function (x) {
        return {
          proc: x.s.proc,
          tooth: x.s.tooth || null,
          qty: 1,
          price: x.s.price != null ? x.s.price : PROC[x.s.proc].price
        };
      }),
      discount: discount2,
      payments: [],
      planLinked: true
    };
    chosen.forEach(function (x) {
      x.s.invoiced = true;
    });
    TX_INVOICES.push(newInv);
    txSyncOutstanding();
    S.txCreateSel = {};
    S.txTab = "invoices";
    S.txInvFilter = "all";
    S.txInvQuery = "";
    txOpenDrawer({
      type: "invoice",
      no: newInv.no
    });
    toast("صدرت فاتورة " + newInv.no + " من خطة علاج مريم سامي بإجمالي " + (sub2 - discount2).toLocaleString("en-US") + " ج.م");
  }
  if (e.target.id === "stMoveForm") {
    e.preventDefault();
    var md = S.stDrawer || {},
      mi = invById(md.item);
    if (!mi) return;
    var mqty = parseInt(document.getElementById("stQty").value, 10);
    var mreason = document.getElementById("stReason").value.trim() || (md.mtype === "in" ? "استلام من المورد" : "استهلاك في " + stLinkAr(mi));
    if (!(mqty > 0)) {
      toast("أدخل كمية صحيحة أكبر من صفر");
      document.getElementById("stQty").focus();
      return;
    }
    if (md.mtype !== "in" && mqty > mi.qty) {
      toast("الصادر أكبر من الرصيد المتاح — المتاح " + mi.qty + " " + mi.unitAr);
      document.getElementById("stQty").focus();
      return;
    }
    mi.qty += md.mtype === "in" ? mqty : -mqty;
    invSync();
    ST_MOVES.unshift({
      item: mi.id,
      type: md.mtype === "in" ? "in" : "out",
      qty: mqty,
      date: DB.todayISO,
      reason: mreason
    });
    S.stDrawer = null;
    S.stTab = "stock";
    renderStage(false);
    toast((md.mtype === "in" ? "سُجل وارد " : "سُجل صادر ") + mqty.toLocaleString("en-US") + " " + mi.unitAr + " — " + mi.ar + "، الرصيد الآن " + mi.qty.toLocaleString("en-US") + (invState(mi) === "low" ? " — تحت الحد الأدنى، اطلب الآن" : ""));
  }
  if (e.target.id === "stItemForm") {
    e.preventDefault();
    var stName = document.getElementById("stName").value.trim();
    var stUnit = document.getElementById("stUnit").value.trim();
    var stQty0 = parseInt(document.getElementById("stQty0").value, 10);
    var stMin = parseInt(document.getElementById("stMin").value, 10);
    if (!stName || !stUnit || !(stQty0 >= 0) || !(stMin > 0)) {
      toast("أدخل اسم الصنف ووحدته وكمية وحدًا أدنى صحيحين");
      return;
    }
    var newItem = {
      id: "item" + Date.now().toString(36),
      ar: stName,
      en: stName,
      cat: document.getElementById("stCatSel").value,
      icon: "box",
      cls: "aq",
      qty: stQty0,
      min: stMin,
      unitAr: stUnit,
      unitEn: stUnit,
      expAr: document.getElementById("stExp").value.trim() || "—",
      proc: document.getElementById("stProcSel").value || null,
      use: "يُستهلك في " + (document.getElementById("stProcSel").value ? procName(document.getElementById("stProcSel").value) : "كل الجلسات")
    };
    INVENTORY.push(newItem);
    invSync();
    ST_MOVES.unshift({
      item: newItem.id,
      type: "in",
      qty: stQty0,
      date: DB.todayISO,
      reason: "رصيد افتتاحي عند إضافة الصنف"
    });
    S.stDrawer = null;
    S.stTab = "stock";
    S.stFilter = "all";
    S.stQuery = "";
    renderStage(false);
    toast("أُضيف «" + stName + "» إلى المخزن برصيد " + stQty0.toLocaleString("en-US") + " " + stUnit + " وحد أدنى " + stMin.toLocaleString("en-US"));
  }
  if (e.target.id === "pfProcForm") {
    e.preventDefault();
    var proc = document.getElementById("pfProcSel").value;
    var toothRaw = document.getElementById("pfToothIn").value;
    var tooth = toothRaw ? parseInt(toothRaw, 10) : null;
    if (TOOTH_PROCS[proc] && !validFDI(tooth)) {
      toast("هذا الإجراء مرتبط بسن — أدخل رقم سن صحيح بترقيم FDI، مثال 36");
      document.getElementById("pfToothIn").focus();
      return;
    }
    if (tooth && !validFDI(tooth)) {
      toast("رقم السن غير صحيح بترقيم FDI — مثال 36");
      document.getElementById("pfToothIn").focus();
      return;
    }
    var date = document.getElementById("pfDateIn").value || "2026-12-29";
    S.pfPlanExtra.push({
      proc: proc,
      tooth: tooth,
      state: "approved",
      date: date,
      price: PROC[proc].price,
      docId: +document.getElementById("pfDocSel").value
    });
    PATIENT.total += PROC[proc].price;
    txSyncOutstanding();
    S.pfDrawer = null;
    S.pfTab = "overview";
    renderStage(false);
    toast("أُضيفت خطوة «" + procName(proc) + (tooth ? " — سن " + tooth : "") + "» إلى خطة علاج مريم سامي في " + fmtShortAr(date));
  }
  if (e.target.id === "pfNoteForm") {
    e.preventDefault();
    var text = document.getElementById("pfNoteText").value.trim();
    if (!text) return;
    pfNotesList().unshift({
      when: "اليوم 22 ديسمبر",
      who: "د. أحمد الشريف",
      text: text
    });
    S.pfDrawer = null;
    S.pfTab = "notes";
    renderStage(false);
    toast("حُفظت الملاحظة في ملف مريم سامي");
  }
});
document.addEventListener("focusin", function (e) {
  if (e.target.id === "bkPatient" && S.booking) {
    S.bookListOpen = true;
    renderBookList();
  }
});
document.addEventListener("focusout", function (e) {
  if (e.target.id === "bkPatient") {
    setTimeout(function () {
      if (document.activeElement && document.activeElement.id === "bkPatient") return;
      S.bookListOpen = false;
      S.bookActive = -1;
      renderBookList();
    }, 140);
  }
});
document.addEventListener("mousedown", function (e) {
  var opt = e.target.closest ? e.target.closest("[data-book-option]") : null;
  if (opt) {
    e.preventDefault();
    chooseBookPatient(opt.getAttribute("data-book-option"));
  }
});
document.getElementById("paletteInput").addEventListener("input", function (e) {
  renderPalette(e.target.value);
});
document.addEventListener("keydown", function (e) {
  if (e.target.id === "bkPatient" && S.booking) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      S.bookListOpen = true;
      var n = bookPatientMatches(S.booking.patient).length;
      if (n) {
        S.bookActive = e.key === "ArrowDown" ? (S.bookActive + 1) % n : (S.bookActive - 1 + n) % n;
      }
      renderBookList();
      return;
    }
    if (e.key === "Enter" && S.bookListOpen && S.bookActive >= 0 && S.bookMatches[S.bookActive]) {
      e.preventDefault();
      chooseBookPatient(S.bookMatches[S.bookActive]);
      return;
    }
    if (e.key === "Escape" && S.bookListOpen) {
      e.preventDefault();
      e.stopPropagation();
      S.bookListOpen = false;
      S.bookActive = -1;
      renderBookList();
      return;
    }
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openPalette();
  }
  if (e.key === "Escape") {
    closePalette();
    if (S.stDrawer) {
      S.stDrawer = null;
      renderStage(false);
    } else if (S.txDrawer) {
      S.txDrawer = null;
      renderStage(false);
    } else if (S.pfDrawer) {
      S.pfDrawer = null;
      renderStage(false);
    } else if (S.drawerId || S.booking) closeDrawer();
  }
  if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("[data-tx-invoice]") && !e.target.closest("button")) {
    e.preventDefault();
    txOpenDrawer({
      type: "invoice",
      no: e.target.closest("[data-tx-invoice]").getAttribute("data-tx-invoice")
    });
    return;
  }
  if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("[data-appt]") && !e.target.closest("button")) {
    e.preventDefault();
    openDrawer(e.target.closest("[data-appt]").getAttribute("data-appt"));
  }
});
function syncHash() {
  try {
    history.replaceState(null, "", "#" + S.screen);
  } catch (err) {}
}
(function () {
  var m = /^#([a-z]+)$/.exec(location.hash || "");
  if (m && RENDER[m[1]]) S.screen = m[1];
  var inp = document.getElementById("paletteInput");
  if (inp) inp.placeholder = t("palettePh");
})();
renderAll(false);