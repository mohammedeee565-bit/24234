const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const body = document.body;

function loadTheme() {
  const savedTheme = localStorage.getItem('theme') || 'night';
  if (savedTheme === 'day') {
    body.classList.add('day-mode');
    updateIcon('day');
  } else {
    body.classList.remove('day-mode');
    updateIcon('night');
  }
}

function updateIcon(mode) {
  if (mode === 'day') {
    themeIcon.innerHTML = `<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12,4v2M12,18v2M4,12h2M18,12h2M6.34,6.34l1.41,1.41M16.25,16.25l1.41,1.41M6.34,17.66l1.41-1.41M16.25,7.75l1.41-1.41" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  } else {
    themeIcon.innerHTML = `<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/>`;
  }
}

themeToggle.addEventListener('click', () => {
  body.classList.toggle('day-mode');
  const isDay = body.classList.contains('day-mode');
  localStorage.setItem('theme', isDay ? 'day' : 'night');
  updateIcon(isDay ? 'day' : 'night');
});

// =============== Tabs ===============
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'invoices') loadInvoiceProducts();
    if (btn.dataset.tab === 'deleted') renderDeletedProducts();
  });
});

// =============== Product Management ===============
let products = [];
let deletedProducts = [];
let invoices = [];
let editingIndex = -1;

const titleInput = document.getElementById('title');
const priceInput = document.getElementById('price');
const taxesInput = document.getElementById('taxes');
const adsInput = document.getElementById('ads');
const discountInput = document.getElementById('discount');
const countInput = document.getElementById('count');
const categoryInput = document.getElementById('category');
const totalValue = document.getElementById('totalValue');
const productList = document.getElementById('productList');
const createBtn = document.getElementById('createBtn');

function calculateTotal() {
  const price = parseFloat(priceInput.value) || 0;
  const taxesPercent = parseFloat(taxesInput.value) || 0;
  const ads = parseFloat(adsInput.value) || 0;
  const discountPercent = parseFloat(discountInput.value) || 0;
  const quantity = parseInt(countInput.value) || 1;

  const unitTotal = price + (price * taxesPercent / 100) + ads - (price * discountPercent / 100);
  const total = unitTotal * quantity;

  totalValue.textContent = total.toFixed(2);
  return { unitTotal, total, quantity };
}

[priceInput, taxesInput, adsInput, discountInput, countInput].forEach(input => {
  input.addEventListener('input', calculateTotal);
});

function createProduct() {
  const title = titleInput.value.trim();
  const price = parseFloat(priceInput.value);
  const taxes = parseFloat(taxesInput.value) || 0;
  const ads = parseFloat(adsInput.value) || 0;
  const discount = parseFloat(discountInput.value) || 0;
  const quantity = parseInt(countInput.value) || 1;
  const category = categoryInput.value;

  if (!title || isNaN(price) || !category || quantity < 1) {
    alert("الرجاء ملء جميع الحقول المطلوبة!");
    return;
  }

  const calc = calculateTotal();
  products.push({ title, price, taxes, ads, discount, unitTotal: calc.unitTotal, total: calc.total, quantity, category });

  saveData();
  renderProducts();
  clearForm();
}

function renderProducts(productsToShow = products) {
  productList.innerHTML = '';
  productsToShow.forEach((product, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${product.title}</td>
      <td>${product.quantity}</td>
      <td>${product.price.toFixed(2)}</td>
      <td>${product.taxes.toFixed(2)}%</td>
      <td>${product.ads.toFixed(2)}</td>
      <td>${product.discount.toFixed(2)}%</td>
      <td>${product.total.toFixed(2)}</td>
      <td>${product.category}</td>
      <td style="display:flex; gap:6px; justify-content: center; flex-wrap: wrap;">
        <button class="action-btn update-btn" onclick="updateProduct(${index})">تحديث</button>
        <button class="action-btn delete-btn" onclick="deleteProduct(${index})">حذف</button>
      </td>
    `;
    productList.appendChild(row);
  });
}

function clearForm() {
  titleInput.value = '';
  priceInput.value = '';
  taxesInput.value = '';
  adsInput.value = '';
  discountInput.value = '';
  countInput.value = '1';
  categoryInput.value = '';
  totalValue.textContent = '0.00';
  editingIndex = -1;
  createBtn.textContent = 'إنشاء منتج';
}

