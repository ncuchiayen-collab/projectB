const DAY_MS = 86400000;
const STORAGE_KEY = "yaoxia-medicines-v1";
const DISMISS_KEY = "yaoxia-restock-dismissed-v1";

function localDateString(date = new Date()) {
  return String(date.getFullYear()) + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0");
}
function daysFromNow(amount) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + amount);
  return localDateString(date);
}
function makeBatch(id, dateOffset, ordered, remaining, lot) {
  return { id, date: daysFromNow(dateOffset), qty: ordered, remaining, lot };
}

const defaults = [
  {id:"m1",name:"黃耆",manufacturer:"順天堂",dose:"細粉 · 200 g／罐",qty:6,unit:"罐",min:8,expiry:daysFromNow(240),location:"藥櫃 A-01",lot:"HQ260812",emoji:"🌿",tint:"#edf8ef",batches:[makeBatch("m1-b1",-80,6,2,"HQ260701"),makeBatch("m1-b2",-25,8,4,"HQ260812")]},
  {id:"m2",name:"當歸",manufacturer:"港香蘭",dose:"細粉 · 150 g／罐",qty:4,unit:"罐",min:6,expiry:daysFromNow(22),location:"藥櫃 A-02",lot:"DG260314",emoji:"🌱",tint:"#fff0e8",batches:[makeBatch("m2-b1",-70,6,1,"DG260201"),makeBatch("m2-b2",-20,5,3,"DG260314")]},
  {id:"m3",name:"白朮",manufacturer:"科達",dose:"炒製細粉 · 150 g／罐",qty:12,unit:"罐",min:6,expiry:daysFromNow(180),location:"藥櫃 B-01",lot:"BZ260520",emoji:"🍃",tint:"#f4f0ff",batches:[makeBatch("m3-b1",-120,8,0,"BZ260101"),makeBatch("m3-b2",-60,10,7,"BZ260315"),makeBatch("m3-b3",-15,5,5,"BZ260520")]},
  {id:"m4",name:"茯苓",manufacturer:"天明",dose:"細粉 · 200 g／罐",qty:7,unit:"罐",min:5,expiry:daysFromNow(95),location:"藥櫃 B-03",lot:"FL260207",emoji:"🪵",tint:"#eaf6ff",batches:[makeBatch("m4-b1",-55,8,3,"FL260118"),makeBatch("m4-b2",-12,4,4,"FL260207")]},
  {id:"m5",name:"甘草",manufacturer:"順天堂",dose:"炙甘草粉 · 120 g／罐",qty:3,unit:"罐",min:5,expiry:daysFromNow(13),location:"藥櫃 C-01",lot:"GC260104",emoji:"🌿",tint:"#edf8f2",batches:[makeBatch("m5-b1",-48,5,1,"GC260105"),makeBatch("m5-b2",-9,4,2,"GC260311")]},
  {id:"m6",name:"枸杞子",manufacturer:"港香蘭",dose:"細粉 · 250 g／罐",qty:18,unit:"罐",min:6,expiry:daysFromNow(300),location:"藥櫃 C-02",lot:"GQ260115",emoji:"🍒",tint:"#fff7e6",batches:[makeBatch("m6-b1",-90,10,8,"GQ260116"),makeBatch("m6-b2",-20,10,10,"GQ260401")]},
  {id:"m7",name:"菊花",manufacturer:"科達",dose:"杭菊粉 · 100 g／罐",qty:8,unit:"罐",min:5,expiry:daysFromNow(45),location:"藥櫃 A-03",lot:"JH260302",emoji:"🌼",tint:"#eff7ff",batches:[makeBatch("m7-b1",-80,6,3,"JH260129"),makeBatch("m7-b2",-20,5,5,"JH260401")]},
  {id:"m8",name:"陳皮",manufacturer:"天明",dose:"細粉 · 150 g／罐",qty:9,unit:"罐",min:5,expiry:daysFromNow(11),location:"藥櫃 C-03",lot:"CP260910",emoji:"🍂",tint:"#fff1e7",batches:[makeBatch("m8-b1",-60,8,4,"CP260205"),makeBatch("m8-b2",-18,5,5,"CP260910")]}
];

