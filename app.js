    document.getElementById("editZaloLink").value = (db.social && db.social.zalo) || "";
    document.getElementById("editFbLink").value = (db.social && db.social.fb) || "";
    adminInitLoaded = true;
  }
}

async function adminAddBal(idx, amt) { db.users[idx].bal += amt; await saveDB(); toast(`Đã cộng ${fmtVND(amt)}!`); }
async function adminAddCT(idx, amt) { db.users[idx].ct += amt; await saveDB(); toast(`Đã tặng ${fmtCT(amt)}!`); }
async function adminDelUser(idx) { db.users.splice(idx, 1); await saveDB(); }

async function adminAddAcc() {
  const title = document.getElementById("accTitle").value.trim();
  const desc = document.getElementById("accDesc").value.trim();
  const price = Number(document.getElementById("accPrice").value);
  const loginUser = document.getElementById("accLoginUser").value.trim();
  const loginPass = document.getElementById("accLoginPass").value.trim();
  if (!title || !price || !loginUser || !loginPass) return toast("Nhập đủ tiêu đề, giá, tài khoản và mật khẩu game!");
  const img = await readImgFile(document.getElementById("accImg"), 300, 180) || COVER_DEF;
  db.accounts.unshift({ id: "acc_" + Date.now(), title, desc, price, loginUser, loginPass, sold: false, buyer: "", img });
  ["accTitle", "accDesc", "accPrice", "accLoginUser", "accLoginPass", "accImg"].forEach(id => document.getElementById(id).value = "");
  await saveDB(); toast("✅ Đã đăng bán Acc thành công!");
}
async function adminDelAcc(idx) { db.accounts.splice(idx, 1); await saveDB(); }

async function adminAddCode() {
  const code = document.getElementById("newCodeName").value.trim();
  const amount = Number(document.getElementById("newCodeVal").value);
  if (!code || !amount) return toast("Nhập đủ mã và số CT tặng!");
  db.codes.push({ code, amount, usedBy: [] });
  document.getElementById("newCodeName").value = ""; document.getElementById("newCodeVal").value = "";
  await saveDB(); toast("✅ Đã tạo Giftcode CT!");
}
async function adminDelCode(idx) { db.codes.splice(idx, 1); await saveDB(); }

async function adminAddCat() {
  const name = document.getElementById("newCatName").value.trim();
  const price = Number(document.getElementById("newCatPrice").value);
  if (!name || !price) return toast("Nhập tên vòng quay và phí CT!");
  const cover = await readImgFile(document.getElementById("newCatImg"), 300, 180) || COVER_DEF;
  db.categories.push({ id: "cat_" + Date.now(), name, price, cover, items: [{ id: "it_" + Date.now(), name: "Quà Noel Event", rarity: "rare", weight: 100, img: DEFAULT_IMG }] });
  document.getElementById("newCatName").value = ""; document.getElementById("newCatPrice").value = "";
  await saveDB(); toast("✅ Đã thêm vòng quay Event!");
}
async function adminDelCat(idx) { db.categories.splice(idx, 1); await saveDB(); }

function renderAdminItems() {
  const cat = db.categories.find(x => x.id === document.getElementById("selCatItem").value);
  if (!cat) return;
  document.getElementById("adminItemList").innerHTML = cat.items.map((it, idx) => `
    <div class="row-item">
      <span><b>${it.name}</b> (Tỷ lệ: ${it.weight})</span>
      <div style="display:flex; gap:4px;">
        <button class="badge-btn" onclick="adminEditItem('${cat.id}', ${idx})">Sửa</button>
        <button class="badge-del" onclick="adminDelItem('${cat.id}', ${idx})">Xóa</button>
      </div>
    </div>`).join("");
}

function adminEditItem(catId, idx) {
  const cat = db.categories.find(x => x.id === catId);
  const it = cat.items[idx];
  editItemId = it.id;
  document.getElementById("itemName").value = it.name;
  document.getElementById("itemRarity").value = it.rarity;
  document.getElementById("itemWeight").value = it.weight;
  toast("Đang sửa vật phẩm: " + it.name);
}

async function adminSaveItem() {
  const cat = db.categories.find(x => x.id === document.getElementById("selCatItem").value);
  if (!cat) return;
  const name = document.getElementById("itemName").value.trim();
  const rarity = document.getElementById("itemRarity").value;
  const weight = Number(document.getElementById("itemWeight").value) || 10;
  if (!name) return toast("Nhập tên vật phẩm!");
  const img = await readImgFile(document.getElementById("itemImg"), 160, 160);

  if (editItemId) {
    const it = cat.items.find(x => x.id === editItemId);
    if (it) { it.name = name; it.rarity = rarity; it.weight = weight; if (img) it.img = img; }
    editItemId = null;
  } else {
    cat.items.push({ id: "it_" + Date.now(), name, rarity, weight, img: img || DEFAULT_IMG });
  }
  document.getElementById("itemName").value = ""; document.getElementById("itemWeight").value = ""; document.getElementById("itemImg").value = "";
  await saveDB(); toast("✅ Đã lưu vật phẩm!");
}

async function adminDelItem(catId, idx) {
  const cat = db.categories.find(x => x.id === catId);
  cat.items.splice(idx, 1); await saveDB();
}

async function adminSaveWelcome() {
  db.welcome = document.getElementById("welcomeTextEdit").value;
  const newImg = await readImgFile(document.getElementById("welcomeImgInput"), 360, 220);
  if (newImg) db.welcomeImg = newImg;
  document.getElementById("welcomeImgInput").value = "";
  await saveDB(); toast("✅ Đã lưu thông báo chào mừng!");
}

async function adminClearWelcomeImg() {
  db.welcomeImg = "";
  await saveDB(); toast("✅ Đã xóa ảnh, thông báo chuyển về dạng chỉ hiện chữ!");
}

async function adminSaveSocial() {
  db.social = {
    zalo: document.getElementById("editZaloLink").value.trim(),
    fb: document.getElementById("editFbLink").value.trim()
  };
  await saveDB(); toast("✅ Đã lưu link hỗ trợ Zalo & Facebook!");
}

syncDown();
setInterval(syncDown, 5000);
if (!session) openModal("modalAuth"); else renderAll();
