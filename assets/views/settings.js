// views/settings.js — إعدادات العيادة، قائمة الأسعار، والبيانات
import * as S from '../store.js';
import * as U from '../ui.js';
import { refresh } from '../bus.js';

export function settingsView() {
  const c = S.clinic();

  const procRows = c.procedures.map(p => `
    <div class="row">
      <div class="row__main">
        <strong>${U.esc(p.name)}</strong>
        <span>سعر ثابت في قائمة الأسعار</span>
      </div>
      <div class="row__end">
        <input type="number" min="0" step="50" value="${p.price}" data-proc="${p.id}"
          style="width:100px;height:34px;border:1px solid var(--line);border-radius:8px;padding:0 8px;font-variant-numeric:tabular-nums">
        <span class="muted small">ج.م</span>
      </div>
    </div>`).join('');

  const html = `
    <div class="page-head">
      <div>
        <h1>الإعدادات</h1>
        <div class="sub">بيانات العيادة، قائمة الأسعار، وإدارة البيانات.</div>
      </div>
    </div>

    <div class="grid grid--2">
      <div class="card">
        <div class="card__head"><h2>بيانات العيادة</h2></div>
        <div class="card__body card__body--pad">
          <form id="clinic-form">
            <div class="field">
              <label for="cl-name">اسم العيادة</label>
              <input id="cl-name" name="name" type="text" value="${U.esc(c.name)}">
            </div>
            <div class="field-row">
              <div class="field">
                <label for="cl-doctor">الطبيب المسؤول</label>
                <input id="cl-doctor" name="doctor" type="text" value="${U.esc(c.doctor)}">
              </div>
              <div class="field">
                <label for="cl-phone">تليفون العيادة</label>
                <input id="cl-phone" name="phone" type="tel" inputdir="ltr" value="${U.esc(c.phone)}">
              </div>
            </div>
            <div class="field">
              <label for="cl-address">العنوان</label>
              <input id="cl-address" name="address" type="text" value="${U.esc(c.address)}">
            </div>
            <div class="field">
              <label for="cl-chairs">عدد الكراسي</label>
              <select id="cl-chairs" name="chairs">
                ${[1, 2, 3].map(n => `<option value="${n}" ${c.chairs === n ? 'selected' : ''}>${n}</option>`).join('')}
              </select>
            </div>
            <button class="btn btn--primary" type="submit">حفظ الإعدادات</button>
          </form>
        </div>
      </div>

      <div class="card">
        <div class="card__head"><h2>الأطباء</h2><span class="hint">${c.dentists.length}</span></div>
        <div class="card__body">
          ${c.dentists.map(d => `
            <div class="row">
              <span class="avatar">${U.esc(U.initials(d.name.replace('د. ', '')))}</span>
              <div class="row__main"><strong>${U.esc(d.name)}</strong><span>${U.esc(d.title)}</span></div>
            </div>`).join('')}
        </div>
        <div class="card__foot">
          <div class="muted small">إضافة أطباء أو تغيير الصلاحيات من الإصدار الكامل (يحتاج سيرفر وحسابات مستخدمين).</div>
        </div>
      </div>
    </div>

    <div class="card mt-2">
      <div class="card__head">
        <h2>قائمة الأسعار</h2>
        <span class="hint">السعر الافتراضي عند تسجيل علاج</span>
      </div>
      <div class="card__body">${procRows}</div>
    </div>

    <div class="card mt-2">
      <div class="card__head"><h2>البيانات</h2></div>
      <div class="card__body card__body--pad">
        <p class="small muted" style="line-height:1.8;margin-bottom:14px">
          النسخة دي تحفظ كل البيانات في متصفحك (localStorage) — مفيش سيرفر ولا قاعدة بيانات خارجية.
          يعني البيانات بتفضل موجودة بعد إعادة تحميل الصفحة، لكنها مش بتتزامن بين الأجهزة، ولو مسحت بيانات المتصفح هتتمسح.
          للاستخدام الحقيقي في عيادة محتاج سيرفر وقاعدة بيانات وحسابات دخول.
        </p>
        <div class="inline" style="gap:8px">
          <button class="btn btn--sm" data-action="export" type="button">${U.ICONS.download} تصدير نسخة (JSON)</button>
          <label class="btn btn--sm" style="cursor:pointer">
            استيراد نسخة
            <input type="file" id="import-file" accept="application/json" hidden>
          </label>
          <button class="btn btn--sm btn--danger" data-action="reset" type="button">استعادة البيانات التجريبية</button>
        </div>
        <div class="mt-2 muted small">
          عدد السجلات: ${U.fmtNum(S.patients().length)} مريض · ${U.fmtNum(S.appointments().length)} موعد ·
          ${U.fmtNum(S.treatments().length)} علاج · ${U.fmtNum(S.invoices().length)} فاتورة · ${U.fmtNum(S.recalls().length)} متابعة
        </div>
      </div>
    </div>

    <div class="card mt-2">
      <div class="card__head"><h2>عن النظام</h2></div>
      <div class="card__body card__body--pad">
        <p class="small muted" style="line-height:1.8">
          أسْنان — نظام إدارة عيادة أسنان عربي بالكامل، مبني ليعمل على الموبايل والتابلت والكمبيوتر.
          نسخة تجريبية للعرض: الأسماء والأرقام والمواعيد كلها وهمية، ومفيش أي بيانات مرضى حقيقية.
        </p>
      </div>
    </div>`;

  function mount(root) {
    const form = root.querySelector('#clinic-form');
    form.addEventListener('submit', e => {
      e.preventDefault();
      S.saveClinic({
        name: U.fieldValue(form, 'name') || c.name,
        doctor: U.fieldValue(form, 'doctor'),
        phone: U.fieldValue(form, 'phone'),
        address: U.fieldValue(form, 'address'),
        chairs: Number(U.fieldValue(form, 'chairs')),
      });
      U.toast('تم حفظ إعدادات العيادة', 'ok');
      refresh();
    });

    root.querySelectorAll('[data-proc]').forEach(inp => {
      inp.addEventListener('change', () => {
        const pr = S.procedure(inp.dataset.proc);
        if (!pr) return;
        pr.price = Number(inp.value || 0);
        S.save();
        U.toast('تم تحديث سعر ' + pr.name, 'ok');
      });
    });

    root.addEventListener('click', async e => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'export') {
        const blob = new Blob([JSON.stringify(S.DB.data, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'asnan-backup-' + S.today() + '.json';
        a.click();
        URL.revokeObjectURL(a.href);
        U.toast('تم تصدير نسخة من البيانات', 'ok');
      }
      if (btn.dataset.action === 'reset') {
        const ok = await U.confirmDialog({
          title: 'استعادة البيانات التجريبية',
          message: 'هيتم مسح أي بيانات أضفتها وإرجاع البيانات الوهمية الأصلية. متأكد؟',
          confirmLabel: 'استعادة',
          danger: true,
        });
        if (ok) { S.resetDemo(); U.toast('تمت استعادة البيانات التجريبية', 'ok'); refresh(); }
      }
    });

    const file = root.querySelector('#import-file');
    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const obj = JSON.parse(String(reader.result));
          if (!obj.patients || !obj.appointments) throw new Error('bad');
          S.replaceAll(obj);
          U.toast('تم استيراد البيانات', 'ok');
          refresh();
        } catch (err) {
          U.toast('الملف مش صالح', 'err');
        }
      };
      reader.readAsText(f);
    });
  }

  return { html, mount };
}
