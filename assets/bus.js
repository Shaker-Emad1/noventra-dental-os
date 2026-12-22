// bus.js — إعادة رسم الواجهة بعد أي تغيير في البيانات
let handler = null;
export function setRefresh(fn) { handler = fn; }
export function refresh() { if (handler) handler(); }
