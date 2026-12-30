// Steam 商店頁健檢室 — 資料庫與預設資料

window.STEAM_CHECKUP_DATA = {
  // 過於寬泛、放進前 5 權重會稀釋演算法精準度的常見標籤
  broadTags: [
    "獨立", "單人", "休閒", "動作", "冒險", "模擬", "策略",
    "角色扮演", "免費遊玩", "搶先體驗", "2D", "3D", "彩色", "可愛", "放鬆"
  ],

  // 放在一起可能讓演算法困惑的衝突標籤組
  conflictPairs: [
    { a: "休閒", b: "硬核", msg: "「休閒」與「硬核」同時出現，可能讓 Steam 無法判斷核心受眾難度偏好。" },
    { a: "輕鬆放鬆", b: "困難", msg: "「輕鬆放鬆」與「困難」調性相反，建議只保留最符合前 30 分鐘體驗的那一個。" },
    { a: "放鬆", b: "類魂", msg: "「放鬆」與「類魂」受眾落差較大，除非遊戲明確主打反差賣點，否則容易降低點擊轉換率。" },
    { a: "可愛", b: "心理恐怖", msg: "若非主打「反差恐怖」（如《心跳文學部》），建議把可愛往後排避免誤導核心恐怖玩家。" },
    { a: "免費遊玩", b: "買斷制", msg: "定價模式標籤互斥，請只保留實際販售模式。" }
  ],

  // 關聯標籤推薦（依據已選標籤給予補充靈感）
  tagSuggestions: {
    "類銀河戰士惡魔城": ["平台動作", "探索", "2D 平台", "非線性"],
    "Roguelike": ["程序生成", "高重玩性", "永久死亡", "牌組構築"],
    "Roguelite": ["高重玩性", "局外成長", "俯視角", "動作 Roguelike"],
    "牌組構築": ["卡牌遊戲", "回合制戰術", "策略", "高重玩性"],
    "種田模擬": ["生活模擬", "溫馨", "製作", "經營管理"],
    "溫馨": ["放鬆", "治癒", "手繪風格", "探索"],
    "像素風格": ["2D", "復古", "獨立", "動作冒險"],
    "敘事驅動": ["劇情豐富", "多結局", "選擇導向", "視覺小說"],
    "心理恐怖": ["懸疑", "氛圍", "第一人稱", "解謎"],
    "城市營造": ["資源管理", "殖民地模擬", "策略", "沙盒"],
    "自動化": ["基地建設", "資源管理", "沙盒", "策略"],
    "合作": ["線上合作", "單機多人", "多人", "團隊合作"]
  },

  // 分類標籤庫
  tagCategories: [
    {
      name: "核心子類型",
      tags: [
        "類銀河戰士惡魔城", "Roguelike", "Roguelite", "動作 Roguelike", "牌組構築",
        "種田模擬", "城市營造", "殖民地模擬", "自動化", "生活模擬",
        "視覺小說", "類魂", "平台動作", "2D 平台", "解謎", "彈幕射擊", "清版動作",
        "回合制戰術", "即時戰略", "生存製作", "點擊冒險", "節奏遊戲", "塔防"
      ]
    },
    {
      name: "玩法與機制",
      tags: [
        "資源管理", "經營管理", "基地建設", "製作", "探索", "程序生成",
        "高重玩性", "永久死亡", "局外成長", "選擇導向", "多結局", "非線性",
        "潛行", "釣魚", "料理", "收集", "時間管理", "物理"
      ]
    },
    {
      name: "視角與美術",
      tags: [
        "像素風格", "手繪風格", "賽博龐克", "奇幻", "黑暗奇幻", "科幻",
        "低多邊形", "等角視角", "俯視角", "橫向捲軸", "第一人稱", "第三人稱",
        "水彩風格", "動漫風格", "復古", "2D", "3D"
      ]
    },
    {
      name: "氛圍與敘事",
      tags: [
        "溫馨", "治癒", "劇情豐富", "敘事驅動", "氛圍", "心理恐怖",
        "懸疑", "幽默", "感人", "放鬆", "硬核", "困難", "懷舊"
      ]
    },
    {
      name: "模式與基礎標籤",
      tags: [
        "獨立", "單人", "多人", "線上合作", "單機多人", "合作",
        "休閒", "動作", "冒險", "角色扮演", "模擬", "策略", "搶先體驗", "免費遊玩"
      ]
    }
  ],

  // 商店頁健檢清單
  checklistCategories: [
    { id: "positioning", name: "核心定位與基礎設定" },
    { id: "visuals", name: "膠囊圖、截圖與預告片" },
    { id: "copy", name: "文案與願望清單轉換" },
    { id: "localization", name: "語系與 Steamworks 審核" },
    { id: "launch", name: "行銷節奏與發行準備" }
  ],

  defaultChecklist: [
    {
      id: "pos-1",
      category: "positioning",
      priority: "required",
      title: "簡短描述前 2 行直接講清楚「你是誰、玩什麼、獨特賣點」",
      tip: "玩家平均只花 3–5 秒掃過標題與右側簡短描述。少用空泛世界觀名詞（如「跨越千年的艾爾迪亞之淚」），改寫成具體動詞＋類型，例如「經營一家開在地下城入口的深夜咖啡館，調製藥水並拯救疲憊的冒險者」。"
    },
    {
      id: "pos-2",
      category: "positioning",
      priority: "required",
      title: "確認前 5 個 Steam 標籤精準對應你的同類競品",
      tip: "到「更多類似產品」看你的推薦鄰居是否合理。如果 Steam 一直把你的像素種田遊戲推給 FPS 射擊遊戲，代表前 5 標籤太寬泛或混入了誤導標籤。"
    },
    {
      id: "pos-3",
      category: "positioning",
      priority: "recommended",
      title: "設定明確或合理的預計發行區間（如 2027 Q2）",
      tip: "即使尚未定死日期，填寫「Coming Soon」或年度/季度也能讓關注玩家對開發進度有預期；正式發售前 2 週以上務必鎖定確切日期。"
    },
    {
      id: "vis-1",
      category: "visuals",
      priority: "required",
      title: "4 種主要膠囊圖皆已獨立排版（無直接等比例縮放或裁切）",
      tip: "Header（460×215）、Small（231×87）、Main（616×353）、Library Hero 與直式海報（600×900）比例差異很大。Small Capsule 建議放大 Logo 並簡化背景雜訊。"
    },
    {
      id: "vis-2",
      category: "visuals",
      priority: "required",
      title: "封面圖上沒有塞入評價引述、獎項徽章或宣傳口號",
      tip: "Valve 商店規範禁止在膠囊圖上堆疊「壓倒性好評」、折扣字樣或過多副標，除了會審核不過，縮到 231×87 也只會變成糊掉的雜點。"
    },
    {
      id: "vis-3",
      category: "visuals",
      priority: "required",
      title: "前 4 張截圖全部展現「真實遊戲畫面」與不同核心系統",
      tip: "商店頁滑鼠懸停在你的遊戲上時，輪播的就是前 4 張截圖。避免連續放 4 張長得很像的對話框或片頭 Logo；建議分配為：核心戰鬥/操作、經營/探索、獨特系統 UI、大場景氛圍。"
    },
    {
      id: "vis-4",
      category: "visuals",
      priority: "required",
      title: "至少準備 5 張高解析（1920×1080）且 UI 清晰的截圖",
      tip: "盡量放 6–8 張風格一致的截圖，若遊戲支援中文，商店頁切換到繁中語系時可放繁中截圖（可大幅提升華語玩家親切感）。"
    },
    {
      id: "vis-5",
      category: "visuals",
      priority: "required",
      title: "預告片前 5 秒直接進入核心玩法畫面（跳過工作室 Logo）",
      tip: "超過半數玩家會在前 5 秒決定要不要關掉預告片。把帥氣的團隊 Logo 移到片尾，第一秒就要看到角色在動、特效在炸或招牌系統在運作。"
    },
    {
      id: "vis-6",
      category: "visuals",
      priority: "recommended",
      title: "預告片即使「靜音播放」也看得懂玩法與亮點",
      tip: "Steam 預設可能會靜音自動播放預告片，善用精簡清晰的 3–6 字短標（如「打造自動化產線」、「招募 20+ 夥伴」）幫助快速理解。"
    },
    {
      id: "copy-1",
      category: "copy",
      priority: "required",
      title: "「關於此遊戲」有分段落小標題，並穿插 2–4 張輕量動態 GIF",
      tip: "大段純文字牆會直接被滑過去。把特色拆成 3–4 個賣點區塊，每個小標配一張展示實際手感的 GIF（建議寬度 616px、單檔壓在 5MB–10MB 內避免載入過慢）。"
    },
    {
      id: "copy-2",
      category: "copy",
      priority: "recommended",
      title: "文案頂端或末尾有明確的「加入願望清單」行動呼籲（CTA）",
      tip: "不要害羞！簡短提醒玩家「喜歡的話歡迎加入願望清單，這是對獨立開發者最大的支持」，搭配一張溫柔的小圖或路線圖效果不錯。"
    },
    {
      id: "copy-3",
      category: "copy",
      priority: "required",
      title: "系統需求（最低 / 建議）已按真實測試環境填寫",
      tip: "不要隨便亂填 RTX 4090 或十年前的硬體，務實標註 OS、RAM、硬碟空間與顯示卡等級，能有效降低發行後的退款與負評。"
    },
    {
      id: "copy-4",
      category: "copy",
      priority: "bonus",
      title: "商店側邊欄已綁定社群連結（Discord / X / YouTube / 官網）",
      tip: "把路過的訪客接進自己的社群池，有助於日後測試 Demo、募集翻譯志工與首發衝評價。"
    },
    {
      id: "loc-1",
      category: "localization",
      priority: "required",
      title: "確認商店頁支援語系勾選（繁中/簡中/英/日）與實際內容一致",
      tip: "如果還沒決定支援某語言，先不要亂勾，避免發行後玩家買了才發現沒該語言造成負評轟炸。"
    },
    {
      id: "loc-2",
      category: "localization",
      priority: "required",
      title: "完成 Steamworks Content Survey（內容調查表）與分級問卷",
      tip: "只要涉及暴力、恐怖、輕微粗口或 AI 生成素材揭露，都需要誠實填寫，否則在商店審核階段會被退件。"
    },
    {
      id: "loc-3",
      category: "localization",
      priority: "recommended",
      title: "為英文與目標語系母語者做過一次商店文案潤飾",
      tip: "繁中直翻英文常常會有尷尬語氣；至少讓目標市場的朋友檢查標題、簡短描述與預告片字幕。"
    },
    {
      id: "loc-4",
      category: "localization",
      priority: "required",
      title: "預留至少 5–7 個工作天給 Valve 商店頁審核",
      tip: "審核有時 2 天過，有時碰上大型節慶或退件修正會拖到一週以上。千萬別把公開商店頁的日子壓在發布前一天。"
    },
    {
      id: "lau-1",
      category: "launch",
      priority: "recommended",
      title: "商店頁公開時同步發布第一則公告或開發日誌",
      tip: "空蕩蕩的新聞欄位看起來像停止開發；即使只是一篇簡短的「哈囉！這是我們的第一款遊戲＋未來計畫」，也能建立信任感。"
    },
    {
      id: "lau-2",
      category: "launch",
      priority: "recommended",
      title: "規劃好 Demo 試玩版與 Steam 新品節（Next Fest）參與時程",
      tip: "每款遊戲一生只能參加一次 Steam 新品節，建議選在離正式發售約 1–3 個月內、商店頁與 Demo 都打磨成熟的那一屆。"
    },
    {
      id: "lau-3",
      category: "launch",
      priority: "bonus",
      title: "備好 Press Kit（高解析 Logo、去背角色圖、截圖、聯絡信箱）",
      tip: "放在 Notion 或 Google Drive 並確保權限開放，讓實況主與遊戲媒體想報導時能 10 秒抓到乾淨素材。"
    }
  ],

  // 願望清單里程碑
  milestones: [
    { value: 1000, title: "社群萌芽", desc: "確認第一批願意關注的核心玩家，代表題材方向有共鳴。", pct: 10 },
    { value: 5000, title: "演算法初探", desc: "開始累積穩定的自然流量，建議積極準備 Demo 與新品節。", pct: 25 },
    { value: 10000, title: "熱門即將發行門檻區", desc: "許多獨立遊戲在此區間（約 7k–10k）有機會登上 Popular Upcoming，大幅放大首發曝光。", pct: 40 },
    { value: 25000, title: "強勢首發潛力", desc: "首週衝上新品熱門榜機率顯著提升，可同步接洽區域發行或媒體專訪。", pct: 60 },
    { value: 50000, title: "爆款級候選", desc: "具備跨圈層傳播力，重點轉為伺服器/效能穩定、在地化品質與社群維運。", pct: 80 },
    { value: 100000, title: "現象級獨立遊戲", desc: "Steam 首頁常客等級，發售當日穩健營運與首週更新節奏是關鍵。", pct: 100 }
  ],

  // 依遊戲類型推薦設定的 Steam 標籤（支援關鍵字模糊比對）
  genreTagPresets: [
    {
      key: "roguelike",
      name: "Roguelike / Roguelite",
      aliases: ["roguelike", "roguelite", "肉鴿", "輕肉鴿", "動作肉鴿"],
      tags: ["Roguelite", "Roguelike", "動作 Roguelike", "程序生成", "高重玩性", "永久死亡", "局外成長", "俯視角", "像素風格", "獨立"]
    },
    {
      key: "metroidvania",
      name: "類銀河戰士惡魔城",
      aliases: ["metroidvania", "銀河", "惡魔城", "類銀河戰士惡魔城"],
      tags: ["類銀河戰士惡魔城", "平台動作", "2D 平台", "探索", "非線性", "橫向捲軸", "動作冒險", "類魂", "像素風格", "單人"]
    },
    {
      key: "cozy",
      name: "溫馨經營 / 種田模擬",
      aliases: ["cozy", "溫馨", "種田", "農場", "經營", "咖啡", "治癒", "生活模擬"],
      tags: ["溫馨", "種田模擬", "經營管理", "生活模擬", "治癒", "製作", "放鬆", "料理", "手繪風格", "探索"]
    },
    {
      key: "deckbuilder",
      name: "卡牌 / 牌組構築",
      aliases: ["card", "deck", "卡牌", "牌組", "構築", "回合制"],
      tags: ["牌組構築", "卡牌遊戲", "回合制戰術", "策略", "Roguelike", "高重玩性", "程序生成", "奇幻", "2D", "單人"]
    },
    {
      key: "horror",
      name: "恐怖 / 懸疑驚悚",
      aliases: ["horror", "恐怖", "驚悚", "懸疑", "鬼", "怪談", "心理恐怖"],
      tags: ["心理恐怖", "恐怖", "懸疑", "氛圍", "第一人稱", "解謎", "黑暗", "劇情豐富", "敘事驅動", "單人"]
    },
    {
      key: "visualnovel",
      name: "視覺小說 / 敘事冒險",
      aliases: ["visual novel", "vn", "視覺小說", "avg", "敘事", "劇情", "戀愛", "galgame"],
      tags: ["視覺小說", "敘事驅動", "劇情豐富", "多結局", "選擇導向", "動漫風格", "點擊冒險", "懸疑", "感人", "單人"]
    },
    {
      key: "puzzle",
      name: "解謎 / 益智冒險",
      aliases: ["puzzle", "解謎", "益智", "密室", "推箱子", "邏輯"],
      tags: ["解謎", "氛圍", "探索", "點擊冒險", "手繪風格", "極簡", "放鬆", "劇情豐富", "2D", "單人"]
    },
    {
      key: "citybuilder",
      name: "城市營造 / 自動化",
      aliases: ["city", "automation", "城市", "營造", "基地", "自動化", "殖民", "工廠", "模擬"],
      tags: ["城市營造", "自動化", "基地建設", "資源管理", "殖民地模擬", "沙盒", "策略", "模擬", "管理", "重玩價值"]
    },
    {
      key: "survival",
      name: "生存製作 / 開放世界",
      aliases: ["survival", "craft", "生存", "製作", "開放世界", "沙盒", "末日"],
      tags: ["生存製作", "開放世界", "沙盒", "資源管理", "基地建設", "探索", "製作", "合作", "多人", "冒險"]
    },
    {
      key: "rpg",
      name: "角色扮演 / RPG",
      aliases: ["rpg", "jrpg", "arpg", "角色扮演", "奇幻", "回合制rpg"],
      tags: ["角色扮演", "劇情豐富", "回合制戰術", "奇幻", "探索", "選擇導向", "像素風格", "冒險", "多結局", "單人"]
    },
    {
      key: "action",
      name: "動作 / 清版 / 彈幕",
      aliases: ["action", "shmup", "bullet", "動作", "清版", "彈幕", "射擊", "格鬥", "類魂"],
      tags: ["動作", "清版動作", "彈幕射擊", "類魂", "平台動作", "硬核", "困難", "快節奏", "像素風格", "單人"]
    },
    {
      key: "coop",
      name: "多人合作 / 派對遊戲",
      aliases: ["coop", "co-op", "multiplayer", "party", "合作", "多人", "派對", "聯機"],
      tags: ["線上合作", "合作", "多人", "單機多人", "團隊合作", "幽默", "物理", "休閒", "策略", "獨立"]
    }
  ],

  // 本機語意評估詞庫（無 API Key 時，用來判定標籤與遊戲簡介／類型的關聯證據與衝突）
  tagSemanticRules: {
    "經營管理": { kw: ["經營", "開店", "管理", "店鋪", "咖啡", "餐廳", "顧客", "利潤", "員工", "商店", "shop", "manage", "cafe", "tycoon"], conflicts: [] },
    "種田模擬": { kw: ["種田", "農場", "播種", "收成", "作物", "畜牧", "田地", "farm", "harvest", "crop"], conflicts: [] },
    "生活模擬": { kw: ["生活", "日常", "鄰居", "社交", "小鎮", "布置", "家具", "life sim", "cozy"], conflicts: [] },
    "料理": { kw: ["料理", "烹飪", "食譜", "咖啡", "調製", "煮", "烘焙", "美食", "餐廳", "cook", "brew", "cafe", "recipe"], conflicts: [] },
    "溫馨": { kw: ["溫馨", "療癒", "治癒", "暖心", "可愛", "放鬆", "咖啡", "小鎮", "貓", "茶", "cozy", "warm", "wholesome"], conflicts: ["血腥", "獵奇", "心理恐怖", "硬核"] },
    "治癒": { kw: ["治癒", "療癒", "溫馨", "舒壓", "暖心", "放鬆", "安靜", "healing", "cozy", "relax"], conflicts: ["血腥", "心理恐怖", "恐怖", "獵奇"] },
    "放鬆": { kw: ["放鬆", "舒壓", "輕鬆", "療癒", "慢步調", "休閒", "relax", "chill", "cozy"], conflicts: ["硬核", "快節奏", "彈幕", "類魂", "極難"] },
    "休閒": { kw: ["休閒", "輕鬆", "短局", "碎片", "簡單", "casual", "easy"], conflicts: ["硬核", "極難", "類魂", "高難度"] },
    "硬核": { kw: ["硬核", "高難度", "嚴苛", "挑戰", "受苦", "極限", "hardcore", "brutal", "challenging"], conflicts: ["輕鬆", "舒壓", "療癒", "治癒", "休閒"] },
    "困難": { kw: ["困難", "高難度", "挑戰", "boss", "受苦", "懲罰", "difficult", "hard"], conflicts: ["輕鬆", "舒壓", "放鬆"] },
    "像素風格": { kw: ["像素", "點陣", "8-bit", "16-bit", "pixel", "retro"], conflicts: ["寫實", "3d寫實", "unreal", "低多邊形"] },
    "手繪風格": { kw: ["手繪", "插畫", "水彩", "繪本", "線稿", "2d美術", "hand-drawn", "hand drawn", "illustrated"], conflicts: ["像素", "低多邊形"] },
    "水彩風格": { kw: ["水彩", "繪本", "手繪", "watercolor"], conflicts: ["像素", "賽博龐克"] },
    "動漫風格": { kw: ["動漫", "二次元", "日系", "anime", "美少女", "立繪"], conflicts: ["低多邊形", "寫實"] },
    "低多邊形": { kw: ["低多邊形", "low poly", "low-poly"], conflicts: ["像素", "手繪", "2d"] },
    "探索": { kw: ["探索", "地城", "地下城", "地圖", "秘密", "收集", "冒險", "世界", "explore", "dungeon", "discover"], conflicts: [] },
    "資源管理": { kw: ["資源", "材料", "庫存", "調配", "採集", "經濟", "成本", "食材", "resource", "inventory"], conflicts: [] },
    "自動化": { kw: ["自動化", "輸送帶", "工廠", "產線", "邏輯", "機器", "automation", "factory", "conveyor"], conflicts: [] },
    "基地建設": { kw: ["基地", "建造", "蓋", "設施", "擴建", "升級營地", "base build", "build"], conflicts: [] },
    "城市營造": { kw: ["城市", "城鎮", "市政", "規劃", "居民", "建築", "city build", "town"], conflicts: [] },
    "殖民地模擬": { kw: ["殖民", "聚落", "小人", "生存營地", "colony"], conflicts: [] },
    "製作": { kw: ["製作", "合成", "鍛造", "調製", "配方", "打造", "craft", "brew", "alchemy"], conflicts: [] },
    "奇幻": { kw: ["奇幻", "魔法", "地城", "地下城", "冒險者", "精靈", "藥水", "魔王", "星塵", "fantasy", "magic", "dungeon"], conflicts: [] },
    "黑暗奇幻": { kw: ["黑暗", "哥德", "詛咒", "亡靈", "血", "深淵", "dark fantasy", "gothic"], conflicts: ["溫馨", "治癒", "可愛"] },
    "科幻": { kw: ["科幻", "太空", "星艦", "機器人", "未來", "ai", "外星", "sci-fi", "space"], conflicts: [] },
    "賽博龐克": { kw: ["賽博", "龐克", "霓虹", "義體", "駭客", "cyberpunk", "neon"], conflicts: ["中世紀", "種田"] },
    "劇情豐富": { kw: ["劇情", "故事", "身世", "敘事", "角色", "對話", "任務", "story", "narrative", "character"], conflicts: [] },
    "敘事驅動": { kw: ["敘事", "故事", "選擇", "分支", "結局", "對話", "身世", "narrative", "story-driven"], conflicts: [] },
    "選擇導向": { kw: ["選擇", "分支", "決策", "道德", "多結局", "choice", "branching"], conflicts: [] },
    "多結局": { kw: ["多結局", "結局", "分支", "重玩", "ending"], conflicts: [] },
    "視覺小說": { kw: ["視覺小說", "avg", "galgame", "文字冒險", "立繪", "visual novel"], conflicts: ["彈幕", "動作格鬥", "fps"] },
    "心理恐怖": { kw: ["恐怖", "驚悚", "精神", "瘋狂", "不安", "詭異", "心理", "怪談", "horror", "psychological"], conflicts: ["溫馨", "治癒", "放鬆", "舒壓"] },
    "恐怖": { kw: ["恐怖", "驚悚", "鬼", "怪物", "逃生", "嚇", "horror", "scary"], conflicts: ["溫馨", "治癒", "放鬆"] },
    "懸疑": { kw: ["懸疑", "推理", "線索", "真相", "調查", "偵探", "謎團", "mystery", "detective"], conflicts: [] },
    "解謎": { kw: ["解謎", "謎題", "機關", "邏輯", "密室", "推理", "puzzle", "riddle"], conflicts: [] },
    "氛圍": { kw: ["氛圍", "氣氛", "沉浸", "深夜", "寂靜", "配樂", "光影", "atmosphere", "moody"], conflicts: [] },
    "橫向捲軸": { kw: ["橫向", "捲軸", "2d平台", "side-scroll", "side scroll", "platformer"], conflicts: ["第一人稱", "俯視角", "等角"] },
    "俯視角": { kw: ["俯視", "上帝視角", "top-down", "top down"], conflicts: ["第一人稱", "橫向捲軸"] },
    "第一人稱": { kw: ["第一人稱", "fps", "first-person", "first person"], conflicts: ["橫向捲軸", "俯視角", "2d"] },
    "第三人稱": { kw: ["第三人稱", "tps", "third-person", "behind"], conflicts: ["橫向捲軸", "2d"] },
    "等角視角": { kw: ["等角", "斜45", "isometric"], conflicts: ["第一人稱", "橫向捲軸"] },
    "平台動作": { kw: ["平台", "跳躍", "衝刺", "爬牆", "platformer", "jump"], conflicts: [] },
    "2D 平台": { kw: ["2d平台", "平台跳躍", "跳躍", "橫向", "platform"], conflicts: ["3d射擊"] },
    "類銀河戰士惡魔城": { kw: ["銀河", "惡魔城", "探索地圖", "解鎖能力", "metroidvania"], conflicts: [] },
    "類魂": { kw: ["類魂", "魂系", "體力", "彈反", "篝火", "souls", "soulslike"], conflicts: ["輕鬆", "休閒", "治癒", "放鬆"] },
    "Roguelike": { kw: ["roguelike", "肉鴿", "隨機", "永久死亡", "地城", "每次不同"], conflicts: [] },
    "Roguelite": { kw: ["roguelite", "肉鴿", "輕肉鴿", "局外成長", "隨機", "地城", "循環"], conflicts: [] },
    "動作 Roguelike": { kw: ["動作肉鴿", "roguelite", "roguelike", "隨機地城", "戰鬥", "割草"], conflicts: [] },
    "程序生成": { kw: ["隨機", "程序生成", "每次不同", "關卡生成", "procedural"], conflicts: [] },
    "高重玩性": { kw: ["重玩", "隨機", "多結局", "流派", "構築", "roguelike", "roguelite", "replay"], conflicts: [] },
    "永久死亡": { kw: ["永久死亡", "死後重來", "permadeath", "roguelike"], conflicts: ["輕鬆", "治癒"] },
    "局外成長": { kw: ["局外", "永久升級", "解鎖", "meta", "roguelite"], conflicts: [] },
    "牌組構築": { kw: ["牌組", "卡牌", "抽牌", "構築", "deck", "card"], conflicts: [] },
    "卡牌遊戲": { kw: ["卡牌", "卡片", "牌組", "回合", "card"], conflicts: [] },
    "回合制戰術": { kw: ["回合", "戰棋", "策略", "走位", "turn-based", "tactics"], conflicts: ["即時格鬥", "快節奏動作"] },
    "生存製作": { kw: ["生存", "飢餓", "採集", "合成", "庇護", "末日", "survival", "craft"], conflicts: [] },
    "單人": { kw: ["單人", "一人", "獨自", "single", "solo", "你", "玩家"], conflicts: ["純多人", "mmo", "線上對戰"] },
    "多人": { kw: ["多人", "聯機", "好友", "團隊", "派對", "對戰", "合作", "multiplayer", "co-op", "coop"], conflicts: ["純單人"] },
    "合作": { kw: ["合作", "協力", "好友", "組隊", "co-op", "coop"], conflicts: ["純單人"] },
    "線上合作": { kw: ["線上", "聯機", "連線", "online co-op", "coop"], conflicts: ["純單人"] },
    "獨立": { kw: ["獨立", "indie", "小團隊", "一人開發"], conflicts: [] },
    "免費遊玩": { kw: ["免費", "f2p", "free to play", "free-to-play"], conflicts: ["買斷"] },
    "節奏遊戲": { kw: ["節奏", "音樂", "音遊", "鋼琴", "琴鍵", "旋律", "rhythm", "music", "piano"], conflicts: [] },
    "音樂": { kw: ["音樂", "配樂", "旋律", "鋼琴", "歌唱", "音遊", "music", "song", "piano", "rhythm"], conflicts: [] },
    "2D": { kw: ["2d", "像素", "手繪", "橫向", "插畫", "繪本", "點陣"], conflicts: ["純3d"] },
    "3D": { kw: ["3d", "第一人稱", "第三人稱", "低多邊形", "建模", "unreal"], conflicts: ["純2d", "點陣"] }
  },

  // Steam Next Fest 新品節活動前必備項目
  nextFestChecklist: [
    {
      id: "nf-1",
      title: "在 Steamworks 確認完成 Next Fest 報名與活動資格檢核",
      tip: "需確認遊戲尚未正式發行、且每款遊戲一生僅能參加一次新品節，留意官方報名截止日。"
    },
    {
      id: "nf-2",
      title: "公開獨立的免費 Demo 商店頁並通過 Valve 審核",
      tip: "Demo 現在可擁有獨立頁面與玩家評論。建議至少提前 10–14 天送審，預留修正空間。"
    },
    {
      id: "nf-3",
      title: "完成 Demo 核心前 10 分鐘實測（零重大 Bug、流暢引導）",
      tip: "新品節玩家一次會試玩數十款遊戲，開頭 5–10 分鐘若卡關或閃退，幾乎不會給第二次機會。"
    },
    {
      id: "nf-4",
      title: "在 Demo 標題頁與通關畫面加入「加入願望清單」CTA 按鈕",
      tip: "直接連結回主遊戲商店頁，是新品節把試玩流量轉成願望清單最高效的機關。"
    },
    {
      id: "nf-5",
      title: "準備預錄直播迴圈影片（Steam Broadcast）與實況排程",
      tip: "新品節期間商店頁有直播能提升停留時間；若無法真人久播，可準備 30–60 分鐘高畫質遊玩錄影。"
    },
    {
      id: "nf-6",
      title: "發布新品節公告貼文，並同步更新 Press Kit 與媒體名單",
      tip: "活動開始前 3–5 天寄出短訊給對應類型的 YouTuber / 實況主，附上乾淨的 Demo 連結與亮點 GIF。"
    }
  ],

  // 模擬對比遊戲列（用於 Steam 搜尋列表視覺對比）
  competitors: [
    {
      title: "OPUS：龍脈常歌",
      tags: "劇情豐富 · 科幻 · 敘事驅動 · 感人",
      date: "2021年9月1日",
      price: "NT$ 318",
      bg1: "#0b132b",
      bg2: "#1d415c",
      accent: "#f4c95d",
      label: "OPUS：龍脈常歌",
      fontSize: 19
    },
    {
      title: "DEEMO",
      tags: "節奏遊戲 · 音樂 · 劇情豐富 · 治癒",
      date: "2019年11月21日",
      price: "NT$ 438",
      bg1: "#1a1513",
      bg2: "#4d3c2e",
      accent: "#eedbc0",
      label: "DEEMO",
      fontSize: 28
    },
    {
      title: "Person of Serendipity",
      tags: "視覺小說 · 解謎 · 懸疑 · 選擇導向",
      date: "即將發行",
      price: "尚未公布",
      bg1: "#1f0d14",
      bg2: "#4f1e2c",
      accent: "#f2c6c2",
      label: "Person of Serendipity",
      fontSize: 16
    }
  ]
};
