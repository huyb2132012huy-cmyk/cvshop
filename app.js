const FB_URL = "https://firebaseio.com";
const DEFAULT_IMG = "data:image/svg+xml;utf8,<svg xmlns='http://w3.org' width='100' height='100'><rect width='100' height='100' fill='%237f1d1d'/><text x='50' y='58' font-size='42' text-anchor='middle'>🎁</text></svg>";
const COVER_DEF = "data:image/svg+xml;utf8,<svg xmlns='http://w3.org' width='300' height='140'><rect width='300' height='140' fill='%23991b1b'/><text x='150' y='80' font-size='32' text-anchor='middle' fill='%23fde68a'>🎄 EVENT NOEL</text></svg>";

let db = {
  admin: { user: "admin", pass: "admin123" },
  welcome: "🎄 Chào mừng đến với Cvshop.com! Nhập mã Giftcode Cvshopnew để nhận CT miễn phí quay thưởng sự kiện nhé!",
  welcomeImg: "",
  social: { zalo: "", fb: "" },
  users: [],
  codes: [{ code: "Cvshopnew", amount: 100, usedBy: [] }],
  accs: [],
  accOrders: [],
  orders: [],
  categories: [
    {
      id: "cat1",
      name: "Vòng Quay Trái Ác Quỷ",
      price: 15,
      cover: COVER_DEF,
      items: [
        { id: "i1", name: "Trái Khói (Smoke)", rarity: "common", weight: 50, img: DEFAULT_IMG },
        { id: "i2", name: "Trái Băng (Ice)", rarity: "rare", weight: 25, img: DEFAULT_IMG },
        { id: "i3", name: "Trái Phật Tổ (Buddha)", rarity: "epic", weight: 15, img: DEFAULT_IMG },
        { id: "i4", name: "Trái Báo Đốm (Leopard)", rarity: "legendary", weight: 7, img: DEFAULT_IMG },
        { id: "i5", name: "Trái Rồng (Dragon)", rarity: "mythic", weight: 3, img: DEFAULT_IMG }
      ]
    }
  ]
};

let session = JSON.parse(localStorage.getItem("cv_session") || "null");
let currentCatId = null, spinning = false, editItemId = null, isTypingAdmin = false;
const CARD_W = 130, GAP = 10, STEP = CARD_W + GAP;

for (let i = 0; i < 16; i++) {
  const s = document.createElement("div");
  s.className = "snow"; s.textContent = "❄";
  s.style.left = Math.random() * 100 + "vw";
  s.style.fontSize = (10 + Math.random() * 12) + "px";
  s.style.animationDuration = (5 + Math.random() * 7) + "s";
  s.style.animationDelay = Math.random() * 5 + "s";
  document.body.appendChild(s);
}

const fmtVND = n => Number(n || 0).toLocaleString("vi-VN") + "đ";
const fmtCT = n => Number(n || 0).toLocaleString("vi-VN") + " CT";
const validUsername = str => /^[a-zA-Z0-9_]+$/.test(str);

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.style.display = "block";
  clearTimeout(t._tm); t._tm = setTimeout(() => t.style.display = "none", 3200);
}

async function syncDown() {
  if (isTypingAdmin) return;
  try {
    const r = await fetch(FB_URL);
    const data = await r.json();
    if (data && data.admin) {
      db = Object.assign(db, data);
      db.users = (db.users || []).map(u => ({ user: u.user, pass: u.pass, bal: u.bal || 0, ct: u.ct || 0 }));
      db.codes = db.codes || [];
      db.accs = db.accs || [];
      db.accOrders = db.accOrders || [];
      db.orders = db.orders || [];
      db.categories = db.categories || [];
      db.social = db.social || { zalo: "", fb: "" };
      renderAll();
    } else {
      await saveDB();
    }
  } catch (e) {}
}

async function saveDB() {
  localStorage.setItem("cv_db_backup", JSON.stringify(db));
  try { await fetch(FB_URL, { method: "PUT", body: JSON.stringify(db) }); } catch (e) {}
  renderAll();
}

