// =============================================
// 🏔️ Hiking Journal — App Logic
// =============================================

let map, selectedId = null;
const markers = {};

const STORAGE_KEY = 'hiking-journal-mountains';

// ── 永続化 ───────────────────────────────────
function saveMountains() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(mountains));
}

function loadMountains() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return; // 初回はdata.jsのデータをそのまま使う
  try {
    const parsed = JSON.parse(saved);
    mountains.length = 0;
    parsed.forEach(m => mountains.push(m));
  } catch (e) {
    console.warn('保存データの読み込みに失敗しました。data.js のデータを使用します。', e);
  }
}

// ── Init ────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadMountains(); // localStorage があれば上書き
  initStats();
  initMap();
  initSidebar();
});

// ── Stats ────────────────────────────────────
function initStats() {
  document.getElementById('stat-climbed').textContent = stats.climbed;
  document.getElementById('stat-elevation').textContent =
    stats.totalElevation >= 1000
      ? (stats.totalElevation / 1000).toFixed(1) + 'k'
      : stats.totalElevation;
  document.getElementById('stat-distance').textContent = stats.totalDistance;
  document.getElementById('stat-planned').textContent = stats.planned;
}

// ── Map ──────────────────────────────────────
function initMap() {
  map = L.map('map', {
    center: [36.5, 137.5],
    zoom: 6,
    zoomControl: false,
  });

  // OpenStreetMap tiles
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 18,
  }).addTo(map);

  // Custom zoom control position
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  // Add markers
  mountains.forEach(m => addMarker(m));

  // Close panel on map click
  map.on('click', () => closePanel());
}

function addMarker(m) {
  const isClimbed = m.status === 'climbed';

  const icon = L.divIcon({
    className: 'custom-marker',
    html: `<div class="marker-${isClimbed ? 'climbed' : 'planned'}">
             <div class="marker-inner"></div>
           </div>`,
    iconSize: isClimbed ? [36, 36] : [30, 30],
    iconAnchor: isClimbed ? [18, 36] : [15, 30],
    popupAnchor: [0, -36],
  });

  const marker = L.marker([m.lat, m.lng], { icon })
    .addTo(map)
    .on('click', (e) => {
      L.DomEvent.stopPropagation(e);
      openPanel(m.id);
    });

  // Tooltip on hover
  marker.bindTooltip(`
    <strong>${m.name}</strong><br>
    <span style="font-size:11px;color:#666">${m.elevation.toLocaleString()}m · ${m.prefecture}</span>
  `, { direction: 'top', offset: [0, -30] });

  markers[m.id] = marker;
}

// ── Sidebar ───────────────────────────────────
let currentFilter = 'all';

function initSidebar() {
  renderList();

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderList();
    });
  });
}

function renderList() {
  const list = document.getElementById('mountain-list');
  list.innerHTML = '';

  const filtered = mountains.filter(m => {
    if (currentFilter === 'all') return true;
    return m.status === currentFilter;
  });

  // Sort: climbed first, then by elevation desc
  filtered.sort((a, b) => {
    if (a.status !== b.status) return a.status === 'climbed' ? -1 : 1;
    return b.elevation - a.elevation;
  });

  filtered.forEach(m => {
    const item = document.createElement('div');
    item.className = `mountain-item ${m.status} ${selectedId === m.id ? 'active' : ''}`;
    item.dataset.id = m.id;

    const emoji = getEmojiForMountain(m);
    const diffStars = '★'.repeat(m.difficulty) + '☆'.repeat(5 - m.difficulty);

    item.innerHTML = `
      <div class="item-icon">${emoji}</div>
      <div class="item-info">
        <div class="item-name">${m.name}</div>
        <div class="item-meta">${m.elevation.toLocaleString()}m · ${m.prefecture}</div>
        <div class="item-meta" style="color:#c8a060;font-size:10px">${diffStars}</div>
      </div>
      <span class="item-badge badge-${m.status}">${m.status === 'climbed' ? '✓ 登頂' : '目標'}</span>
    `;

    item.addEventListener('click', () => openPanel(m.id, true));
    list.appendChild(item);
  });
}

function getEmojiForMountain(m) {
  if (m.status === 'planned') return '📍';
  if (m.elevation >= 3000) return '🏔️';
  if (m.elevation >= 2000) return '⛰️';
  return '🌄';
}

