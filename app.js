'use strict';

const STORE_KEY = 'sport-assistant-v1';

const DEFAULT_SPORTS = [
  { id: 'gym',       name: 'Gym',              icon: '🏋️', color: '#F97316', hidden: false },
  { id: 'vltl',      name: 'Vật lý trị liệu',  icon: '🩺', color: '#14B8A6', hidden: false },
  { id: 'caulong',   name: 'Cầu lông',         icon: '🏸', color: '#8B5CF6', hidden: false },
  { id: 'bongda',    name: 'Bóng đá',          icon: '⚽', color: '#22C55E', hidden: false },
];

// 5 bảng màu thể thao có họa tiết (Trung chọn)
const THEMES = [
  { id: 'neon', name: 'Neon tốc độ', desc: 'Nền đêm, vạch chéo xanh chanh', primary: '#A3E635', onPrimary: '#0B0F19', bar: '#0B0F19',
    bg: '#0B0F19', card: '#131B2B', line: '#22304A', text: '#F1F5F9', muted: '#8DA0BC',
    bgpat: 'repeating-linear-gradient(115deg,transparent 0 46px,rgba(163,230,53,.06) 46px 48px,transparent 48px 92px,rgba(34,211,238,.05) 92px 93px)',
    hero: 'repeating-linear-gradient(115deg,#0B0F19 0 18px,#A3E635 18px 22px,#0B0F19 22px 40px,#22D3EE 40px 42px)' },
  { id: 'fire', name: 'Lửa thi đấu', desc: 'Nền kem ấm, đỏ cam rực', primary: '#EA580C', onPrimary: '#FFFFFF', bar: '#DC2626',
    bg: '#FFF3EA', card: '#FFFFFF', line: '#FBD5BC', text: '#3B1206', muted: '#A1532E',
    bgpat: 'linear-gradient(135deg,rgba(234,88,12,.06) 25%,transparent 25%) 0 0/36px 36px,linear-gradient(225deg,rgba(234,88,12,.06) 25%,transparent 25%) 0 0/36px 36px',
    hero: 'linear-gradient(135deg,rgba(255,255,255,.18) 25%,transparent 25%) 0 0/28px 28px,linear-gradient(225deg,rgba(255,255,255,.18) 25%,transparent 25%) 0 0/28px 28px,linear-gradient(90deg,#DC2626,#F97316)' },
  { id: 'ocean', name: 'Đại dương', desc: 'Nền xanh nước mát, sóng nhẹ', primary: '#0284C7', onPrimary: '#FFFFFF', bar: '#075985',
    bg: '#E9F8FD', card: '#FFFFFF', line: '#BDE6F6', text: '#0B3B5A', muted: '#3D7EA6',
    bgpat: 'radial-gradient(circle at 50% 120%,transparent 20px,rgba(2,132,199,.08) 21px 23px,transparent 24px) 0 0/52px 26px',
    hero: 'radial-gradient(circle at 50% 120%,transparent 14px,rgba(255,255,255,.35) 15px 17px,transparent 18px) 0 0/36px 18px,linear-gradient(180deg,#0284C7,#075985)' },
  { id: 'steel', name: 'Thép phòng gym', desc: 'Xám thép vân carbon, nhấn cam', primary: '#F97316', onPrimary: '#FFFFFF', bar: '#1E293B',
    bg: '#151C28', card: '#1F2937', line: '#334155', text: '#E5E7EB', muted: '#94A3B8',
    bgpat: 'linear-gradient(45deg,rgba(255,255,255,.025) 25%,transparent 25%,transparent 75%,rgba(255,255,255,.025) 75%) 0 0/14px 14px,linear-gradient(45deg,rgba(255,255,255,.025) 25%,transparent 25%,transparent 75%,rgba(255,255,255,.025) 75%) 7px 7px/14px 14px',
    hero: 'linear-gradient(45deg,#273449 25%,transparent 25%,transparent 75%,#273449 75%) 0 0/12px 12px,linear-gradient(45deg,#273449 25%,transparent 25%,transparent 75%,#273449 75%) 6px 6px/12px 12px,#1E293B' },
  { id: 'gold', name: 'Vàng vô địch', desc: 'Đen sang trọng, vàng huy chương', primary: '#EAB308', onPrimary: '#111111', bar: '#0C0A05',
    bg: '#0C0A05', card: '#1A160B', line: '#3A3016', text: '#FDF6D8', muted: '#B8A46A',
    bgpat: 'linear-gradient(45deg,transparent 46%,rgba(234,179,8,.07) 46% 54%,transparent 54%) 0 0/40px 40px,linear-gradient(-45deg,transparent 46%,rgba(234,179,8,.07) 46% 54%,transparent 54%) 0 0/40px 40px',
    hero: 'linear-gradient(45deg,transparent 40%,rgba(250,204,21,.35) 40% 60%,transparent 60%) 0 0/22px 22px,linear-gradient(-45deg,transparent 40%,rgba(250,204,21,.35) 40% 60%,transparent 60%) 0 0/22px 22px,linear-gradient(135deg,#111827,#3f2f05)' },
];
const SPORT_ICONS = ['🏋️','🩺','🏸','⚽','🏃','🚴','🏊','🧘','🎾','🏓','🏀','🏐','🥊','🥋','⛳','🤸','🧗','⛹️','🏒','🥾','🛹','🏄','🚣','💪'];
const SPORT_COLORS = ['#F97316','#14B8A6','#8B5CF6','#22C55E','#3B82F6','#EF4444','#EAB308','#EC4899','#06B6D4','#84CC16','#6366F1','#64748B','#A855F7','#F43F5E','#0EA5E9','#D97706'];