function deleteProduct(index) {
  if (index < 0 || index >= products.length) return;
  const productToDelete = { ...products[index] };
  deletedProducts.push(productToDelete);
  products.splice(index, 1);
  saveData();
  renderProducts();
}

window.updateProduct = function(index) {
  const p = products[index];
  titleInput.value = p.title;
  priceInput.value = p.price;
  taxesInput.value = p.taxes;
  adsInput.value = p.ads;
  discountInput.value = p.discount;
  countInput.value = p.quantity;
  categoryInput.value = p.category;
  calculateTotal();
  editingIndex = index;
  createBtn.textContent = 'تحديث المنتج';
};

// =============== Search ===============
function searchByTitle() {
  const term = document.getElementById('searchTitle').value.trim().toLowerCase();
  if (!term) return renderProducts();
  const filtered = products.filter(p => p.title.trim().toLowerCase() === term);
  renderProducts(filtered);
}

function searchByCategory() {
  const term = document.getElementById('searchCategory').value.trim().toLowerCase();
  if (!term) return renderProducts();
  const filtered = products.filter(p => p.category.toLowerCase().includes(term));
  renderProducts(filtered);
}

function getTotalByTitle() {
  const term = document.getElementById('searchTitle').value.trim();
  if (!term) return alert("أدخل اسم منتج أولًا!");
  const termLower = term.toLowerCase();
  const filtered = products.filter(p => p.title.trim().toLowerCase() === termLower);
  if (filtered.length === 0) return alert(`لا توجد منتجات باسم "${term}"`);
  const total = filtered.reduce((sum, p) => sum + p.total, 0);
  alert(`القيمة الإجمالية لـ"${term}": ${total.toFixed(2)}`);
}

function getTotalByCategory() {
  const term = document.getElementById('searchCategory').value.trim().toLowerCase();
  if (!term) return alert("أدخل فئة أولًا!");
  const filtered = products.filter(p => p.category.toLowerCase().includes(term));
  if (filtered.length === 0) return alert(`لا توجد منتجات في الفئة "${term}"`);
  const total = filtered.reduce((sum, p) => sum + p.total, 0);
  alert(`القيمة الإجمالية للفئة "${term}": ${total.toFixed(2)}`);
}

// =============== Invoices ===============
let currentInvoiceItems = [];

function loadInvoiceProducts() {
  const select = document.getElementById('invoiceProduct');
  select.innerHTML = '<option value="">اختر منتجًا</option>';
  products.forEach((p, idx) => {
    if (p.quantity > 0) {
      const opt = document.createElement('option');
      opt.value = idx;
      opt.textContent = `${p.title} (${p.quantity} متوفر)`;
      select.appendChild(opt);
    }
  });
}

function addToInvoice() {
  const idx = document.getElementById('invoiceProduct').value;
  const qty = parseInt(document.getElementById('invoiceQuantity').value);
  if (idx === '' || isNaN(qty) || qty <= 0) return alert("اختر منتجًا وأدخل كمية صحيحة!");
  const product = products[idx];
  if (qty > product.quantity) return alert("الكمية المطلوبة غير متوفرة!");

  currentInvoiceItems.push({ ...product, soldQty: qty, lineTotal: product.unitTotal * qty });
  renderInvoiceItems();
  document.getElementById('invoiceQuantity').value = '1';
}

