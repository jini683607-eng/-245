const STORAGE_KEYS = {
  autoLogin: "demo_auto_login",
  darkMode: "demo_dark_mode",
  noticeOn: "demo_notice_on",
  profileName: "demo_profile_name",
  profileImage: "demo_profile_image",
  profileBirth: "demo_profile_birth",
  profileMaskedId: "demo_profile_masked_id",
  lastScreen: "demo_last_screen",
  loggedIn: "demo_logged_in",
  history: "demo_history"
};

const splashScreen = document.getElementById("splashScreen");
const loadingScreen = document.getElementById("loadingScreen");
const loginScreen = document.getElementById("loginScreen");
const appShell = document.getElementById("appShell");

const loginBtn = document.getElementById("loginBtn");
const loginId = document.getElementById("loginId");
const loginPw = document.getElementById("loginPw");
const loginError = document.getElementById("loginError");
const logoutBtn = document.getElementById("logoutBtn");

const liveClock = document.getElementById("liveClock");

const qrImg = document.getElementById("qrImg");
const timeText = document.getElementById("timeText");
const progressBar = document.getElementById("progressBar");
const issuedAt = document.getElementById("issuedAt");

const detailBtn = document.getElementById("detailBtn");
const popup = document.getElementById("popup");
const closeBtn = document.getElementById("closeBtn");
const detailTime = document.getElementById("detailTime");
const detailRemain = document.getElementById("detailRemain");
const detailName = document.getElementById("detailName");
const detailBirth = document.getElementById("detailBirth");
const detailMaskedId = document.getElementById("detailMaskedId");

const navItems = document.querySelectorAll(".nav-item[data-screen]");
const screens = document.querySelectorAll(".screen");
const quickLinks = document.querySelectorAll(".quick-link");
const sideLinks = document.querySelectorAll(".side-link");

const menuBtn = document.getElementById("menuBtn");
const menuDim = document.getElementById("menuDim");
const sideMenu = document.getElementById("sideMenu");

const noticeBtn = document.getElementById("noticeBtn");
const noticeBadge = document.getElementById("noticeBadge");

const autoLoginToggle = document.getElementById("autoLoginToggle");
const darkModeToggle = document.getElementById("darkModeToggle");
const noticeToggle = document.getElementById("noticeToggle");

const profileNameInput = document.getElementById("profileNameInput");
const profileImageInput = document.getElementById("profileImageInput");
const profileBirthInput = document.getElementById("profileBirthInput");
const profileMaskedIdInput = document.getElementById("profileMaskedIdInput");
const saveProfileBtn = document.getElementById("saveProfileBtn");

const displayNameMain = document.getElementById("displayNameMain");
const displayNameInfo = document.getElementById("displayNameInfo");
const profilePreviewMain = document.getElementById("profilePreviewMain");
const profilePreviewInfo = document.getElementById("profilePreviewInfo");

const historyList = document.getElementById("historyList");
const toast = document.getElementById("toast");

let totalTime = 30;
let currentTime = totalTime;
let sliderIndex = 0;
let toastTimer = null;

function pad(num) {
  return String(num).padStart(2, "0");
}

function formatKoreanDate(date) {
  return `${date.getFullYear()}년 ${pad(date.getMonth() + 1)}월 ${pad(date.getDate())}일 ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function formatShortDate(date) {
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

function getStorage(key, fallback = null) {
  const value = localStorage.getItem(key);
  return value === null ? fallback : value;
}

function setStorage(key, value) {
  localStorage.setItem(key, value);
}

function getHistory() {
  try {
    return JSON.parse(getStorage(STORAGE_KEYS.history, "[]"));
  } catch {
    return [];
  }
}

function saveHistory(items) {
  setStorage(STORAGE_KEYS.history, JSON.stringify(items));
}

function addHistory(text) {
  const items = getHistory();
  items.unshift({
    text,
    time: formatShortDate(new Date())
  });
  saveHistory(items.slice(0, 8));
  renderHistory();
}

function renderHistory() {
  const items = getHistory();
  if (!items.length) {
    historyList.innerHTML = `<div class="history-item">최근 사용기록이 없어.</div>`;
    return;
  }

  historyList.innerHTML = items.map(item => `
    <div class="history-item">
      <div>${item.text}</div>
      <div class="history-time">${item.time}</div>
    </div>
  `).join("");
}

function updateClock() {
  const now = new Date();
  liveClock.textContent = `현재 시각 ${formatKoreanDate(now)}`;
}

function makeQRPayload() {
  const now = new Date();
  const name = getStorage(STORAGE_KEYS.profileName, "정부24 사용자");
  const birth = getStorage(STORAGE_KEYS.profileBirth, "2007-04-25");
  const maskedId = getStorage(STORAGE_KEYS.profileMaskedId, "070425-3******");
  const random = Math.random().toString(36).slice(2, 12);

  return `CIVICPASS-DEMO|name=${name}|birth=${birth}|id=${maskedId}|time=${now.toISOString()}|token=${random}`;
}

function refreshQR() {
  const payload = makeQRPayload();
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(payload)}`;

  qrImg.classList.remove("qr-fade");
  void qrImg.offsetWidth;
  qrImg.src = url;
  qrImg.classList.add("qr-fade");

  const now = new Date();
  const formatted = formatKoreanDate(now);
  issuedAt.textContent = formatted;
  detailTime.textContent = formatted;

  currentTime = totalTime;
  updateTimerUI();
}

