// =============================================
// 🏔️ 登山記録 — ここで山を追加・編集してください
// =============================================

const mountains = [
  {
    id: 1,
    name: "富士山（山中湖）",
    prefecture: "静岡・山梨県",
    elevation: 3776,       // 標高（m）
    distance: 14,          // 往復距離（km）
    date: "2024-08-01",
    status: "climbed",     // "climbed" = 登頂済み / "planned" = 計画中
    lat: 35.4033,          // 山中湖（訪問拠点）
    lng: 138.8629,
    description: "山中湖側から挑戦した日本最高峰。登りごたえ十分だったけど、山頂に立ったときの達成感は格別だった。",
    photos: [],
    difficulty: 4,         // 難易度 1-5
    tags: ["百名山", "火山", "山中湖", "御来光"]
  },
  {
    id: 2,
    name: "再度山",
    prefecture: "兵庫県",
    elevation: 470,
    distance: 5,
    date: "2024-11-01",
    status: "climbed",
    lat: 34.7054,
    lng: 135.1736,
    description: "神戸・再度公園からのハイキング。市街地や大阪湾を見下ろす眺めが気持ちよかった。",
    photos: [],
    difficulty: 1,
    tags: ["神戸", "再度公園", "初心者向け", "関西"]
  },
  {
    id: 3,
    name: "阿蘇山",
    prefecture: "熊本県",
    elevation: 1506,
    distance: 8,
    date: "2025-04-01",
    status: "climbed",
    lat: 32.8841,
    lng: 131.1043,
    description: "世界最大級のカルデラを誇る阿蘇山周辺を巡った。噴煙を上げる中岳の迫力に圧倒された。春の阿蘇は絶景。",
    photos: [],
    difficulty: 2,
    tags: ["百名山", "火山", "九州", "カルデラ"]
  },
  {
    id: 4,
    name: "鋸山",
    prefecture: "千葉県",
    elevation: 329,
    distance: 6,
    date: "2025-09-01",
    status: "climbed",
    lat: 35.1459,
    lng: 139.8311,
    description: "千葉の低山ながら個性あふれる名所。断崖絶壁の「地獄のぞき」からの眺めはスリル満点だった！",
    photos: [],
    difficulty: 2,
    tags: ["千葉", "地獄のぞき", "日本寺", "関東"]
  },
  {
    id: 5,
    name: "筑波山",
    prefecture: "茨城県",
    elevation: 877,
    distance: 9,
    date: "2025-10-01",
    status: "climbed",
    lat: 36.2253,
    lng: 140.1066,
    description: "つくば市にそびえる百名山。男体山と女体山の二峰を縦走。関東平野を一望できる大パノラマが最高だった。",
    photos: [],
    difficulty: 2,
    tags: ["百名山", "茨城", "展望", "関東"]
  },
  {
    id: 6,
    name: "御岳山",
    prefecture: "東京都",
    elevation: 929,
    distance: 8,
    date: "2025-10-15",
    status: "climbed",
    lat: 35.7974,
    lng: 139.1517,
    description: "奥多摩町エリアでハイキング。澄んだ空気と秋の山歩きが気持ちよかった。武蔵御嶽神社も印象的。",
    photos: [],
    difficulty: 2,
    tags: ["奥多摩", "東京", "日帰り", "紅葉"]
  },
  {
    id: 7,
    name: "大山",
    prefecture: "神奈川県",
    elevation: 1252,
    distance: 8,
    date: "2025-11-01",
    status: "climbed",
    lat: 35.4369,
    lng: 139.2227,
    description: "神奈川を代表する名山。秋の空気の中、山頂から相模湾を見渡す景色は格別だった。",
    photos: [],
    difficulty: 2,
    tags: ["神奈川", "展望", "関東", "紅葉"]
  },
  {
    id: 8,
    name: "戦場ヶ原",
    prefecture: "栃木県",
    elevation: 1400,
    distance: 9,
    date: "2026-05-01",
    status: "climbed",
    lat: 36.7617,
    lng: 139.4872,
    description: "日光の高原湿原をのんびり散策。新緑の季節で湿原の大自然が美しかった。男体山を背景にした景色が最高。",
    photos: [],
    difficulty: 1,
    tags: ["日光", "湿原", "栃木", "新緑"]
  },
];

// 統計データ（自動計算・変更不要）
const stats = {
  get climbed() {
    return mountains.filter(m => m.status === "climbed").length;
  },
  get totalElevation() {
    return mountains
      .filter(m => m.status === "climbed")
      .reduce((sum, m) => sum + m.elevation, 0);
  },
  get totalDistance() {
    return mountains
      .filter(m => m.status === "climbed")
      .reduce((sum, m) => sum + m.distance, 0);
  },
  get planned() {
    return mountains.filter(m => m.status === "planned").length;
  }
};
