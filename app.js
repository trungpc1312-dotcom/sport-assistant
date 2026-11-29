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


// ---------- Báo cáo (Tuần / Tháng) ----------
const SHORT_WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
let reportMode = 'week';
let reportAnchor = today();

function startOfWeek(d) { const x = new Date(d); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return x; }
function fmt(d) { return `${d.getDate()}/${d.getMonth() + 1}`; }
function sportById(id) { return state.sports.find(s => s.id === id); }

// Thống kê trong khoảng [from, to] (tính tới hôm nay)
function rangeStats(from, to) {
  const counts = {}; let sessions = 0, days = 0;
  for (let d = new Date(from); d <= to; d = addDays(d, 1)) {
    const list = doneOn(dateKey(d)).filter(id => sportById(id));
    if (list.length) days++;
    sessions += list.length;
    list.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
  }
  return { counts, sessions, days };
}
function longestStreak(from, to) {
  let best = 0, cur = 0;
  for (let d = new Date(from); d <= to; d = addDays(d, 1)) {
    if (doneOn(dateKey(d)).length) { cur++; best = Math.max(best, cur); } else cur = 0;
  }
  return best;
}
function deltaHtml(now, prev) {
  const diff = now - prev;
  if (diff > 0) return `<small class="up">▲ ${diff} so với trước</small>`;
  if (diff < 0) return `<small class="down">▼ ${-diff} so với trước</small>`;
  return `<small>= kỳ trước</small>`;
}
function chipsHtml(list) {
  return list.map(id => sportById(id)).filter(Boolean)
    .map(s => `<span class="chip" style="--c:${s.color}">${s.icon} ${escapeHtml(s.name)}</span>`).join('');
}
function escapeHtml(t) { return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function renderReport() {
  const t = today();
  let from, to, prevFrom, prevTo, html = '';

  if (reportMode === 'week') {
    from = startOfWeek(reportAnchor); to = addDays(from, 6);
    prevFrom = addDays(from, -7); prevTo = addDays(from, -1);
    const thisWeek = +from === +startOfWeek(t);
    document.getElementById('periodName').textContent =
      thisWeek ? 'Tuần này' : +from === +startOfWeek(addDays(t, -7)) ? 'Tuần trước' : `Tuần ${fmt(from)}`;
    document.getElementById('periodSub').textContent = `${fmt(from)} – ${fmt(to)}/${to.getFullYear()}`;
    for (let i = 0; i < 7; i++) {
      const d = addDays(from, i), list = doneOn(dateKey(d));
      const cls = 'weekrow' + (+d === +t ? ' today' : '');
      html += `<button class="${cls}" data-date="${dateKey(d)}">
        <div class="wd"><b>${SHORT_WD[d.getDay()]}</b><small>${fmt(d)}</small></div>
        <div class="chips">${list.length ? chipsHtml(list) : `<span class="empty">${d > t ? '' : '—'}</span>`}</div>
      </button>`;
    }
    document.getElementById('nextPeriod').disabled = thisWeek;
  } else {
    from = new Date(reportAnchor.getFullYear(), reportAnchor.getMonth(), 1);
    to = new Date(from.getFullYear(), from.getMonth() + 1, 0);
    prevFrom = new Date(from.getFullYear(), from.getMonth() - 1, 1); prevTo = addDays(from, -1);
    const thisMonth = from.getFullYear() === t.getFullYear() && from.getMonth() === t.getMonth();
    document.getElementById('periodName').textContent = `Tháng ${from.getMonth() + 1}`;
    document.getElementById('periodSub').textContent = thisMonth ? `Tháng này · ${from.getFullYear()}` : `${from.getFullYear()}`;
    html = '<div class="cal">' + ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(h => `<div class="h">${h}</div>`).join('');
    const lead = (from.getDay() + 6) % 7;
    for (let i = 0; i < lead; i++) html += '<div></div>';
    for (let d = new Date(from); d <= to; d = addDays(d, 1)) {
      const list = doneOn(dateKey(d)).map(sportById).filter(Boolean);
      const cls = ['d', list.length ? 'has' : '', +d === +t ? 'today' : '', d > t ? 'future' : ''].join(' ');
      html += `<button class="${cls}" data-date="${dateKey(d)}" ${d > t ? 'disabled' : ''}>${d.getDate()}
        <span class="icons${list.length > 2 ? ' many' : ''}">${list.map(s => `<i>${s.icon}</i>`).join('')}</span></button>`;
    }
    html += '</div>';
    document.getElementById('nextPeriod').disabled = thisMonth;
  }

  const end = to > t ? t : to;
  const cur = rangeStats(from, end), prev = rangeStats(prevFrom, prevTo);
  const total = Math.round((to - from) / 86400000) + 1;
  document.getElementById('stats').innerHTML = `
    <div class="stat"><b>${cur.sessions}</b><small>buổi tập</small><br>${deltaHtml(cur.sessions, prev.sessions)}</div>
    <div class="stat"><b>${cur.days}<span style="font-size:15px;color:var(--muted)">/${total}</span></b><small>ngày có tập</small></div>
    <div class="stat"><b>🔥 ${longestStreak(from, end)}</b><small>chuỗi dài nhất</small></div>`;

  const view = document.getElementById('periodView');
  view.innerHTML = html;
  view.querySelectorAll('[data-date]').forEach(b => b.addEventListener('click', () => {
    const [y, m, d] = b.dataset.date.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    if (target > t) return;
    current = target; render(); showScreen('today');
  }));

  const visible = state.sports.filter(s => !s.hidden || cur.counts[s.id]);
  const max = Math.max(1, ...visible.map(s => cur.counts[s.id] || 0));
  document.getElementById('sportBars').innerHTML = visible.map(s => {
    const n = cur.counts[s.id] || 0;
    return `<div class="bar" style="--c:${s.color}"><span class="lbl">${s.icon} ${escapeHtml(s.name)}</span>
      <span class="track"><span class="fill" style="width:${(n / max) * 100}%"></span></span><span class="num">${n}</span></div>`;
  }).join('');
}

document.querySelectorAll('.seg-btn').forEach(b => b.addEventListener('click', () => {
  reportMode = b.dataset.mode;
  document.querySelectorAll('.seg-btn').forEach(x => x.classList.toggle('active', x === b));
  reportAnchor = today();
  renderReport();
}));
function shiftPeriod(n) {
  if (reportMode === 'week') reportAnchor = addDays(reportAnchor, 7 * n);
  else reportAnchor = new Date(reportAnchor.getFullYear(), reportAnchor.getMonth() + n, 1);
  if (reportAnchor > today()) reportAnchor = today();
  renderReport();
}
document.getElementById('prevPeriod').addEventListener('click', () => shiftPeriod(-1));
document.getElementById('nextPeriod').addEventListener('click', () => shiftPeriod(1));

let touchX2 = null;
const reportScreen = document.getElementById('screen-report');
reportScreen.addEventListener('touchstart', e => { touchX2 = e.touches[0].clientX; }, { passive: true });
reportScreen.addEventListener('touchend', e => {
  if (touchX2 === null) return;
  const dx = e.changedTouches[0].clientX - touchX2; touchX2 = null;
  if (Math.abs(dx) < 60) return;
  if (dx > 0) shiftPeriod(-1);
  else if (!document.getElementById('nextPeriod').disabled) shiftPeriod(1);
});

function showScreen(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.screen === name));
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
  document.getElementById('gearBtn').classList.toggle('active', name === 'settings');
  if (name === 'report') renderReport();
  document.querySelector('main').scrollTop = 0;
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

document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => showScreen(tab.dataset.screen)));
document.getElementById('gearBtn').addEventListener('click', () => {
  const open = document.getElementById('screen-settings').classList.contains('active');
  showScreen(open ? 'today' : 'settings');
});

// Sang ngày mới khi app mở qua đêm
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { render(); if (document.getElementById('screen-report').classList.contains('active')) renderReport(); }
});

applyTheme();
render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