function handleLogin() {
  const u = document.getElementById("authUser").value.trim();
  const p = document.getElementById("authPass").value.trim();
  if (!u || !p) return toast("Nhập đầy đủ tên và mật khẩu!");
  if (u === db.admin.user && p === db.admin.pass) {
    session = { user: u, isAdmin: true };
    localStorage.setItem("cv_session", JSON.stringify(session));
    closeModal("modalAuth"); showWelcome(); renderAll(); return;
  }
  const found = db.users.find(x => x.user === u && x.pass === p);
  if (!found) return toast("❌ Sai tên đăng nhập hoặc mật khẩu!");
  session = { user: found.user, isAdmin: false };
  localStorage.setItem("cv_session", JSON.stringify(session));
  closeModal("modalAuth"); showWelcome(); renderAll();
}

async function handleRegister() {
  const u = document.getElementById("authUser").value.trim();
  const p = document.getElementById("authPass").value.trim();
  if (!u || !p) return toast("Nhập tên và mật khẩu để đăng ký!");
  if (!validUsername(u)) return toast("❌ Tên tài khoản không được chứa icon hoặc ký tự đặc biệt!");
  if (u.toLowerCase() === db.admin.user.toLowerCase() || db.users.some(x => x.user.toLowerCase() === u.toLowerCase())) {
    return toast("❌ Tên tài khoản đã tồn tại!");
  }
  db.users.push({ user: u, pass: p, bal: 0, ct: 0 });
  await saveDB();
  toast("✅ Đăng ký thành công! Bấm Đăng Nhập ngay.");
}

function logout() {
  session = null; localStorage.removeItem("cv_session");
  document.getElementById("userDropdown").classList.remove("show");
  openModal("modalAuth");
}

function showWelcome() {
  document.getElementById("welcomeMsgDisplay").textContent = db.welcome || "";
  const imgEl = document.getElementById("welcomeImgDisplay");
  if (db.welcomeImg) { imgEl.src = db.welcomeImg; imgEl.classList.remove("hidden"); }
  else { imgEl.src = ""; imgEl.classList.add("hidden"); }
  openModal("modalWelcome");
}

function toggleDrop() {
  if (!session) return openModal("modalAuth");
  document.getElementById("userDropdown").classList.toggle("show");
}
function openModal(id) { document.getElementById(id).classList.add("show"); document.getElementById("userDropdown").classList.remove("show"); }
function closeModal(id) { document.getElementById(id).classList.remove("show"); }

function switchView(v) {
  if (!session) return openModal("modalAuth");
  if (v === "admin" && !session.isAdmin) return toast("⛔ Bạn không có quyền truy cập!");
  ["viewHome", "viewWheel", "viewOrders", "viewAdmin"].forEach(id => document.getElementById(id).classList.add("hidden"));
  document.getElementById("userDropdown").classList.remove("show");
  if (v === "home") document.getElementById("viewHome").classList.remove("hidden");
  if (v === "wheel") document.getElementById("viewWheel").classList.remove("hidden");
  if (v === "orders") { document.getElementById("viewOrders").classList.remove("hidden"); renderOrders(); }
  if (v === "admin") { document.getElementById("viewAdmin").classList.remove("hidden"); renderAdmin(); }
}

function renderAll() {
  renderHeader(); renderSocial(); renderAccs(); renderCats();
  if (currentCatId && !document.getElementById("viewWheel").classList.contains("hidden")) openWheel(currentCatId, true);
  if (!document.getElementById("viewAdmin").classList.contains("hidden") && !isTypingAdmin) renderAdmin();
}

function renderHeader() {
  const btn = document.getElementById("btnUserMenu");
  const adm = document.getElementById("btnAdminMenu");
  if (!session) { btn.textContent = "Đăng nhập ▾"; return; }
  if (session.isAdmin) {
    btn.textContent = "👑 " + session.user + " (Admin) ▾";
    adm.classList.remove("hidden");
  } else {
    const u = db.users.find(x => x.user === session.user);
    btn.textContent = "👤 " + session.user + " | " + fmtVND(u ? u.bal : 0) + " | " + fmtCT(u ? u.ct : 0) + " ▾";
    adm.classList.add("hidden");
  }
}

function renderSocial() {
  const zBtn = document.getElementById("btnZalo"), fBtn = document.getElementById("btnFb");
  if (db.social && db.social.zalo) { zBtn.href = db.social.zalo; zBtn.classList.remove("hidden"); } else zBtn.classList.add("hidden");
  if (db.social && db.social.fb) { fBtn.href = db.social.fb; fBtn.classList.remove("hidden"); } else fBtn.classList.add("hidden");
}