const legacyDemoNames = ["普拿疼膜衣錠","斯斯感冒膠囊","胃散（健胃）","血壓藥（處方）","優碘消毒液","維他命 C 發泡錠","止咳化痰糖漿","人工淚液"];
let medicines;
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  medicines = saved ? JSON.parse(saved) : defaults;
} catch {
  medicines = defaults;
}
if (!Array.isArray(medicines)) medicines = defaults;
if (medicines.some(item => legacyDemoNames.includes(item.name))) {
  medicines = defaults.concat(medicines.filter(item => !legacyDemoNames.includes(item.name)));
}
const manufacturerOptions = ["順天堂", "港香蘭", "科達", "天明"];
const manufacturerProductNames = {
  "半夏": { "順天堂": "薑半夏", "港香蘭": "半夏", "科達": "半夏", "天明": "半夏" }
};
const phoneticOrder = ["ㄅ","ㄆ","ㄇ","ㄈ","ㄉ","ㄊ","ㄋ","ㄌ","ㄍ","ㄎ","ㄏ","ㄐ","ㄑ","ㄒ","ㄓ","ㄔ","ㄕ","ㄖ","ㄗ","ㄘ","ㄙ"];
const herbCatalog = {
  "ㄅ":["半夏","白朮","白芍","薄荷"],
  "ㄆ":["蒲公英","枇杷葉","佩蘭"],
  "ㄇ":["麥門冬","麻黃","木香"],
  "ㄈ":["茯苓","防風","佛手"],
  "ㄉ":["當歸","丹參","杜仲"],
  "ㄊ":["天麻","太子參","桃仁"],
  "ㄋ":["牛膝","女貞子"],
  "ㄌ":["蘆根","連翹","龍眼肉"],
  "ㄍ":["甘草","枸杞子","葛根"],
  "ㄎ":["苦參","款冬花"],
  "ㄏ":["黃耆","黃芩","厚朴","荷葉"],
  "ㄐ":["菊花","桔梗","金銀花","決明子"],
  "ㄑ":["秦艽","青皮","羌活"],
  "ㄒ":["杏仁","香附","細辛","夏枯草"],
  "ㄓ":["知母","枳實","竹葉"],
  "ㄔ":["陳皮","柴胡","川芎","車前子"],
  "ㄕ":["生地黃","熟地黃","山藥","山楂","石膏"],
  "ㄖ":["人參","肉桂","肉蓯蓉"],
  "ㄗ":["澤瀉","紫蘇葉"],
  "ㄘ":["蒼朮","草果","蠶砂"],
  "ㄙ":["桑葉","砂仁","酸棗仁"]
};
const initialByHerb = {};
Object.entries(herbCatalog).forEach(([initial, names]) => {
  names.forEach(name => { initialByHerb[name] = initial; });
});
function productNameFor(herbName, manufacturer) {
  return (manufacturerProductNames[herbName] && manufacturerProductNames[herbName][manufacturer]) || herbName;
}
function canonicalNameFor(productName, manufacturer) {
  const match = Object.entries(manufacturerProductNames).find(([, namesByManufacturer]) =>
    namesByManufacturer[manufacturer] === productName
  );
  return match ? match[0] : productName;
}
medicines.forEach((item, index) => {
  item.manufacturer = item.manufacturer || manufacturerOptions[index % manufacturerOptions.length];
  item.canonicalName = item.canonicalName || canonicalNameFor(item.name, item.manufacturer);
  item.unit = "罐";
  if (!Array.isArray(item.batches)) {
    const count = Math.max(0, Number(item.qty) || 0);
    item.batches = count ? [{
      id: String(item.id) + "-initial",
      date: item.orderDate || daysFromNow(-30),
      qty: count,
      remaining: count,
      lot: item.lot || ""
    }] : [];
  }
  item.batches = item.batches.map((entry, batchIndex) => {
    const qty = Math.max(0, Number(entry.qty) || 0);
    const remaining = Math.min(qty, Math.max(0, Number(entry.remaining == null ? qty : entry.remaining) || 0));
    return {
      id: entry.id || String(item.id) + "-batch-" + (batchIndex + 1),
      date: entry.date || item.orderDate || daysFromNow(-30),
      qty,
      remaining,
      lot: entry.lot || "",
      manufacturer: entry.manufacturer || item.manufacturer,
      productName: entry.productName || item.name
    };
  });
  item.name = productNameFor(item.canonicalName, item.manufacturer);
  item.qty = item.batches.reduce((sum, entry) => sum + entry.remaining, 0);
  item.min = Math.max(0, Number(item.min) || 0);
  item.expiry = item.expiry || daysFromNow(180);
  item.location = item.location || "";
  item.lot = item.lot || "";
  item.emoji = item.emoji || "🌿";
});
localStorage.setItem(STORAGE_KEY, JSON.stringify(medicines));