// ── Detail Panel ──────────────────────────────
function openPanel(id, flyTo = false) {
  const m = mountains.find(m => m.id === id);
  if (!m) return;

  // アクティブ状態だけ更新（リスト全再描画を避ける）
  if (selectedId !== id) {
    document.querySelectorAll('.mountain-item').forEach(el => {
      el.classList.toggle('active', Number(el.dataset.id) === id);
    });
    selectedId = id;
  }

  // Fly to marker
  if (flyTo) {
    map.flyTo([m.lat, m.lng], Math.max(map.getZoom(), 10), { duration: 1 });
  } else {
    map.panTo([m.lat, m.lng]);
  }

  // Build panel content
  const panel = document.getElementById('detail-panel');

  // Photo header
  const photoArea = document.getElementById('panel-photo-area');
  if (m.photos && m.photos.length > 0) {
    photoArea.innerHTML = `
      <img src="photos/${m.photos[0]}" alt="${m.name}" style="width:100%;height:220px;object-fit:cover;">
      ${m.photos.length > 1 ? `<div class="photo-count">📷 ${m.photos.length}</div>` : ''}
    `;
  } else {
    const elev = m.elevation;
    const emoji = elev >= 3000 ? '🏔️' : elev >= 2000 ? '⛰️' : '🌄';
    photoArea.innerHTML = `
      <div class="no-photo">
        <span style="font-size:72px;filter:drop-shadow(0 4px 12px rgba(0,0,0,0.3))">${emoji}</span>
        <span style="font-size:11px;color:rgba(255,255,255,0.5);margin-top:8px">写真を追加しましょう</span>
      </div>
    `;
  }

  // Status badge
  const statusEl = document.getElementById('panel-status');
  statusEl.className = `panel-status ${m.status === 'climbed' ? 'status-climbed' : 'status-planned'}`;
  statusEl.innerHTML = m.status === 'climbed' ? '✅ 登頂済み' : '📍 目標の山';

  // Name & prefecture
  document.getElementById('panel-name').textContent = m.name;
  document.getElementById('panel-prefecture').textContent = `📍 ${m.prefecture}`;

  // Data cards
  document.getElementById('panel-elevation').textContent = m.elevation.toLocaleString();
  document.getElementById('panel-distance').textContent = m.distance;
  document.getElementById('panel-difficulty-val').textContent = m.difficulty + '/5';

  // Difficulty stars
  document.getElementById('panel-stars').textContent =
    '★'.repeat(m.difficulty) + '☆'.repeat(5 - m.difficulty);

  // Date
  const dateEl = document.getElementById('panel-date');
  dateEl.innerHTML = `📅 ${m.status === 'climbed' ? '登頂日' : '予定日'}：${formatDate(m.date)}`;
  dateEl.style.display = 'flex';

  // Description
  document.getElementById('panel-desc').textContent = m.description || '（まだ記録がありません）';

  // Tags
  const tagsEl = document.getElementById('panel-tags');
  tagsEl.innerHTML = (m.tags || []).map(t => `<span class="tag">#${t}</span>`).join('');

  // Photo gallery
  const galleryEl = document.getElementById('panel-gallery');
  if (m.photos && m.photos.length > 1) {
    galleryEl.innerHTML = m.photos
      .slice(1)
      .map(p => `<img src="photos/${p}" alt="${m.name}">`)
      .join('');
    galleryEl.style.display = 'flex';
  } else {
    galleryEl.innerHTML = '';
    galleryEl.style.display = 'none';
  }

  panel.classList.add('open');
}

function closePanel() {
  cancelDelete(); // 確認ダイアログが出ていたら閉じる
  document.getElementById('detail-panel').classList.remove('open');
  selectedId = null;
  document.querySelectorAll('.mountain-item').forEach(el => el.classList.remove('active'));
}

// ── Delete ────────────────────────────────────
function confirmDelete() {
  document.getElementById('delete-confirm').classList.add('visible');
}

function cancelDelete() {
  document.getElementById('delete-confirm').classList.remove('visible');
}

function executeDelete() {
  if (selectedId === null) return;

  // 配列から削除
  const idx = mountains.findIndex(m => m.id === selectedId);
  if (idx !== -1) mountains.splice(idx, 1);

  // マーカーを地図から削除
  if (markers[selectedId]) {
    markers[selectedId].remove();
    delete markers[selectedId];
  }

  saveMountains(); // 削除後に自動保存
  closePanel();
  renderList();
  initStats();
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [y, mo, d] = dateStr.split('-').map(Number);
  return `${y}年${mo}月${d}日`;
}