function renderInvoiceItems() {
  const body = document.getElementById('invoiceItemsBody');
  body.innerHTML = '';
  let total = 0;
  currentInvoiceItems.forEach((item, i) => {
    const lineTotal = item.unitTotal * item.soldQty;
    total += lineTotal;
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.title}</td>
      <td>${item.soldQty}</td>
      <td>${item.unitTotal.toFixed(2)}</td>
      <td>${lineTotal.toFixed(2)}</td>
      <td><button class="action-btn delete-btn" onclick="removeInvoiceItem(${i})">حذف</button></td>
    `;
    body.appendChild(row);
  });
  document.getElementById('invoiceTotal').textContent = total.toFixed(2);
}

window.removeInvoiceItem = function(index) {
  currentInvoiceItems.splice(index, 1);
  renderInvoiceItems();
};

function saveInvoice() {
  const clientName = document.getElementById('clientName').value.trim();
  const clientPhone = document.getElementById('clientPhone').value.trim();
  if (!clientName) return alert("الرجاء إدخال اسم العميل!");
  if (currentInvoiceItems.length === 0) return alert("لا توجد منتجات في الفاتورة!");

  currentInvoiceItems.forEach(item => {
    const original = products.find(p => p.title === item.title && p.unitTotal === item.unitTotal);
    if (original) original.quantity -= item.soldQty;
  });

  const totalQuantity = currentInvoiceItems.reduce((sum, item) => sum + item.soldQty, 0);
  const invoice = {
    id: Date.now(),
    date: new Date().toLocaleDateString('ar-EG'),
    clientName,
    clientPhone,
    items: [...currentInvoiceItems],
    total: parseFloat(document.getElementById('invoiceTotal').textContent),
    totalQuantity
  };

  invoices.push(invoice);
  currentInvoiceItems = [];
  saveData();
  renderInvoiceItems();
  renderInvoices();
  document.getElementById('clientName').value = '';
  document.getElementById('clientPhone').value = '';
  alert("تم حفظ الفاتورة بنجاح!");
}

function renderInvoices() {
  const list = document.getElementById('invoicesList');
  list.innerHTML = '';
  invoices.forEach((inv, i) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${i + 1}</td>
      <td>${inv.date}</td>
      <td>${inv.clientName}</td>
      <td>${inv.clientPhone || 'غير متوفر'}</td>
      <td>${inv.totalQuantity}</td>
      <td>${inv.total.toFixed(2)}</td>
      <td style="display:flex; gap:6px; justify-content: center; flex-wrap: wrap;">
        <button class="action-btn" onclick="printInvoice(${i})">طباعة</button>
        <button class="action-btn delete-btn" onclick="deleteInvoice(${i})">حذف</button>
      </td>
    `;
    list.appendChild(row);
  });
}

window.deleteInvoice = function(index) {
  if (confirm("⚠️ هل أنت متأكد من حذف هذه الفاتورة؟")) {
    invoices.splice(index, 1);
    saveData();
    renderInvoices();
  }
};

function printInvoice(index) {
  const inv = invoices[index];
  const printWin = window.open('', '_blank');
  printWin.document.write(`
    <html dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>فاتورة</title>
      <style>
        body { font-family: Arial; direction: rtl; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #000; padding: 8px; }
      </style>
    </head>
    <body>
      <h2 style="text-align:center;">فاتورة بيع</h2>
      <p><strong>العميل:</strong> ${inv.clientName}</p>
      <p><strong>الهاتف:</strong> ${inv.clientPhone || 'غير متوفر'}</p>
      <p><strong>التاريخ:</strong> ${inv.date}</p>
      <table>
        <thead>
          <tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>
        </thead>
        <tbody>
          ${inv.items.map(item => `
            <tr>
              <td>${item.title}</td>
              <td>${item.soldQty}</td>
              <td>${item.unitTotal.toFixed(2)}</td>
              <td>${(item.unitTotal * item.soldQty).toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
        <tfoot>
          <tr><th colspan="3">الإجمالي النهائي:</th><th>${inv.total.toFixed(2)}</th></tr>
        </tfoot>
      </table>
    </body>
    </html>
  `);
  printWin.document.close();
  printWin.onload = () => {
    printWin.print();
    printWin.close();
  };
}

// =============== Deleted Section ===============
function renderDeletedProducts() {
  const list = document.getElementById('deletedList');
  const table = document.getElementById('deletedTable');
  if (deletedProducts.length === 0) {
    table.style.display = 'none';
    return;
  }
  table.style.display = 'table';
  list.innerHTML = '';
  deletedProducts.forEach((p, i) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${i + 1}</td>
      <td>${p.title}</td>
      <td>${p.quantity}</td>
      <td>${p.price.toFixed(2)}</td>
      <td>${p.taxes.toFixed(2)}%</td>
      <td>${p.ads.toFixed(2)}</td>
      <td>${p.discount.toFixed(2)}%</td>
      <td>${p.total.toFixed(2)}</td>
      <td>${p.category}</td>
      <td style="display:flex; gap:6px; justify-content: center; flex-wrap: wrap;">
        <button class="action-btn" onclick="restoreProduct(${i})">استرجاع</button>
        <button class="action-btn delete-btn" onclick="permanentDelete(${i})">حذف نهائي</button>
      </td>
    `;
    list.appendChild(row);
  });
}