let activeFilter = "all";
let activeMedicineId = null;
let toastTimer;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const zhuyinCollator = new Intl.Collator("zh-TW-u-co-zhuyin", {
  usage: "sort",
  sensitivity: "base"
});

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;", "'":"&#39;"
  }[character]));
}
function isLow(item) {
  return Number(item.qty) < Number(item.min);
}
function daysUntil(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((new Date(date + "T00:00:00") - today) / DAY_MS);
}
function isSoon(item) {
  const days = daysUntil(item.expiry);
  return days >= 0 && days <= 30;
}
function formatDate(value) {
  if (!value) return "—";
  const parts = value.split("-");
  return parts[0] + "/" + parts[1] + "/" + parts[2];
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(medicines));
}
function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 2500);
}

function render() {
  const low = medicines.filter(isLow);
  const soon = medicines.filter(isSoon);
  const totalJars = medicines.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const reorderJars = low.reduce((sum, item) => sum + Math.max(0, Number(item.min) - Number(item.qty)), 0);
  $("#restock-count").textContent = low.length;
  $("#restock-total-qty").textContent = reorderJars;
  $("#restock-list").innerHTML = low.length
    ? low.map(item => '<div class="restock-row"><span><strong>' + escapeHtml(item.name) +
      '</strong><small>目前 ' + Number(item.qty) + ' 罐 · 安全庫存 ' + Number(item.min) +
      ' 罐</small></span><span class="restock-qty">需補 ' +
      Math.max(0, Number(item.min) - Number(item.qty)) + ' 罐</span></div>').join("")
    : '<div class="restock-row"><strong>目前沒有低庫存藥材</strong></div>';

  $("#stat-types").textContent = medicines.length;
  $("#stat-units").textContent = totalJars.toLocaleString();
  $("#stat-low").textContent = low.length;
  $("#stat-expiring").textContent = soon.length;
  $("#tab-all").textContent = medicines.length;
  $("#tab-low").textContent = low.length;
  $("#tab-expiring").textContent = soon.length;
  $("#sidebar-alert-count").textContent = low.length + soon.length;
  $("#alert-badge").textContent = low.length + soon.length + " 則提醒";

  const query = $("#search").value.trim().toLowerCase();
  const sort = $("#sort-select").value;
  let rows = medicines.slice();
  if (activeFilter === "low") rows = rows.filter(isLow);
  if (activeFilter === "expiring") rows = rows.filter(isSoon);
  if (query) {
    rows = rows.filter(item => {
      const values = [item.name, item.canonicalName, item.manufacturer, item.dose, item.lot, item.location]
        .concat(item.batches.flatMap(entry => [entry.lot, entry.productName, entry.manufacturer]));
      return values.some(value => String(value || "").toLowerCase().includes(query));
    });
  }
  if (sort === "name") rows.sort((a, b) =>
    zhuyinCollator.compare(a.canonicalName || a.name, b.canonicalName || b.name) ||
    zhuyinCollator.compare(a.manufacturer || "", b.manufacturer || "") ||
    zhuyinCollator.compare(a.name, b.name)
  );
  if (sort === "expiry") rows.sort((a, b) => a.expiry.localeCompare(b.expiry));
  if (sort === "qty") rows.sort((a, b) => a.qty - b.qty);

  $("#empty-state").hidden = rows.length > 0;
  $("#medicine-rows").innerHTML = rows.map(item => {
    const lowStock = isLow(item);
    const expiring = isSoon(item);
    const status = lowStock ? "low" : expiring ? "expiring" : "ok";
    const label = lowStock ? "庫存偏低" : expiring ? "即將覆核" : "庫存正常";
    return '<tr><td><div class="medicine-cell"><span class="medicine-icon" style="background:' +
      escapeHtml(item.tint || "#f3f4f8") + '">' + escapeHtml(item.emoji) +
      '</span><button class="detail-trigger" data-detail="' + escapeHtml(item.id) +
      '"><span class="medicine-name">' + escapeHtml(item.name) +
      '</span><span class="medicine-dose">' + escapeHtml(item.dose || "") +
      '</span></button></div></td><td>' + escapeHtml(item.manufacturer || "—") +
      '</td><td><span class="qty-number ' + (lowStock ? "qty-low" : item.qty <= item.min * 1.5 ? "qty-medium" : "") +
      '">' + Number(item.qty) + '</span><span class="qty-unit"> 罐</span></td><td><span class="expiry ' +
      (expiring ? "soon" : "") + '">' + formatDate(item.expiry) +
      '</span></td><td>' + escapeHtml(item.location || "—") +
      '</td><td><span class="status ' + status + '">' + label +
      '</span></td><td><button class="row-menu" data-delete="' + escapeHtml(item.id) +
      '" aria-label="移除 ' + escapeHtml(item.name) + '">···</button></td></tr>';
  }).join("");

  const alerts = [];
  low.forEach(item => alerts.push({
    kind: "red",
    icon: "alert",
    title: item.name + " 庫存偏低",
    desc: "目前 " + item.qty + " 罐，安全庫存 " + item.min + " 罐",
    time: "補貨"
  }));
  soon.slice().sort((a, b) => a.expiry.localeCompare(b.expiry)).forEach(item => alerts.push({
    kind: "amber",
    icon: "clock",
    title: item.name + " 即將覆核",
    desc: "效期／覆核日 " + formatDate(item.expiry) + " · " + Math.max(0, daysUntil(item.expiry)) + " 天後",
    time: "效期"
  }));
  const icons = {
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alert: '<path d="M10.3 4.2 2.7 18a2 2 0 0 0 1.8 3h15a2 2 0 0 0 1.8-3L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9v5m0 3h.01"/>'
  };
  $("#alert-list").innerHTML = alerts.length
    ? alerts.slice(0, 5).map(alert =>
      '<div class="alert-item"><span class="alert-symbol ' + alert.kind +
      '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">' +
      icons[alert.icon] + '</svg></span><span class="alert-content"><strong>' +
      escapeHtml(alert.title) + '</strong><p>' + escapeHtml(alert.desc) +
      '</p></span><span class="alert-time">' + alert.time + '</span></div>').join("")
    : '<div class="alert-empty">目前沒有需要留意的藥材，庫存狀況良好。</div>';
}

