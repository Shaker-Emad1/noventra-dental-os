// views/inventory.js — المخزون: أصناف، صلاحية، حد أدنى، حركات
import * as S from '../store.js';
import * as U from '../ui.js';

export function inventoryView() {
  const items = S.inventory().slice().sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  const low = S.lowStock();
  const expiring = S.expiringSoon(60);
  const out = items.filter(p => p.qty === 0);
  const value = S.inventoryValue();

  const row = p => {
    const isLow = p.qty <= p.minQty;
    const isOut = p.qty === 0;
    const expSoon = p.expiry && p.expiry <= S.addDays(S.today(), 60);
    const expPast = p.expiry && p.expiry < S.today();
    const pct = p.minQty > 0 ? Math.min(100, Math.round((p.qty / (p.minQty * 3)) * 100)) : (p.qty > 0 ? 100 : 0);
    return `
      <div class="inv-row" data-search="${U.esc(p.name)} ${U.esc(p.sku)} ${U.esc(p.category)} ${U.esc(p.supplier)}" data-flag="${isOut ? 'out' : isLow ? 'low' : expSoon ? 'exp' : 'ok'}">
        <div class="inv-row__main">
          <strong>${U.esc(p.name)}</strong>
          <span>${U.esc(p.sku)} · ${U.esc(p.category)} · ${U.esc(p.supplier || 'بدون مورد')}</span>
          <div class="bar ${isOut ? 'is-out' : isLow ? 'is-low' : ''}"><i style="width:${isOut ? 0 : Math.max(6, pct)}%"></i></div>
        </div>
        <div class="inv-row__qty">
          <b style="color:${isOut ? 'var(--danger)' : isLow ? 'var(--warn)' : 'var(--navy)'}">${U.fmtNum(p.qty)}</b>
          <small>${U.esc(p.unit)}</small>
        </div>
        <div class="inv-row__qty" style="min-width:64px">
          <b style="font-size:12px;color:var(--muted)">${U.fmtNum(p.minQty)}</b>
          <small>الحد الأدنى</small>
        </div>
        <div class="inv-row__qty" style="min-width:88px">
          ${p.expiry ? `<span class="pill ${expPast ? 'pill--danger' : expSoon ? 'pill--warn' : 'pill--muted'}">${U.fmtDateShort(p.expiry)} ${U.parseISO(p.expiry).getFullYear()}</span>` : `<span class="muted small">—</span>`}
        </div>
        <div class="row__end">
          <button class="btn btn--xs" data-move="in" data-id="${p.id}" type="button">وارد</button>
          <button class="btn btn--xs" data-move="out" data-id="${p.id}" type="button">صادر</button>
        </div>
      </div>`;
  };

  const moves = S.inventoryMoves().slice(0, 6);

  const html = `
    <div class="page-head">
      <div>
        <div class="eyebrow">العمليات</div>
        <h1>المخزون</h1>
        <div class="sub">${U.fmtNum(items.length)} صنف · قيمة المخزون ${U.fmtMoney(value)}</div>
      </div>
      <div class="head-actions">
        <button class="btn btn--primary" data-action="new-product" type="button">${U.ICONS.plus} صنف جديد</button>
      </div>
    </div>

    <div class="grid grid--kpi">
      <div class="card kpi kpi--navy">
        <div class="kpi__label">${U.ICONS.box} قيمة المخزون</div>
        <div class="kpi__value">${U.fmtMoney(value)}</div>
        <div class="kpi__meta">بسعر الشراء</div>
      </div>
      <div class="card kpi">
        <div class="kpi__label">${U.ICONS.alert} تحت الحد الأدنى</div>
        <div class="kpi__value">${U.fmtNum(low.length)}<small>صنف</small></div>
        <div class="kpi__meta">${low.length ? 'يحتاج طلب شراء' : 'كل الأصناف كافية'}</div>
      </div>
      <div class="card kpi">
        <div class="kpi__label">${U.ICONS.clock} تنتهي خلال 60 يوم</div>
        <div class="kpi__value">${U.fmtNum(expiring.length)}<small>صنف</small></div>
        <div class="kpi__meta">${expiring[0] ? 'أقرب صلاحية ' + U.fmtDateShort(expiring[0].expiry) : 'لا يوجد'}</div>
      </div>
      <div class="card kpi">
        <div class="kpi__label">${U.ICONS.box} أصناف نافدة</div>
        <div class="kpi__value">${U.fmtNum(out.length)}<small>صنف</small></div>
        <div class="kpi__meta">${out[0] ? U.esc(out[0].name) : 'لا يوجد'}</div>
      </div>
    </div>

    <div class="toolbar mt-2">
      <div class="search">${U.ICONS.search}<input id="inv-search" type="search" placeholder="ابحث بالاسم أو الكود أو المورد…"></div>
      <div class="chip-row" id="inv-filter">
        <button class="chip is-active" data-f="all" type="button">الكل</button>
        <button class="chip" data-f="low" type="button">تحت الحد <small>${low.length}</small></button>
        <button class="chip" data-f="exp" type="button">قاربت على الانتهاء <small>${expiring.length}</small></button>
        <button class="chip" data-f="out" type="button">نافد <small>${out.length}</small></button>
      </div>
    </div>

    <div class="card">
      <div class="card__head"><h2>الأصناف</h2><span class="hint">الكمية / الحد الأدنى / الصلاحية</span></div>
      <div class="card__body" id="inv-list">
        ${items.map(row).join('') || `<div class="empty"><strong>مفيش أصناف</strong>أضف أول صنف للمخزون.</div>`}
      </div>
    </div>

    ${moves.length ? `<div class="card mt-2">
      <div class="card__head"><h2>آخر الحركات</h2></div>
      <div class="card__body">
        ${moves.map(m => {
          const p = S.product(m.productId);
          return `<div class="row">
            <div class="row__time">${U.fmtDateShort(m.date)}</div>
            <div class="row__main"><strong>${U.esc(p ? p.name : '—')}</strong><span>${m.type === 'in' ? 'وارد' : m.type === 'out' ? 'صادر' : 'جرد'} ${U.fmtNum(m.qty)} · الرصيد ${U.fmtNum(m.balance)}${m.note ? ' · ' + U.esc(m.note) : ''}</span></div>
          </div>`;
        }).join('')}
      </div>
    </div>` : ''}`;

  function mount(root) {
    root.addEventListener('click', e => {
      if (e.target.closest('[data-action="new-product"]')) { openProductModal(); return; }
      const mv = e.target.closest('[data-move]');
      if (mv) { openMoveModal(mv.dataset.id, mv.dataset.move); return; }
    });

    const input = root.querySelector('#inv-search');
    const list = root.querySelector('#inv-list');
    let filter = 'all';
    const apply = () => {
      const q = input.value.trim().toLowerCase();
      list.querySelectorAll('[data-search]').forEach(el => {
        const okF = filter === 'all'
          || (filter === 'low' && (el.dataset.flag === 'low' || el.dataset.flag === 'out'))
          || (filter === 'exp' && el.dataset.flag === 'exp')
          || (filter === 'out' && el.dataset.flag === 'out');
        const okQ = !q || el.dataset.search.toLowerCase().includes(q);
        el.style.display = okF && okQ ? '' : 'none';
      });
    };
    input.addEventListener('input', apply);
    root.querySelector('#inv-filter').addEventListener('click', e => {
      const chip = e.target.closest('[data-f]');
      if (!chip) return;
      filter = chip.dataset.f;
      root.querySelectorAll('#inv-filter .chip').forEach(c => c.classList.toggle('is-active', c === chip));
      apply();
    });
  }

  return { html, mount };
}