function renderAccs() {
  const grid = document.getElementById("accGrid");
  const avail = db.accs.filter(a => !a.sold);
  if (!avail.length) {
    grid.innerHTML = "<p style='grid-column:1/-1; text-align:center; font-size:13px; color:#fca5a5;'>Hiện tại shop đang cập nhật thêm Acc Blox Fruits mới!</p>";
    return;
  }
  grid.innerHTML = avail.map(a => "<div class='cat-card'><img class='cat-cover' src='" + (a.img || DEFAULT_IMG) + "'><div class='cat-body'><div><div class='cat-name'>" + a.title + "</div><div style='font-size:11px; color:#fecaca; margin-bottom:4px;'>" + (a.desc || "") + "</div><div class='cat-price'>Giá: " + fmtVND(a.price) + "</div></div><button class='btn-play' onclick=\"buyAcc('" + a.id + "')\">MUA ACC NGAY</button></div></div>").join("");
}

async function buyAcc(accId) {
  const acc = db.accs.find(a => a.id === accId);
  if (!acc || acc.sold) return toast("❌ Tài khoản này đã có người mua!");
  if (!session.isAdmin) {
    const u = db.users.find(x => x.user === session.user);
    if (!u || u.bal < acc.price) return toast("❌ Số dư VNĐ không đủ để mua Acc này!");
    u.bal -= Number(acc.price);
  }
  acc.sold = true;
  db.accOrders.unshift({
    user: session.user,
    title: acc.title,
    price: acc.price,
    accUser: acc.accUser,
    accPass: acc.accPass,
    time: new Date().toLocaleString("vi-VN")
  });
  await saveDB();
  document.getElementById("boughtAccInfo").innerHTML = "<b>" + acc.title + "</b><br><br>👤 Tài khoản: <b style='color:#fde047'>" + acc.accUser + "</b><br>🔑 Mật khẩu: <b style='color:#fde047'>" + acc.accPass + "</b>";
  openModal("modalAccBought");
}

function renderCats() {
  document.getElementById("catGrid").innerHTML = db.categories.map(c => "<div class='cat-card'><img class='cat-cover' src='" + (c.cover || COVER_DEF) + "'><div class='cat-body'><div><div class='cat-name'>" + c.name + "</div><div class='cat-price'>Event: " + fmtCT(c.price) + " / lượt</div></div><button class='btn-play' onclick=\"openWheel('" + c.id + "')\">QUAY EVENT</button></div></div>").join("");
}

function cardHTML(it, totalW) {
  const pct = totalW ? ((it.weight / totalW) * 100).toFixed(1) + "%" : "";
  return "<div class='g-card r-" + it.rarity + "'>" + (pct ? "<span class='g-rate'>" + pct + "</span>" : "") + "<img class='g-img' src='" + (it.img || DEFAULT_IMG) + "'><div class='g-name'>" + it.name + "</div></div>";
}

e = ""; document.getElementById("itemImg").value = "";
await saveDB(); toast("✅ Đã lưu vật phẩm!");
}
async function adminDelItem(catId, idx) { const cat = db.categories.find(x => x.id === catId); cat.items.splice(idx, 1); await saveDB(); }
async function adminSaveWelcome() {
db.welcome = document.getElementById("welcomeTextEdit").value;
const img = await readImgFile(document.getElementById("welcomeImgInput"));
if (img) db.welcomeImg = img;
document.getElementById("welcomeImgInput").value = "";
isTypingAdmin = false;
await saveDB(); toast("✅ Đã lưu thông báo chào mừng!");
}
async function adminClearWelcomeImg() {
db.welcomeImg = "";
document.getElementById("welcomeImgInput").value = "";
await saveDB(); toast("✅ Đã xóa ảnh poster thông báo!");
}
async function adminSaveSocial() {
db.social = {
zalo: document.getElementById("linkZaloEdit").value.trim(),
fb: document.getElementById("linkFbEdit").value.trim()
};
isTypingAdmin = false;
await saveDB(); toast("✅ Đã lưu link hỗ trợ Zalo & Facebook!");
}
syncDown();
setInterval(syncDown, 4000);
if (!session) openModal("modalAuth"); else renderAll();
<FollowUp>
Sau khi dán mã trên vào **`app.js`** và bấm **`Commit changes`** xong, bạn kiểm tra giúp mình xem tệp HTML trên kho **`cvshop`** đã mang tên **`index.html`** mới chưa nhé—nếu cần mã **`index.html`** mới để dán trực tiếp luôn thì nhắn mình gửi ngay!
</FollowUp>