function renderBatches(item) {
  const batches = item.batches.filter(entry => Number(entry.remaining) > 0)
    .sort((a, b) => b.date.localeCompare(a.date));
  $("#batch-list").innerHTML = batches.length
    ? batches.map(entry => '<div class="batch-row"><span class="batch-date">' + formatDate(entry.date) +
      '</span><span class="batch-order">' + escapeHtml(entry.manufacturer || item.manufacturer) + " · " +
      escapeHtml(entry.productName || item.name) + ' · 叫藥 ' + Number(entry.qty) + ' 罐' +
      (entry.lot ? ' · 批號 ' + escapeHtml(entry.lot) : "") +
      '</span><span class="batch-remain">剩餘 ' + Number(entry.remaining) + ' 罐</span></div>').join("")
    : '<div class="batch-empty">目前沒有未用完的叫藥紀錄。</div>';
}
let selectedInitial = null;
let selectedHerb = null;
let selectedManufacturer = "順天堂";
let orderQuantity = 1;
function renderPhoneticKeys() {
  $("#phonetic-grid").innerHTML = phoneticOrder.map(initial =>
    '<button type="button" class="phonetic-key' + (selectedInitial === initial ? " active" : "") +
    '" data-initial="' + initial + '">' + initial + "</button>"
  ).join("");
}
function renderHerbOptions(initial) {
  const savedNames = medicines
    .filter(item => initialByHerb[item.canonicalName] === initial)
    .map(item => item.canonicalName);
  const names = [...new Set((herbCatalog[initial] || []).concat(savedNames))]
    .sort((a, b) => zhuyinCollator.compare(a, b));
  $("#herb-picker-title").textContent = initial + " 開頭的藥材";
  $("#herb-options").innerHTML = names.map(name => {
    const inventory = medicines.filter(item => item.canonicalName === name);
    const stockText = inventory.length
      ? "現有 " + inventory.reduce((sum, item) => sum + item.qty, 0) + " 罐"
      : "尚未建檔";
    return '<button type="button" class="herb-choice' + (selectedHerb === name ? " active" : "") +
      '" data-herb="' + escapeHtml(name) + '">' + escapeHtml(name) +
      "<small>" + stockText + "</small></button>";
  }).join("");
}
function updateOrderEntry() {
  const entry = $("#order-entry");
  if (!selectedHerb) {
    entry.hidden = true;
    return;
  }
  entry.hidden = false;
  const productName = productNameFor(selectedHerb, selectedManufacturer);
  const existingItem = medicines.find(item =>
    item.canonicalName === selectedHerb && item.manufacturer === selectedManufacturer
  );
  $("#order-selected").innerHTML = "標準藥材：" + escapeHtml(selectedHerb) +
    '<small>本次藥廠品名：' + escapeHtml(productName) +
    (existingItem
      ? " · 此廠牌目前有 " + existingItem.qty + " 罐，將加入新批次"
      : " · 將建立此廠牌品項") + "</small>";
  $("#order-qty").textContent = orderQuantity;
  $("#order-makers").innerHTML = manufacturerOptions.map(manufacturer =>
    '<button type="button" class="maker-choice' +
    (selectedManufacturer === manufacturer ? " active" : "") + '" data-maker="' +
    escapeHtml(manufacturer) + '">' + escapeHtml(manufacturer) +
    '<small>' + escapeHtml(productNameFor(selectedHerb, manufacturer)) + "</small></button>"
  ).join("");
}
function openDetail(id) {
  const item = medicines.find(entry => entry.id === id);
  if (!item) return;
  activeMedicineId = id;
  $("#detail-name").textContent = item.name;
  $("#detail-meta").textContent = (item.manufacturer || "未設定藥廠") + " · " + (item.dose || "未設定規格");
  $("#detail-qty").textContent = item.qty;
  $("#use-qty").max = item.qty;
  $("#use-qty").value = item.qty > 0 ? 1 : "";
  $("#batch-date").value = localDateString();
  $("#batch-manufacturer").value = item.manufacturer;
  $("#batch-manufacturer").disabled = false;
  $("#batch-lot").value = "";
  renderBatches(item);
  $("#detail-backdrop").classList.add("open");
}
function closeDetail() {
  $("#detail-backdrop").classList.remove("open");
  activeMedicineId = null;
}
function renderAllAndDetail() {
  render();
  if (activeMedicineId) openDetail(activeMedicineId);
}