/* ---------- نوافذ ---------- */

function openProductModal() {
  const body = `
    <form id="prd-form" novalidate>
      <div class="field">
        <label for="pd-name">اسم الصنف</label>
        <input id="pd-name" name="name" type="text" placeholder="مثال: قفازات لاتكس مقاس M">
      </div>
      <div class="field-row">
        <div class="field"><label for="pd-sku">الكود (SKU)</label><input id="pd-sku" name="sku" type="text" placeholder="GLV-M-100"></div>
        <div class="field"><label for="pd-cat">التصنيف</label>
          <select id="pd-cat" name="category">
            <option>مستهلكات</option><option>أدوية</option><option>حشوات</option><option>علاج جذور</option>
            <option>تعقيم</option><option>تركيبات</option><option>تقويم</option><option>تجميل</option>
          </select>
        </div>
      </div>
      <div class="field-row field-row--3">
        <div class="field"><label for="pd-qty">الكمية</label><input id="pd-qty" name="qty" type="number" min="0" value="0"></div>
        <div class="field"><label for="pd-min">الحد الأدنى</label><input id="pd-min" name="minQty" type="number" min="0" value="5"></div>
        <div class="field"><label for="pd-unit">الوحدة</label><input id="pd-unit" name="unit" type="text" value="علبة"></div>
      </div>
      <div class="field-row">
        <div class="field"><label for="pd-buy">سعر الشراء</label><input id="pd-buy" name="purchasePrice" type="number" min="0" step="10" value="0"></div>
        <div class="field"><label for="pd-exp">تاريخ الصلاحية</label><input id="pd-exp" name="expiry" type="date"></div>
      </div>
      <div class="field"><label for="pd-sup">المورد</label><input id="pd-sup" name="supplier" type="text" placeholder="اسم المورد"></div>
    </form>`;
  const foot = `<button class="btn btn--primary" type="submit" form="prd-form">إضافة الصنف</button>
    <button class="btn btn--ghost" type="button" data-close>إلغاء</button>`;
  const { el, close } = U.modal({ title: 'صنف جديد', body, foot });
  el.querySelector('#prd-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (!U.fieldValue(f, 'name')) { U.toast('اسم الصنف مطلوب', 'err'); return; }
    S.addProduct({
      name: U.fieldValue(f, 'name'), sku: U.fieldValue(f, 'sku'), category: U.fieldValue(f, 'category'),
      unit: U.fieldValue(f, 'unit'), qty: U.fieldValue(f, 'qty'), minQty: U.fieldValue(f, 'minQty'),
      purchasePrice: U.fieldValue(f, 'purchasePrice'), supplier: U.fieldValue(f, 'supplier'),
      expiry: U.fieldValue(f, 'expiry') || null,
    });
    close();
    U.toast('تمت إضافة الصنف', 'ok');
    window.__asnanRefresh && window.__asnanRefresh();
  });
}

