'use strict';

const STORE_KEY = 'sport-assistant-v1';

const DEFAULT_SPORTS = [
  { id: 'gym',       name: 'Gym',              icon: '🏋️', color: '#F97316', hidden: false },
  { id: 'vltl',      name: 'Vật lý trị liệu',  icon: '🩺', color: '#14B8A6', hidden: false },
  { id: 'caulong',   name: 'Cầu lông',         icon: '🏸', color: '#8B5CF6', hidden: false },
  { id: 'bongda',    name: 'Bóng đá',          icon: '⚽', color: '#22C55E', hidden: false },
];

const THEMES = {
  green:  '#22C55E',
  blue:   '#3B82F6',
  orange: '#F97316',
  purple: '#8B5CF6',
  teal:   '#14B8A6',
};

// ---------- Lưu trữ ----------
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.sports) && s.log) return s;
    }
  } catch (e) { /* bỏ qua, dùng mặc định */ }
  return { sports: DEFAULT_SPORTS.map(s => ({ ...s })), log: {}, theme: 'green' };
}
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
}

const state = loadState();

// ---------- Ngày tháng ----------
const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
function dateKey(d) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }

let current = today();

// ---------- Logic ----------
function doneOn(key) { return state.log[key] || []; }

function toggle(sportId) {
  const key = dateKey(current);
  const list = new Set(doneOn(key));
  if (list.has(sportId)) list.delete(sportId); else list.add(sportId);
  if (list.size) state.log[key] = [...list]; else delete state.log[key];
  saveState();
  if (navigator.vibrate) navigator.vibrate(15);
  render();
}

function streak() {
  // Số ngày tập liên tiếp tính tới hôm nay (nếu hôm nay chưa tập thì tính tới hôm qua)
  let d = today();
  if (!doneOn(dateKey(d)).length) d = addDays(d, -1);
  let n = 0;
  while (doneOn(dateKey(d)).length) { n++; d = addDays(d, -1); }
  return n;
}

// ---------- Hiển thị ----------
function applyTheme() {
  const c = THEMES[state.theme] || THEMES.green;
  document.documentElement.style.setProperty('--primary', c);
  document.querySelector('meta[name=theme-color]').setAttribute('content', c);
}

function render() {
  const key = dateKey(current);
  const t = today();
  const diff = Math.round((t - current) / 86400000);

  document.getElementById('dayName').textContent =
    diff === 0 ? 'Hôm nay' : diff === 1 ? 'Hôm qua' : WEEKDAYS[current.getDay()];
  document.getElementById('dayDate').textContent =
    `${WEEKDAYS[current.getDay()]}, ${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;
  document.getElementById('nextDay').disabled = diff <= 0;
  document.getElementById('backToday').hidden = diff === 0;

  const done = new Set(doneOn(key));
  const grid = document.getElementById('sportGrid');
  grid.innerHTML = '';
  state.sports.filter(s => !s.hidden).forEach(s => {
    const b = document.createElement('button');
    b.className = 'sport' + (done.has(s.id) ? ' done' : '');
    b.style.setProperty('--c', s.color);
    b.setAttribute('aria-pressed', done.has(s.id));
    b.innerHTML = `<span class="check">${done.has(s.id) ? '✓' : ''}</span>
                   <span class="icon">${s.icon}</span>
                   <span class="name"></span>`;
    b.querySelector('.name').textContent = s.name;
    b.addEventListener('click', () => toggle(s.id));
    grid.appendChild(b);
  });

  const n = done.size;
  document.getElementById('daySummary').textContent =
    n === 0 ? 'Chạm vào môn bạn đã tập' : `Đã tập ${n} môn 💪`;

  document.querySelector('#streak b').textContent = streak();
}

// ---------- Sự kiện ----------
document.getElementById('prevDay').addEventListener('click', () => { current = addDays(current, -1); render(); });
document.getElementById('nextDay').addEventListener('click', () => {
  if (current < today()) { current = addDays(current, 1); render(); }
});
document.getElementById('backToday').addEventListener('click', () => { current = today(); render(); });

// Vuốt trái/phải để đổi ngày
let touchX = null;
const todayScreen = document.getElementById('screen-today');
todayScreen.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
todayScreen.addEventListener('touchend', e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  touchX = null;
  if (Math.abs(dx) < 60) return;
  if (dx > 0) document.getElementById('prevDay').click();
  else document.getElementById('nextDay').click();
});

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.screen').forEach(s =>
      s.classList.toggle('active', s.id === 'screen-' + tab.dataset.screen));
  });
});

// Sang ngày mới khi app mở qua đêm
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) render();
});

applyTheme();
render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