$$(".tab").forEach(button => button.addEventListener("click", () => {
  $$(".tab").forEach(tab => tab.classList.remove("active"));
  button.classList.add("active");
  activeFilter = button.dataset.filter;
  render();
}));
$("#search").addEventListener("input", render);
$("#sort-select").addEventListener("change", render);
renderPhoneticKeys();
$("#phonetic-grid").addEventListener("click", event => {
  const button = event.target.closest("[data-initial]");
  if (!button) return;
  selectedInitial = button.dataset.initial;
  selectedHerb = null;
  renderPhoneticKeys();
  renderHerbOptions(selectedInitial);
  updateOrderEntry();
});
$("#herb-options").addEventListener("click", event => {
  const button = event.target.closest("[data-herb]");
  if (!button) return;
  selectedHerb = button.dataset.herb;
  orderQuantity = 1;
  $("#order-date").value = localDateString();
  $("#order-lot").value = "";
  renderHerbOptions(selectedInitial);
  updateOrderEntry();
});
$("#order-makers").addEventListener("click", event => {
  const button = event.target.closest("[data-maker]");
  if (!button) return;
  selectedManufacturer = button.dataset.maker;
  updateOrderEntry();
});
$("#order-minus").addEventListener("click", () => {
  orderQuantity = Math.max(1, orderQuantity - 1);
  updateOrderEntry();
});
$("#order-plus").addEventListener("click", () => {
  orderQuantity += 1;
  updateOrderEntry();
});
$("#order-submit").addEventListener("click", () => {
  if (!selectedHerb) return;
  const lot = $("#order-lot").value.trim();
  const date = $("#order-date").value;
  if (!lot) {
    $("#order-message").textContent = "請輸入批次／批號。";
    $("#order-lot").focus();
    return;
  }
  if (!date) {
    $("#order-message").textContent = "請選擇叫藥日期。";
    return;
  }
  const productName = productNameFor(selectedHerb, selectedManufacturer);
  let item = medicines.find(entry =>
    entry.canonicalName === selectedHerb && entry.manufacturer === selectedManufacturer
  );
  const record = {
    id: "batch-" + Date.now(),
    date,
    qty: orderQuantity,
    remaining: orderQuantity,
    lot,
    manufacturer: selectedManufacturer,
    productName
  };
  if (item) {
    item.batches.push(record);
    item.qty = item.batches.reduce((sum, entry) => sum + entry.remaining, 0);
    item.name = productName;
    item.lot = lot;
    item.expiry = item.expiry || daysFromNow(180);
  } else {
    item = {
      id: "m" + Date.now(),
      canonicalName: selectedHerb,
      name: productName,
      manufacturer: selectedManufacturer,
      dose: "粉末",
      qty: orderQuantity,
      unit: "罐",
      min: 5,
      expiry: daysFromNow(180),
      location: "",
      lot,
      emoji: "🌿",
      tint: "#edf8ef",
      batches: [record]
    };
    medicines.unshift(item);
  }
  save();
  render();
  renderHerbOptions(selectedInitial);
  $("#order-lot").value = "";
  $("#order-message").textContent = productName + " · " + selectedManufacturer +
    " 已新增 " + orderQuantity + " 罐叫藥紀錄。";
  orderQuantity = 1;
  updateOrderEntry();
});
$("#medicine-rows").addEventListener("click", event => {
  const removeButton = event.target.closest("[data-delete]");
  if (removeButton) {
    const item = medicines.find(entry => entry.id === removeButton.dataset.delete);
    if (!item) return;
    if (confirm('確定要從清單移除「' + item.name + '」嗎？')) {
      medicines = medicines.filter(entry => entry.id !== item.id);
      save();
      render();
      toast("藥材已從清單移除");
    }
    return;
  }
  const detailButton = event.target.closest("[data-detail]");
  if (detailButton) {
    openDetail(detailButton.dataset.detail);
    return;
  }
  const row = event.target.closest("#medicine-rows tr");
  const rowButton = row && row.querySelector("[data-detail]");
  if (rowButton) openDetail(rowButton.dataset.detail);
});

