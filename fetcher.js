// =============================================
// 🔍 山・観光地データ自動取得ヘルパー
// =============================================

// ── モーダル制御 ──────────────────────────────
function openAddModal() {
  document.getElementById('add-modal').classList.add('open');
  document.getElementById('modal-form').style.display = 'none';
  document.getElementById('modal-loading').style.display = 'none';
  document.getElementById('modal-error').style.display = 'none';
  document.getElementById('search-input').value = '';
  setTimeout(() => document.getElementById('search-input').focus(), 50);
}

function closeAddModal() {
  document.getElementById('add-modal').classList.remove('open');
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAddModal();
});

// ── 検索 ─────────────────────────────────────
async function searchMountain() {
  const name = document.getElementById('search-input').value.trim();
  if (!name) return;

  document.getElementById('modal-loading').style.display = 'flex';
  document.getElementById('modal-form').style.display = 'none';
  document.getElementById('modal-error').style.display = 'none';

  try {
    const data = await fetchMountainData(name);
    fillForm(data);
  } catch (err) {
    console.warn('fetch error:', err);
    document.getElementById('modal-error').style.display = 'block';
    fillForm({ name });
  } finally {
    document.getElementById('modal-loading').style.display = 'none';
    document.getElementById('modal-form').style.display = 'block';
  }
}