// ---------- Lưu trữ ----------
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.sports) && s.log) {
        // Bản cũ lưu mảng môn → chuyển sang dạng đếm số buổi {môn: số buổi}
        Object.keys(s.log).forEach(k => {
          if (Array.isArray(s.log[k])) {
            const o = {}; s.log[k].forEach(id => { o[id] = (o[id] || 0) + 1; }); s.log[k] = o;
          }
        });
        return s;
      }
    }
  } catch (e) { /* bỏ qua, dùng mặc định */ }
  return { sports: DEFAULT_SPORTS.map(s => ({ ...s })), log: {}, theme: 'neon' };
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
// Số buổi từng môn trong ngày: {gym: 1, caulong: 2}
function countsOn(key) { return state.log[key] || {}; }
// Danh sách môn đã tập trong ngày (theo thứ tự môn)
function doneOn(key) { const c = countsOn(key); return state.sports.map(s => s.id).filter(id => c[id] > 0); }

function changeCount(sportId, delta) {
  const key = dateKey(current);
  const c = { ...countsOn(key) };
  const n = Math.max(0, Math.min(9, (c[sportId] || 0) + delta));
  if (n) c[sportId] = n; else delete c[sportId];
  if (Object.keys(c).length) state.log[key] = c; else delete state.log[key];
  saveState();
  if (navigator.vibrate) navigator.vibrate(delta > 0 ? 15 : [10, 40, 10]);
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
function currentTheme() { return THEMES.find(t => t.id === state.theme) || THEMES[0]; }
function applyTheme() {
  const t = currentTheme(), r = document.documentElement.style;
  r.setProperty('--primary', t.primary);
  r.setProperty('--on-primary', t.onPrimary);
  r.setProperty('--hero', t.hero);
  ['bg', 'card', 'line', 'text', 'muted', 'bgpat'].forEach(k => r.setProperty('--' + k, t[k]));
  document.documentElement.style.colorScheme = ['fire', 'ocean'].includes(t.id) ? 'light' : 'dark';
  document.querySelector('meta[name=theme-color]').setAttribute('content', t.bar);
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

  const counts = countsOn(key);
  const grid = document.getElementById('sportGrid');
  grid.innerHTML = '';
  state.sports.filter(s => !s.hidden || counts[s.id]).forEach(s => {
    const n = counts[s.id] || 0;
    const b = document.createElement('div');
    b.className = 'sport' + (n ? ' done' : '');
    b.setAttribute('role', 'button');
    b.style.setProperty('--c', s.color);
    b.setAttribute('aria-label', `${s.name}: ${n} buổi`);
    b.innerHTML = `<span class="check">${n === 1 ? '✓' : n > 1 ? '×' + n : ''}</span>
                   <span class="icon">${s.icon}</span>
                   <span class="name"></span>
                   ${n ? '<button class="minus" aria-label="Bớt một buổi">−</button>' : ''}`;
    b.querySelector('.name').textContent = s.name;
    // Chạm: thêm 1 buổi. Giữ lâu hoặc nút −: bớt 1 buổi.
    let pressTimer = null, longPressed = false;
    b.addEventListener('pointerdown', e => {
      if (e.target.closest('.minus')) return;
      longPressed = false;
      pressTimer = setTimeout(() => { longPressed = true; if (n) changeCount(s.id, -1); }, 550);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => clearTimeout(pressTimer)));
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('click', e => {
      if (e.target.closest('.minus')) { changeCount(s.id, -1); return; }
      if (longPressed) return;
      changeCount(s.id, +1);
    });
    grid.appendChild(b);
  });

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const kinds = doneOn(key).length;
  document.getElementById('daySummary').textContent =
    total === 0 ? 'Chạm vào môn bạn đã tập' :
    total === kinds ? `Đã tập ${kinds} môn 💪` : `Đã tập ${total} buổi, ${kinds} môn 💪`;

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
    const c = countsOn(dateKey(d)); let any = false;
    Object.keys(c).forEach(id => {
      if (!sportById(id) || !(c[id] > 0)) return;
      any = true; sessions += c[id]; counts[id] = (counts[id] || 0) + c[id];
    });
    if (any) days++;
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
  return `<small>bằng kỳ trước</small>`;
}
function chipsHtml(key) {
  const c = countsOn(key);
  return doneOn(key).map(id => sportById(id)).filter(Boolean)
    .map(s => `<span class="chip" style="--c:${s.color}">${s.icon} ${escapeHtml(s.name)}${c[s.id] > 1 ? ` <b>×${c[s.id]}</b>` : ''}</span>`).join('');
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
        <div class="chips">${list.length ? chipsHtml(dateKey(d)) : `<span class="empty">${d > t ? '' : '—'}</span>`}</div>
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
      const c = countsOn(dateKey(d));
      const list = doneOn(dateKey(d)).map(sportById).filter(Boolean);
      const cls = ['d', list.length ? 'has' : '', +d === +t ? 'today' : '', d > t ? 'future' : ''].join(' ');
      html += `<button class="${cls}" data-date="${dateKey(d)}" ${d > t ? 'disabled' : ''}>${d.getDate()}
        <span class="icons${list.length > 2 ? ' many' : ''}">${list.map(s => `<i>${s.icon}${c[s.id] > 1 ? `<sup>${c[s.id]}</sup>` : ''}</i>`).join('')}</span></button>`;
    }
    html += '</div>';
    document.getElementById('nextPeriod').disabled = thisMonth;
  }

  const end = to > t ? t : to;
  // So với cùng số ngày của kỳ trước (tuần/tháng đang dở thì so cho công bằng)
  const elapsed = Math.round((end - from) / 86400000);
  const prevEnd = addDays(prevFrom, elapsed) < prevTo ? addDays(prevFrom, elapsed) : prevTo;
  const cur = rangeStats(from, end), prev = rangeStats(prevFrom, prevEnd);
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
  if (name === 'settings') renderSettings();
  document.querySelector('main').scrollTop = 0;
}