const addBackdrop = $("#modal-backdrop");
function openAddModal() {
  $("#f-order-date").value = localDateString();
  $("#f-manufacturer").value = "順天堂";
  addBackdrop.classList.add("open");
  setTimeout(() => $("#f-name").focus(), 50);
}
function closeAddModal() {
  addBackdrop.classList.remove("open");
  $("#medicine-form").reset();
}
$("#add-btn").addEventListener("click", openAddModal);
$("#quick-add").addEventListener("click", openAddModal);
$("#modal-close").addEventListener("click", closeAddModal);
$("#cancel-modal").addEventListener("click", closeAddModal);
addBackdrop.addEventListener("click", event => {
  if (event.target === addBackdrop) closeAddModal();
});
$("#medicine-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const manufacturer = String(form.get("manufacturer"));
  const canonicalName = canonicalNameFor(String(form.get("name")).trim(), manufacturer);
  const name = productNameFor(canonicalName, manufacturer);
  const qty = Math.max(0, Number(form.get("qty")) || 0);
  const id = "m" + Date.now();
  const lot = String(form.get("lot")).trim();
  medicines.unshift({
    id,
    canonicalName,
    name,
    manufacturer,
    dose: String(form.get("dose")).trim(),
    qty,
    unit: "罐",
    min: Math.max(0, Number(form.get("min")) || 0),
    expiry: String(form.get("expiry")),
    location: String(form.get("location")).trim(),
    lot,
    emoji: "🌿",
    tint: "#edf8ef",
    batches: qty > 0 ? [{
      id: id + "-b1",
      date: String(form.get("orderDate")),
      qty,
      remaining: qty,
      lot,
      manufacturer,
      productName: name
    }] : []
  });
  save();
  render();
  closeAddModal();
  toast(name + " 已新增至藥材庫存");
});