function openMoveModal(productId, type) {
  const p = S.product(productId);
  if (!p) return;
  const body = `
    <form id="mv-form" novalidate>
      <div class="spread" style="margin-bottom:12px">
        <div><div style="font-weight:600">${U.esc(p.name)}</div><div class="muted small">${U.esc(p.sku)} · الرصيد الحالي ${U.fmtNum(p.qty)} ${U.esc(p.unit)}</div></div>
        <span class="pill ${type === 'in' ? 'pill--ok' : 'pill--warn'}">${type === 'in' ? 'وارد' : 'صادر'}</span>
      </div>
      <div class="field"><label for="mv-qty">الكمية</label><input id="mv-qty" name="qty" type="number" min="1" value="1"></div>
      <div class="field"><label for="mv-note">ملاحظة</label><input id="mv-note" name="note" type="text" placeholder="توريد، استخدام في جلسة، جرد…"></div>
    </form>`;
  const foot = `<button class="btn btn--primary" type="submit" form="mv-form">تسجيل الحركة</button>
    <button class="btn btn--ghost" type="button" data-close>إلغاء</button>`;
  const { el, close } = U.modal({ title: type === 'in' ? 'إضافة للمخزون' : 'صرف من المخزون', body, foot });
  el.querySelector('#mv-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const qty = Number(U.fieldValue(f, 'qty'));
    if (!qty || qty <= 0) { U.toast('اكتب كمية صحيحة', 'err'); return; }
    S.stockMove(productId, { type, qty, note: U.fieldValue(f, 'note') });
    close();
    U.toast(type === 'in' ? 'تم تسجيل الوارد' : 'تم تسجيل الصادر', 'ok');
    window.__asnanRefresh && window.__asnanRefresh();
  });
}