function updateTimerUI() {
  timeText.textContent = `${currentTime}초`;
  detailRemain.textContent = `${currentTime}초`;
  progressBar.style.width = `${(currentTime / totalTime) * 100}%`;

  if (currentTime <= 5) {
    timeText.style.color = "var(--danger)";
  } else {
    timeText.style.color = "var(--blue)";
  }
}

function showScreen(screenId, save = true) {
  screens.forEach(screen => screen.classList.remove("active"));
  const target = document.getElementById(screenId);
  if (target) target.classList.add("active");

  navItems.forEach(item => {
    item.classList.toggle("active", item.dataset.screen === screenId);
  });

  if (save) {
    setStorage(STORAGE_KEYS.lastScreen, screenId);
  }
}

function openMenu() {
  sideMenu.classList.add("show");
  menuDim.classList.add("show");
}

function closeMenu() {
  sideMenu.classList.remove("show");
  menuDim.classList.remove("show");
}

function applyProfile() {
  const name = getStorage(STORAGE_KEYS.profileName, "정부24 사용자");
  const image = getStorage(STORAGE_KEYS.profileImage, "my.png");
  const birth = getStorage(STORAGE_KEYS.profileBirth, "2007-04-25");
  const maskedId = getStorage(STORAGE_KEYS.profileMaskedId, "070425-3******");

  displayNameMain.textContent = name;
  displayNameInfo.textContent = name;
  detailName.textContent = name;

  detailBirth.textContent = birth;
  detailMaskedId.textContent = maskedId;

  profileNameInput.value = name;
  profileImageInput.value = image;
  profileBirthInput.value = birth;
  profileMaskedIdInput.value = maskedId;

  profilePreviewMain.src = image;
  profilePreviewInfo.src = image;
}

function applyDarkMode(enabled) {
  document.body.classList.toggle("dark", enabled);
  darkModeToggle.checked = enabled;
  setStorage(STORAGE_KEYS.darkMode, String(enabled));
}

function applyNotice(enabled) {
  noticeToggle.checked = enabled;
  noticeBtn.style.display = enabled ? "inline-flex" : "none";
  noticeBadge.style.display = enabled ? "flex" : "none";
  setStorage(STORAGE_KEYS.noticeOn, String(enabled));
}

function login(saveSession = true) {
  const id = loginId.value.trim();
  const pw = loginPw.value.trim();

  if (id === "hypark62" && pw === "hjh48973364@") {
    loginError.classList.remove("show");
    loginScreen.classList.add("hide");
    appShell.classList.add("show");

    if (saveSession) {
      setStorage(STORAGE_KEYS.loggedIn, "true");
    }

    const lastScreen = getStorage(STORAGE_KEYS.lastScreen, "homeScreen");
    showScreen(lastScreen, false);
    refreshQR();
    showToast("로그인되었습니다");
    addHistory("로그인");
  } else {
    loginError.classList.add("show");
  }
}

function logout() {
  loginScreen.classList.remove("hide");
  appShell.classList.remove("show");
  popup.classList.remove("show");
  closeMenu();

  if (getStorage(STORAGE_KEYS.autoLogin, "false") !== "true") {
    setStorage(STORAGE_KEYS.loggedIn, "false");
  }

  showToast("로그아웃되었습니다");
  addHistory("로그아웃");
}

function rotateSlides() {
  const slides = document.querySelectorAll(".slide");
  slides.forEach(slide => slide.classList.remove("active"));
  sliderIndex = (sliderIndex + 1) % slides.length;
  slides[sliderIndex].classList.add("active");
}