$("#use-form").addEventListener("submit", event => {
  event.preventDefault();
  const item = medicines.find(entry => entry.id === activeMedicineId);
  const requested = Math.floor(Number($("#use-qty").value));
  if (!item || requested < 1) return;
  if (requested > item.qty) {
    toast("目前只剩 " + item.qty + " 罐");
    return;
  }
  let remainingToUse = requested;
  item.batches.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(entry => {
    if (remainingToUse <= 0) return;
    const deduction = Math.min(entry.remaining, remainingToUse);
    entry.remaining -= deduction;
    remainingToUse -= deduction;
  });
  item.qty = item.batches.reduce((sum, entry) => sum + entry.remaining, 0);
  save();
  renderAllAndDetail();
  toast("已扣除 " + requested + " 罐" + (item.qty === 0 ? "，藥材已用完" : ""));
});
$("#batch-form").addEventListener("submit", event => {
  event.preventDefault();
  const sourceItem = medicines.find(entry => entry.id === activeMedicineId);
  const qty = Math.floor(Number($("#batch-qty").value));
  const date = $("#batch-date").value;
  const manufacturer = $("#batch-manufacturer").value;
  const lot = $("#batch-lot").value.trim();
  if (!sourceItem || qty < 1 || !date) return;
  if (!lot) {
    toast("請輸入批次／批號");
    $("#batch-lot").focus();
    return;
  }
  const productName = productNameFor(sourceItem.canonicalName, manufacturer);
  let item = medicines.find(entry =>
    entry.canonicalName === sourceItem.canonicalName && entry.manufacturer === manufacturer
  );
  if (!item) {
    item = {
      ...sourceItem,
      id: "m" + Date.now(),
      name: productName,
      manufacturer,
      qty: 0,
      lot: "",
      batches: []
    };
    medicines.unshift(item);
  }
  item.batches.push({
    id: item.id + "-b" + Date.now(),
    date,
    qty,
    remaining: qty,
    lot,
    manufacturer,
    productName
  });
  item.manufacturer = manufacturer;
  item.name = productName;
  item.lot = lot;
  item.qty = item.batches.reduce((sum, entry) => sum + entry.remaining, 0);
  activeMedicineId = item.id;
  save();
  renderAllAndDetail();
  $("#batch-qty").value = "";
  $("#batch-lot").value = "";
  $("#batch-date").value = localDateString();
  toast("已新增 " + formatDate(date) + " 叫藥紀錄");
});
$("#detail-close").addEventListener("click", closeDetail);
$("#detail-backdrop").addEventListener("click", event => {
  if (event.target === $("#detail-backdrop")) closeDetail();
});

function exportCsv() {
  const headers = ["藥材名稱", "藥廠", "規格／炮製方式", "剩餘藥罐", "安全庫存", "效期／覆核日", "藥櫃位置", "叫藥日期與數量"];
  const rows = medicines.map(item => [
    item.name, item.manufacturer, item.dose, item.qty, item.min, item.expiry, item.location,
    item.batches.filter(entry => entry.remaining > 0).map(entry =>
      formatDate(entry.date) + " " + entry.manufacturer + " " + entry.productName +
      " 叫藥 " + entry.qty + " 罐（剩 " + entry.remaining + "）"
    ).join("；")
  ]);
  const csv = "\uFEFF" + [headers, ...rows]
    .map(row => row.map(value => '"' + String(value == null ? "" : value).replace(/"/g, '""') + '"').join(","))
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = "中藥材庫存_" + localDateString() + ".csv";
  link.click();
  URL.revokeObjectURL(link.href);
  toast("藥材庫存清單已匯出");
}
$("#export-btn").addEventListener("click", exportCsv);
$("#quick-export").addEventListener("click", exportCsv);

$$("[data-show-all]").forEach(link => link.addEventListener("click", () => {
  $$(".tab").forEach(tab => tab.classList.toggle("active", tab.dataset.filter === "all"));
  activeFilter = "all";
  render();
}));
const now = new Date();
$("#today-label").textContent = now.getFullYear() + " 年 " + (now.getMonth() + 1) +
  " 月 " + now.getDate() + " 日 · 中藥材儲藏室";

const restockBackdrop = $("#restock-backdrop");
function closeRestock() {
  restockBackdrop.classList.remove("open");
}
function dismissRestock() {
  localStorage.setItem(DISMISS_KEY, "true");
  closeRestock();
}
$("#restock-cancel").addEventListener("click", dismissRestock);
restockBackdrop.addEventListener("click", event => {
  if (event.target === restockBackdrop) dismissRestock();
});
$("#restock-view").addEventListener("click", () => {
  closeRestock();
  $$(".tab").forEach(tab => tab.classList.toggle("active", tab.dataset.filter === "low"));
  activeFilter = "low";
  render();
  $("#inventory").scrollIntoView({ behavior: "smooth" });
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if ($("#detail-backdrop").classList.contains("open")) closeDetail();
  if (addBackdrop.classList.contains("open")) closeAddModal();
  if (restockBackdrop.classList.contains("open")) dismissRestock();
});
render();
if (medicines.some(isLow) && localStorage.getItem(DISMISS_KEY) !== "true") {
  restockBackdrop.classList.add("open");
}