window.restoreProduct = function(index) {
  if (index < 0 || index >= deletedProducts.length) return;
  const productToRestore = { ...deletedProducts[index] };
  products.push(productToRestore);
  deletedProducts.splice(index, 1);
  saveData();
  renderProducts();
  renderDeletedProducts();
};

window.permanentDelete = function(index) {
  if (confirm("⚠️ حذف نهائي! سيتم حذف أي فاتورة مرتبطة بهذا المنتج. هل أنت متأكد؟")) {
    const productToDelete = deletedProducts[index];
    invoices = invoices.filter(invoice => {
      return !invoice.items.some(item =>
        item.title === productToDelete.title &&
        item.unitTotal === productToDelete.unitTotal
      );
    });
    deletedProducts.splice(index, 1);
    saveData();
    renderDeletedProducts();
    renderInvoices();
  }
};

// =============== Print ===============
function printProducts() {
  const printWin = window.open('', '_blank');
  printWin.document.write(`
    <html dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>قائمة المنتجات</title>
      <style>
        body { font-family: Arial; direction: rtl; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #000; padding: 8px; }
      </style>
    </head>
    <body>
      <h2>قائمة المنتجات</h2>
      <table>
        <thead>
          <tr>
            <th>#</th><th>الاسم</th><th>الكمية</th><th>السعر</th><th>الضرائب(%)</th><th>إعلانات</th><th>الخصم(%)</th><th>المجموع</th><th>الفئة</th>
          </tr>
        </thead>
        <tbody>
          ${products.map((p,i) => `
            <tr>
              <td>${i+1}</td>
              <td>${p.title}</td>
              <td>${p.quantity}</td>
              <td>${p.price.toFixed(2)}</td>
              <td>${p.taxes.toFixed(2)}%</td>
              <td>${p.ads.toFixed(2)}</td>
              <td>${p.discount.toFixed(2)}%</td>
              <td>${p.total.toFixed(2)}</td>
              <td>${p.category}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </body>
    </html>
  `);
  printWin.document.close();
  printWin.onload = () => {
    printWin.print();
    printWin.close();
  };
}

// =============== Data Management ===============
function saveData() {
  localStorage.setItem('erp_products', JSON.stringify(products));
  localStorage.setItem('erp_deleted', JSON.stringify(deletedProducts));
  localStorage.setItem('erp_invoices', JSON.stringify(invoices));
}

function loadData() {
  const p = localStorage.getItem('erp_products');
  const d = localStorage.getItem('erp_deleted');
  const i = localStorage.getItem('erp_invoices');
  if (p) products = JSON.parse(p);
  if (d) deletedProducts = JSON.parse(d);
  if (i) invoices = JSON.parse(i);
}

// =============== Event Listeners ===============
createBtn.addEventListener('click', () => {
  if (editingIndex >= 0) {
    const title = titleInput.value.trim();
    const price = parseFloat(priceInput.value);
    const taxes = parseFloat(taxesInput.value) || 0;
    const ads = parseFloat(adsInput.value) || 0;
    const discount = parseFloat(discountInput.value) || 0;
    const quantity = parseInt(countInput.value) || 1;
    const category = categoryInput.value;

    if (!title || isNaN(price) || !category || quantity < 1) {
      alert("الرجاء ملء جميع الحقول المطلوبة!");
      return;
    }

    const calc = calculateTotal();
    products[editingIndex] = { title, price, taxes, ads, discount, unitTotal: calc.unitTotal, total: calc.total, quantity, category };
    saveData();
    renderProducts();
    clearForm();
  } else {
    createProduct();
  }
});

document.getElementById('searchByTitleBtn').addEventListener('click', searchByTitle);
document.getElementById('searchByCategoryBtn').addEventListener('click', searchByCategory);
document.getElementById('totalByTitleBtn').addEventListener('click', getTotalByTitle);
document.getElementById('totalByCategoryBtn').addEventListener('click', getTotalByCategory);
document.getElementById('printProductsBtn').addEventListener('click', printProducts);
document.getElementById('addToInvoice').addEventListener('click', addToInvoice);
document.getElementById('saveInvoiceBtn').addEventListener('click', saveInvoice);
document.getElementById('showDeletedBtn').addEventListener('click', renderDeletedProducts);

// =============== Initialize ===============
loadTheme();
loadData();
renderProducts();
renderInvoices();