function initSettings() {
  const autoLogin = getStorage(STORAGE_KEYS.autoLogin, "false") === "true";
  const darkMode = getStorage(STORAGE_KEYS.darkMode, "false") === "true";
  const noticeOn = getStorage(STORAGE_KEYS.noticeOn, "true") === "true";

  autoLoginToggle.checked = autoLogin;
  darkModeToggle.checked = darkMode;
  noticeToggle.checked = noticeOn;

  applyDarkMode(darkMode);
  applyNotice(noticeOn);
}

function initApp() {
  applyProfile();
  initSettings();
  renderHistory();
  updateClock();

  setTimeout(() => {
    splashScreen.classList.add("hide");
    loadingScreen.classList.remove("hidden");

    setTimeout(() => {
      loadingScreen.classList.add("hidden");

      const autoLogin = getStorage(STORAGE_KEYS.autoLogin, "false") === "true";
      const loggedIn = getStorage(STORAGE_KEYS.loggedIn, "false") === "true";

      if (autoLogin && loggedIn) {
        loginScreen.classList.add("hide");
        appShell.classList.add("show");
        const lastScreen = getStorage(STORAGE_KEYS.lastScreen, "homeScreen");
        showScreen(lastScreen, false);
        refreshQR();
        showToast("자동 로그인됨");
      }
    }, 900);
  }, 1300);
}

loginBtn.addEventListener("click", () => login(true));

loginPw.addEventListener("keydown", (e) => {
  if (e.key === "Enter") login(true);
});

loginId.addEventListener("keydown", (e) => {
  if (e.key === "Enter") login(true);
});

logoutBtn.addEventListener("click", logout);

navItems.forEach(item => {
  item.addEventListener("click", () => {
    showScreen(item.dataset.screen);
    addHistory(`화면 이동: ${item.textContent}`);
  });
});

quickLinks.forEach(item => {
  item.addEventListener("click", () => {
    const screenId = item.dataset.target;
    showScreen(screenId);
    addHistory(`빠른 메뉴 이동: ${item.textContent}`);
  });
});

sideLinks.forEach(item => {
  item.addEventListener("click", () => {
    const screenId = item.dataset.target;
    showScreen(screenId);
    closeMenu();
    addHistory(`메뉴 이동: ${item.textContent}`);
  });
});

detailBtn.addEventListener("click", () => {
  popup.classList.add("show");
  addHistory("상세정보 확인");
});

closeBtn.addEventListener("click", () => {
  popup.classList.remove("show");
});

popup.addEventListener("click", (e) => {
  if (e.target === popup) popup.classList.remove("show");
});

menuBtn.addEventListener("click", openMenu);
menuDim.addEventListener("click", closeMenu);

noticeBtn.addEventListener("click", () => {
  showScreen("noticeScreen");
  addHistory("공지사항 확인");
});

saveProfileBtn.addEventListener("click", () => {
  const name = profileNameInput.value.trim() || "정부24 사용자";
  const image = profileImageInput.value.trim() || "my.png";
  const birth = profileBirthInput.value.trim() || "2007-04-25";
  const maskedId = profileMaskedIdInput.value.trim() || "070425-3******";

  setStorage(STORAGE_KEYS.profileName, name);
  setStorage(STORAGE_KEYS.profileImage, image);
  setStorage(STORAGE_KEYS.profileBirth, birth);
  setStorage(STORAGE_KEYS.profileMaskedId, maskedId);

  applyProfile();
  refreshQR();
  showToast("내 정보가 저장됐어");
  addHistory("내 정보 저장");
});

autoLoginToggle.addEventListener("change", () => {
  setStorage(STORAGE_KEYS.autoLogin, String(autoLoginToggle.checked));
  showToast(autoLoginToggle.checked ? "자동 로그인이 켜졌어" : "자동 로그인이 꺼졌어");
});

darkModeToggle.addEventListener("change", () => {
  applyDarkMode(darkModeToggle.checked);
  showToast(darkModeToggle.checked ? "다크모드 적용" : "라이트모드 적용");
});

noticeToggle.addEventListener("change", () => {
  applyNotice(noticeToggle.checked);
  showToast(noticeToggle.checked ? "알림 표시 켜짐" : "알림 표시 꺼짐");
});

setInterval(() => {
  updateClock();
}, 1000);

setInterval(() => {
  if (!appShell.classList.contains("show")) return;

  currentTime -= 1;
  if (currentTime <= 0) {
    refreshQR();
    addHistory("QR 자동 갱신");
    return;
  }
  updateTimerUI();
}, 1000);

setInterval(() => {
  rotateSlides();
}, 3500);

initApp();