// ---------- Cài đặt ----------
function renderSettings() {
  document.getElementById('themeList').innerHTML = THEMES.map(t => `
    <button class="theme${t.id === currentTheme().id ? ' active' : ''}" data-theme="${t.id}">
      <span class="sw" style="background:${t.hero}"></span>
      <span><b>${t.name}</b><small>${t.desc}</small></span>
      <span class="tick">${t.id === currentTheme().id ? '✓' : ''}</span>
    </button>`).join('');
  document.querySelectorAll('.theme').forEach(b => b.addEventListener('click', () => {
    state.theme = b.dataset.theme; saveState(); applyTheme(); renderSettings();
  }));

  document.getElementById('sportList').innerHTML = state.sports.map((s, i) => `
    <button class="srow${s.hidden ? ' off' : ''}" data-i="${i}" style="--c:${s.color}">
      <span class="ic">${s.icon}</span>
      <span class="nm">${escapeHtml(s.name)}${s.hidden ? ' <span class="tag">· đang ẩn</span>' : ''}</span>
      <span class="edit">✏️</span>
    </button>`).join('');
  document.querySelectorAll('.srow').forEach(b => b.addEventListener('click', () => openSportDialog(+b.dataset.i)));

  const days = Object.keys(state.log).length;
  const sessions = Object.values(state.log).reduce((a, c) => a + Object.values(c).reduce((x, y) => x + y, 0), 0);
  document.getElementById('dataInfo').textContent = days
    ? `Đang lưu ${sessions} buổi tập trong ${days} ngày.` : 'Chưa có dữ liệu tập.';
}