// ── データ取得 ────────────────────────────────
async function fetchMountainData(name) {
  const encoded = encodeURIComponent(name);
  let wikiData = null;

  // 1. Wikipedia サマリー直接取得
  const wikiRes = await fetch(
    `https://ja.wikipedia.org/api/rest_v1/page/summary/${encoded}`
  ).catch(() => null);

  if (wikiRes?.ok) {
    const d = await wikiRes.json();
    if (d.type !== 'disambiguation') wikiData = d;
  }

  // 2. 直接取得できなかった場合は検索
  if (!wikiData) {
    const searchRes = await fetch(
      `https://ja.wikipedia.org/w/api.php?action=opensearch&search=${encoded}&limit=1&format=json&origin=*`
    ).catch(() => null);

    if (searchRes?.ok) {
      const [, titles] = await searchRes.json();
      if (titles.length > 0) {
        const res2 = await fetch(
          `https://ja.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titles[0])}`
        ).catch(() => null);
        if (res2?.ok) wikiData = await res2.json();
      }
    }
  }

  // 3. 座標: Wikipedia の geo-tag 優先 → Nominatim にフォールバック
  let lat = wikiData?.coordinates?.lat ?? null;
  let lng = wikiData?.coordinates?.lon ?? null;

  if (lat == null || lng == null) {
    const nomRes = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encoded}&format=json&limit=1&accept-language=ja`
    ).catch(() => null);

    if (nomRes?.ok) {
      const results = await nomRes.json();
      if (results.length > 0) {
        lat = parseFloat(results[0].lat);
        lng = parseFloat(results[0].lon);
      }
    }
  }

  const extract = wikiData?.extract || '';

  return {
    name:        wikiData?.title || name,
    description: extract.split('\n')[0] || '',
    lat,
    lng,
    elevation:   parseElevation(extract),
    prefecture:  parsePrefecture(extract),
    tags:        detectTags(extract),
  };
}

// ── パーサー ──────────────────────────────────
function parseElevation(text) {
  // "標高 3,776 m" / "標高3776m" / "標高は3776メートル"
  const m = text.match(/標高\s*[：:は]?\s*([\d,]+(?:\.\d+)?)\s*(?:m|メートル)/);
  if (m) return parseInt(m[1].replace(/,/g, ''), 10);
  // "3,776 mの火山" など補助パターン
  const m2 = text.match(/([\d,]{3,})\s*m(?:の高峰|の山|の山岳|に位置|の活火山|の火山)/);
  if (m2) return parseInt(m2[1].replace(/,/g, ''), 10);
  return null;
}

function parsePrefecture(text) {
  // "静岡県と山梨県にまたがる" / "山梨県南アルプス市にある" / "東京都八王子市"
  const m = text.match(
    /((?:[^\s,、。「」（）\d]+?[都道府県])(?:[と・][^\s,、。「」（）\d]+?[都道府県])*)/
  );
  if (!m) return '';
  return m[1].replace(/と/g, '・'); // 「と」区切りを「・」に統一
}

function detectTags(text) {
  const rules = [
    [/百名山/,               '百名山'],
    [/二百名山/,             '二百名山'],
    [/活火山|火山/,          '火山'],
    [/北アルプス|飛騨山脈/,  '北アルプス'],
    [/南アルプス|赤石山脈/,  '南アルプス'],
    [/中央アルプス|木曽山脈/, '中央アルプス'],
    [/八ヶ岳/,               '八ヶ岳'],
    [/奥秩父/,               '奥秩父'],
    [/丹沢/,                 '丹沢'],
    [/世界遺産/,             '世界遺産'],
    [/国立公園/,             '国立公園'],
    [/温泉/,                 '温泉'],
    [/御来光/,               '御来光'],
  ];
  return rules.filter(([re]) => re.test(text)).map(([, tag]) => tag);
}

// ── フォーム操作 ──────────────────────────────
function fillForm(data) {
  const today = new Date().toISOString().slice(0, 10);
  document.getElementById('f-name').value        = data.name        || '';
  document.getElementById('f-prefecture').value  = data.prefecture  || '';
  document.getElementById('f-elevation').value   = data.elevation   ?? '';
  document.getElementById('f-distance').value    = '';
  document.getElementById('f-difficulty').value  = 3;
  document.getElementById('f-lat').value         = data.lat  != null ? Number(data.lat).toFixed(4)  : '';
  document.getElementById('f-lng').value         = data.lng  != null ? Number(data.lng).toFixed(4)  : '';
  document.getElementById('f-date').value        = today;
  document.getElementById('f-status').value      = 'planned';
  document.getElementById('f-description').value = data.description || '';
  document.getElementById('f-tags').value        = (data.tags || []).join('、');
  updateSnippet();
}

function updateSnippet() {
  const tags = document.getElementById('f-tags').value
    .split(/[,、，]/)
    .map(t => t.trim())
    .filter(Boolean);

  const newId = Math.max(...mountains.map(m => m.id), 0) + 1;

  const obj = {
    id:          newId,
    name:        document.getElementById('f-name').value        || '',
    prefecture:  document.getElementById('f-prefecture').value  || '',
    elevation:   Number(document.getElementById('f-elevation').value) || 0,
    distance:    Number(document.getElementById('f-distance').value)  || 0,
    date:        document.getElementById('f-date').value        || '',
    status:      document.getElementById('f-status').value      || 'planned',
    lat:         parseFloat(document.getElementById('f-lat').value)   || 0,
    lng:         parseFloat(document.getElementById('f-lng').value)   || 0,
    description: document.getElementById('f-description').value || '',
    photos:      [],
    difficulty:  Number(document.getElementById('f-difficulty').value) || 3,
    tags,
  };

  const desc = obj.description.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

  const snippet =
`  {
    id: ${obj.id},
    name: "${obj.name}",
    prefecture: "${obj.prefecture}",
    elevation: ${obj.elevation},       // 標高（m）
    distance: ${obj.distance},          // 往復距離（km）
    date: "${obj.date}",
    status: "${obj.status}",
    lat: ${obj.lat},
    lng: ${obj.lng},
    description: "${desc}",
    photos: [],
    difficulty: ${obj.difficulty},     // 難易度 1-5
    tags: ${JSON.stringify(tags)}
  },`;

  document.getElementById('modal-snippet').textContent = snippet;
  return obj;
}

async function copySnippet() {
  const text = document.getElementById('modal-snippet').textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // フォールバック（古いブラウザ向け）
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
  const btn = document.querySelector('.copy-btn');
  btn.textContent = '✓ コピー完了';
  btn.style.background = 'rgba(82,183,136,0.35)';
  setTimeout(() => {
    btn.textContent = 'コピー';
    btn.style.background = '';
  }, 2000);
}

function addToMap() {
  const obj = updateSnippet();
  if (!obj.name)       { alert('山名・スポット名を入力してください'); return; }
  if (!obj.lat || !obj.lng) { alert('緯度・経度を入力してください'); return; }

  mountains.push(obj);
  saveMountains(); // 追加後に自動保存
  addMarker(obj);
  renderList();
  initStats();
  closeAddModal();
  openPanel(obj.id, true);
}