let editIndex = -1, pickIcon = '', pickColor = '';
function openSportDialog(i) {
  editIndex = i;
  const s = i >= 0 ? state.sports[i] : null;
  // Môn mới: gợi ý icon và màu chưa dùng để các môn dễ phân biệt
  pickIcon = s ? s.icon : (SPORT_ICONS.find(ic => !state.sports.some(x => x.icon === ic)) || SPORT_ICONS[4]);
  pickColor = s ? s.color : (SPORT_COLORS.find(c => !state.sports.some(x => x.color === c)) || SPORT_COLORS[4]);
  document.getElementById('dlgTitle').textContent = s ? 'Sửa môn' : 'Thêm môn';
  document.getElementById('sportName').value = s ? s.name : '';
  const hideBtn = document.getElementById('hideSport');
  hideBtn.hidden = !s;
  if (s) hideBtn.textContent = s.hidden ? 'Hiện lại' : 'Ẩn môn';
  drawPickers();
  document.getElementById('sportDialog').showModal();
}
function drawPickers() {
  const icons = SPORT_ICONS.includes(pickIcon) ? SPORT_ICONS : [pickIcon, ...SPORT_ICONS];
  document.getElementById('iconPick').innerHTML = icons.map(ic =>
    `<button type="button" class="${ic === pickIcon ? 'sel' : ''}" data-v="${ic}">${ic}</button>`).join('');
  document.getElementById('colorPick').innerHTML = SPORT_COLORS.map(c =>
    `<button type="button" class="${c === pickColor ? 'sel' : ''}" data-v="${c}" style="--c:${c}" aria-label="${c}"></button>`).join('');
  document.querySelectorAll('#iconPick button').forEach(b => b.addEventListener('click', () => { pickIcon = b.dataset.v; drawPickers(); }));
  document.querySelectorAll('#colorPick button').forEach(b => b.addEventListener('click', () => { pickColor = b.dataset.v; drawPickers(); }));
}
document.getElementById('addSport').addEventListener('click', () => openSportDialog(-1));
document.getElementById('cancelSport').addEventListener('click', () => document.getElementById('sportDialog').close());
document.getElementById('hideSport').addEventListener('click', () => {
  const s = state.sports[editIndex]; if (!s) return;
  s.hidden = !s.hidden; saveState();
  document.getElementById('sportDialog').close(); renderSettings(); render();
});
document.getElementById('sportForm').addEventListener('submit', () => {
  const name = document.getElementById('sportName').value.trim();
  if (!name) return;
  if (editIndex >= 0) {
    // Đổi tên/icon/màu: dữ liệu cũ gắn theo mã môn nên tự cập nhật ở mọi nơi
    Object.assign(state.sports[editIndex], { name, icon: pickIcon, color: pickColor });
  } else {
    state.sports.push({ id: 's' + Date.now().toString(36), name, icon: pickIcon, color: pickColor, hidden: false });
  }
  saveState(); renderSettings(); render();
});

// Sao lưu / khôi phục
document.getElementById('exportBtn').addEventListener('click', () => {
  const data = JSON.stringify({ app: 'sport-assistant', version: 1, exportedAt: new Date().toISOString(), ...state }, null, 2);
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = `sport-assistant-${dateKey(today())}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
});
document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
document.getElementById('importFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!d || !Array.isArray(d.sports) || typeof d.log !== 'object') throw new Error('sai định dạng');
    const days = Object.keys(d.log).length;
    if (!confirm(`Khôi phục ${days} ngày tập từ file này? Dữ liệu hiện tại trên máy sẽ được thay thế.`)) return;
    state.sports = d.sports; state.log = d.log; state.theme = d.theme || state.theme;
    saveState();
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    location.reload();
  } catch (err) {
    alert('File không hợp lệ. Hãy chọn file .json được sao lưu từ Sport Assistant.');
  }
});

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

// Tự cập nhật bản mới: kiểm tra mỗi lần mở app, có bản mới thì tải lại 1 lần
if ('serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
  });
}
