/**
 * @fileoverview BetterJiraWT IndexedDB & Storage Helper
 * 將設定儲存於前端 IndexedDB，並同步至 chrome.storage.local 以跨 Popup 與 Jira 頁面共享。
 * @module db
 */
const BetterJiraDB = (() => {
  const DB_NAME = 'BetterJiraWT_DB';
  const DB_VERSION = 1;
  const STORE_NAME = 'settings';

  /**
   * 樣式對應中文標籤
   * @type {Record<string, string>}
   */
  const STYLE_LABELS = {
    Default: '預設'
  };

  /**
   * 預設左右側欄等寬字體優先順序清單
   * @type {string[]}
   */
  const DEFAULT_SIDEBAR_FONTS = [
    'JetBrains Mono',
    'Cascadia Mono',
    'SF Mono',
    'SFMono-Regular',
    'ui-monospace',
    'Menlo',
    'Monaco',
    'Consolas',
    'Liberation Mono',
    'Noto Sans Mono CJK TC',
    'PingFang TC',
    'Microsoft JhengHei',
    'Noto Sans TC',
    'monospace'
  ];

  const GENERIC_FONT_KEYWORDS = new Set([
    'serif',
    'sans-serif',
    'monospace',
    'cursive',
    'fantasy',
    'system-ui',
    'ui-serif',
    'ui-sans-serif',
    'ui-monospace',
    'ui-rounded',
    'math',
    'emoji',
    'fangsong'
  ]);

  /**
   * 正規化使用者設定的字型清單（支援字串陣列或逗號分隔字串，自動去除引號、不安全字元與重複項）
   * @param {string[]|string} rawFonts - 原始字型輸入
   * @returns {string[]}
   */
  function normalizeSidebarFonts(rawFonts) {
    const items = Array.isArray(rawFonts)
      ? rawFonts
      : typeof rawFonts === 'string'
      ? rawFonts.split(',')
      : [];
    const seen = new Set();
    const result = [];

    items.forEach((entry) => {
      if (typeof entry !== 'string') return;
      const cleaned = entry
        .replace(/[;{}\r\n]/g, '')
        .trim()
        .replace(/^['"]+|['"]+$/g, '')
        .trim();
      if (!cleaned) return;
      const key = cleaned.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      result.push(cleaned);
    });

    return result;
  }

  /**
   * 將字型清單組合為合法的 CSS font-family 字串
   * @param {string[]} fonts - 字型優先順序陣列
   * @returns {string}
   */
  function buildSidebarFontFamily(fonts) {
    const normalized = normalizeSidebarFonts(fonts);
    const list = normalized.length > 0 ? normalized : DEFAULT_SIDEBAR_FONTS;
    return list
      .map((name) => {
        const lower = name.toLowerCase();
        if (GENERIC_FONT_KEYWORDS.has(lower)) {
          return lower;
        }
        if (/^[A-Za-z][A-Za-z0-9]*$/.test(name)) {
          return name;
        }
        return `'${name.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
      })
      .join(', ');
  }

  const DEFAULT_EYE_CARE_BG = '#EDF3EE';

  /**
   * 內建護眼與常用底色預設選項
   * @type {Array<{value: string, label: string, previewHex: string, desc: string}>}
   */
  const BG_COLOR_PRESETS = [
    { value: 'none', label: '原生跟隨 Jira', previewHex: '#FFFFFF', desc: '維持 Jira 原生底色（不覆蓋）' },
    { value: 'auto', label: '自動護眼', previewHex: DEFAULT_EYE_CARE_BG, desc: '淺色主題自動套用護眼柔綠' },
    { value: '#EDF3EE', label: '護眼柔綠', previewHex: '#EDF3EE', desc: '經典柔霧豆沙綠' },
    { value: '#F4F1EA', label: '暖米紙色', previewHex: '#F4F1EA', desc: '類紙張柔和暖米白' },
    { value: '#EBF0F5', label: '霧藍灰', previewHex: '#EBF0F5', desc: '低刺眼冷色霧藍' },
    { value: '#EAECEF', label: '柔和灰', previewHex: '#EAECEF', desc: '中性護眼淺灰' },
    { value: '#1E2329', label: '深邃護眼', previewHex: '#1E2329', desc: '低眩光深灰暗色' }
  ];

  /**
   * 正規化底色設定值（支援 'none'、'auto' 或標準 6 碼 Hex 色碼）
   * @param {string} raw - 原始底色設定
   * @returns {string}
   */
  function normalizeBgColorSetting(raw) {
    if (typeof raw !== 'string') return 'none';
    const trimmed = raw.trim();
    if (!trimmed) return 'none';
    const lower = trimmed.toLowerCase();
    if (lower === 'auto' || lower === 'none') return lower;
    const hex3 = trimmed.match(/^#?([0-9a-fA-F]{3})$/);
    if (hex3) {
      const [r, g, b] = hex3[1].split('');
      return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
    }
    const hex6 = trimmed.match(/^#?([0-9a-fA-F]{6})$/);
    if (hex6) {
      return `#${hex6[1]}`.toUpperCase();
    }
    return 'none';
  }

  function hexToRgb(hex) {
    const clean = normalizeBgColorSetting(hex);
    if (!clean.startsWith('#') || clean.length !== 7) {
      return { r: 237, g: 243, b: 238 };
    }
    return {
      r: parseInt(clean.slice(1, 3), 16),
      g: parseInt(clean.slice(3, 5), 16),
      b: parseInt(clean.slice(5, 7), 16)
    };
  }

  function rgbToHex(r, g, b) {
    const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
    return (
      '#' +
      [clamp(r), clamp(g), clamp(b)]
        .map((v) => v.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  }

  function mixHex(hexA, hexB, weightB) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const w = Math.max(0, Math.min(1, Number(weightB) || 0));
    return rgbToHex(
      a.r + (b.r - a.r) * w,
      a.g + (b.g - a.g) * w,
      a.b + (b.b - a.b) * w
    );
  }

  /**
   * 依據基礎底色推導完整的層次調色盤（確保不刺眼且文字具備高對比）
   * @param {string} baseHex - 基礎色碼 (#RRGGBB)
   * @returns {{base: string, tone: 'light'|'dark', surface: string, raised: string, sunken: string, overlay: string, hovered: string, input: string, border: string, borderBold: string, neutral: string, selected: string, text: string, textSubtle: string, textSubtlest: string}}
   */
  function buildBgPalette(baseHex) {
    const normalized = normalizeBgColorSetting(baseHex);
    const base = normalized.startsWith('#') ? normalized : DEFAULT_EYE_CARE_BG;
    const { r, g, b } = hexToRgb(base);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const isLight = lum >= 0.48;

    if (isLight) {
      return {
        base,
        tone: 'light',
        surface: base,
        raised: mixHex(base, '#000000', 0.03),
        sunken: mixHex(base, '#000000', 0.065),
        overlay: base,
        hovered: mixHex(base, '#000000', 0.075),
        input: mixHex(base, '#FFFFFF', 0.16),
        border: mixHex(base, '#000000', 0.15),
        borderBold: mixHex(base, '#000000', 0.28),
        neutral: mixHex(base, '#000000', 0.09),
        selected: mixHex(base, '#0C66E4', 0.13),
        text: '#172B4D',
        textSubtle: '#44546F',
        textSubtlest: '#626F86'
      };
    }

    return {
      base,
      tone: 'dark',
      surface: base,
      raised: mixHex(base, '#FFFFFF', 0.045),
      sunken: mixHex(base, '#000000', 0.18),
      overlay: mixHex(base, '#FFFFFF', 0.055),
      hovered: mixHex(base, '#FFFFFF', 0.085),
      input: mixHex(base, '#000000', 0.12),
      border: mixHex(base, '#FFFFFF', 0.14),
      borderBold: mixHex(base, '#FFFFFF', 0.26),
      neutral: mixHex(base, '#FFFFFF', 0.10),
      selected: mixHex(base, '#579DFF', 0.20),
      text: '#DEE4EA',
      textSubtle: '#9FADBC',
      textSubtlest: '#8C9BAB'
    };
  }

  /**
   * 預設擴充功能設定物件
   * @type {{backlogUrl: string, defaultSprint: string, customAssignees: Array<{name: string, email: string}>, sidebarFonts: string[], sidebarBgColor: string, themeStyle: string, enabled: boolean}}
   */
  const DEFAULT_SETTINGS = {
    backlogUrl: '',
    defaultSprint: '',
    customAssignees: [],
    sidebarFonts: [...DEFAULT_SIDEBAR_FONTS],
    sidebarBgColor: 'none',
    themeStyle: 'Default',
    enabled: true
  };

  /**
   * 開啟或升級 IndexedDB 資料庫連線
   * @returns {Promise<IDBDatabase>}
   */
  function openDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        resolve(event.target.result);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  }

  /**
   * 從 IndexedDB 讀取指定鍵值
   * @param {string} key - 設定鍵名
   * @returns {Promise<*|undefined>} 儲存之數值
   */
  async function idbGet(key) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result ? req.result.value : undefined);
        req.onerror = () => reject(req.error);
      });
    } catch (err) {
      console.warn('[BetterJiraWT] IndexedDB read error:', err);
      return undefined;
    }
  }

  /**
   * 寫入鍵值至 IndexedDB
   * @param {string} key - 設定鍵名
   * @param {*} value - 設定數值
   * @returns {Promise<void>}
   */
  async function idbSet(key, value) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put({ key, value, updatedAt: Date.now() });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      console.warn('[BetterJiraWT] IndexedDB write error:', err);
    }
  }

  /**
   * 從 chrome.storage.local 讀取鍵值
   * @param {string|string[]} keys - 設定鍵名或鍵名清單
   * @returns {Promise<Object>}
   */
  function storageGet(keys) {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(keys, (res) => resolve(res || {}));
      } else {
        resolve({});
      }
    });
  }

  /**
   * 寫入設定至 chrome.storage.local
   * @param {Object} obj - 設定物件鍵值組
   * @returns {Promise<void>}
   */
  function storageSet(obj) {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set(obj, () => resolve());
      } else {
        resolve();
      }
    });
  }

  /**
   * 整合讀取 IndexedDB 與 chrome.storage.local 的目前設定
   * @returns {Promise<{backlogUrl: string, defaultSprint: string, customAssignees: Array<{name: string, email: string}>, sidebarFonts: string[], themeStyle: string, enabled: boolean}>}
   */
  async function getSettings() {
    const [idbBacklogUrl, idbDefaultSprint, idbCustomAssignees, idbSidebarFonts, idbSidebarBgColor, idbThemeStyle, idbEnabled, extStorage] = await Promise.all([
      idbGet('backlogUrl'),
      idbGet('defaultSprint'),
      idbGet('customAssignees'),
      idbGet('sidebarFonts'),
      idbGet('sidebarBgColor'),
      idbGet('themeStyle'),
      idbGet('enabled'),
      storageGet(['backlogUrl', 'defaultSprint', 'customAssignees', 'sidebarFonts', 'sidebarBgColor', 'themeStyle', 'enabled'])
    ]);

    const backlogUrl =
      idbBacklogUrl !== undefined
        ? idbBacklogUrl
        : extStorage.backlogUrl !== undefined
        ? extStorage.backlogUrl
        : DEFAULT_SETTINGS.backlogUrl;

    const defaultSprint =
      idbDefaultSprint !== undefined
        ? idbDefaultSprint
        : extStorage.defaultSprint !== undefined
        ? extStorage.defaultSprint
        : DEFAULT_SETTINGS.defaultSprint;

    const customAssignees = Array.isArray(idbCustomAssignees)
      ? idbCustomAssignees
      : Array.isArray(extStorage.customAssignees)
      ? extStorage.customAssignees
      : DEFAULT_SETTINGS.customAssignees;

    const normalizedIdbFonts = Array.isArray(idbSidebarFonts) ? normalizeSidebarFonts(idbSidebarFonts) : [];
    const normalizedStorageFonts = Array.isArray(extStorage.sidebarFonts) ? normalizeSidebarFonts(extStorage.sidebarFonts) : [];
    const sidebarFonts =
      normalizedIdbFonts.length > 0
        ? normalizedIdbFonts
        : normalizedStorageFonts.length > 0
        ? normalizedStorageFonts
        : [...DEFAULT_SIDEBAR_FONTS];

    const sidebarBgColor =
      idbSidebarBgColor !== undefined
        ? normalizeBgColorSetting(idbSidebarBgColor)
        : extStorage.sidebarBgColor !== undefined
        ? normalizeBgColorSetting(extStorage.sidebarBgColor)
        : DEFAULT_SETTINGS.sidebarBgColor;

    const themeStyle =
      idbThemeStyle !== undefined
        ? idbThemeStyle
        : extStorage.themeStyle !== undefined
        ? extStorage.themeStyle
        : DEFAULT_SETTINGS.themeStyle;

    const enabled =
      idbEnabled !== undefined
        ? Boolean(idbEnabled)
        : extStorage.enabled !== undefined
        ? Boolean(extStorage.enabled)
        : DEFAULT_SETTINGS.enabled;

    // 確保當前頁面的 IndexedDB 與 chrome.storage 保持同步
    if (idbBacklogUrl === undefined && backlogUrl) {
      await idbSet('backlogUrl', backlogUrl);
    }
    if (idbDefaultSprint === undefined && defaultSprint) {
      await idbSet('defaultSprint', defaultSprint);
    }
    if (idbCustomAssignees === undefined && customAssignees.length > 0) {
      await idbSet('customAssignees', customAssignees);
    }
    if (idbSidebarFonts === undefined && sidebarFonts.length > 0) {
      await idbSet('sidebarFonts', sidebarFonts);
    }
    if (idbSidebarBgColor === undefined) {
      await idbSet('sidebarBgColor', sidebarBgColor);
    }
    if (idbThemeStyle === undefined && themeStyle) {
      await idbSet('themeStyle', themeStyle);
    }
    if (idbEnabled === undefined) {
      await idbSet('enabled', enabled);
    }

    // 確保 chrome.storage.local 與目前設定保持同步 (供 Background Service Worker 讀取)
    const storageBackfill = {};
    if (extStorage.backlogUrl === undefined && backlogUrl) {
      storageBackfill.backlogUrl = backlogUrl;
    }
    if (extStorage.sidebarFonts === undefined && sidebarFonts.length > 0) {
      storageBackfill.sidebarFonts = sidebarFonts;
    }
    if (extStorage.sidebarBgColor === undefined) {
      storageBackfill.sidebarBgColor = sidebarBgColor;
    }
    if (extStorage.enabled === undefined) {
      storageBackfill.enabled = enabled;
    }
    if (Object.keys(storageBackfill).length > 0) {
      await storageSet(storageBackfill);
    }

    return { backlogUrl, defaultSprint, customAssignees, sidebarFonts, sidebarBgColor, themeStyle, enabled };
  }

  /**
   * 儲存單一設定值並同步至 IndexedDB 與 chrome.storage.local
   * @param {string} key - 設定鍵名
   * @param {*} value - 設定數值
   * @returns {Promise<{backlogUrl: string, defaultSprint: string, customAssignees: Array<{name: string, email: string}>, sidebarFonts: string[], sidebarBgColor: string, themeStyle: string, enabled: boolean}>} 更新後之全域設定
   */
  async function saveSetting(key, value) {
    let normalizedValue = value;
    if (key === 'sidebarFonts') {
      normalizedValue = normalizeSidebarFonts(value).length > 0 ? normalizeSidebarFonts(value) : [...DEFAULT_SIDEBAR_FONTS];
    } else if (key === 'sidebarBgColor') {
      normalizedValue = normalizeBgColorSetting(value);
    }
    await Promise.all([
      idbSet(key, normalizedValue),
      storageSet({ [key]: normalizedValue })
    ]);
    return getSettings();
  }

  /**
   * 從物件批次同步設定至 IndexedDB
   * @param {Object} settingsObj - 設定物件
   * @returns {Promise<void>}
   */
  async function syncFromObject(settingsObj) {
    const tasks = [];
    if (settingsObj.backlogUrl !== undefined) {
      tasks.push(idbSet('backlogUrl', settingsObj.backlogUrl));
    }
    if (settingsObj.defaultSprint !== undefined) {
      tasks.push(idbSet('defaultSprint', settingsObj.defaultSprint));
    }
    if (settingsObj.customAssignees !== undefined) {
      tasks.push(idbSet('customAssignees', settingsObj.customAssignees));
    }
    if (settingsObj.sidebarFonts !== undefined) {
      const normalized = normalizeSidebarFonts(settingsObj.sidebarFonts);
      tasks.push(idbSet('sidebarFonts', normalized.length > 0 ? normalized : [...DEFAULT_SIDEBAR_FONTS]));
    }
    if (settingsObj.sidebarBgColor !== undefined) {
      tasks.push(idbSet('sidebarBgColor', normalizeBgColorSetting(settingsObj.sidebarBgColor)));
    }
    if (settingsObj.themeStyle !== undefined) {
      tasks.push(idbSet('themeStyle', settingsObj.themeStyle));
    }
    if (settingsObj.enabled !== undefined) {
      tasks.push(idbSet('enabled', Boolean(settingsObj.enabled)));
    }
    await Promise.all(tasks);
  }

  /**
   * 取得指定樣式識別碼的中文標籤
   * @param {string} styleKey - 樣式鍵值 (Default / Bootstrap / MaterialDesign)
   * @returns {string} 樣式中文顯示名稱
   */
  function getStyleLabel(styleKey) {
    return STYLE_LABELS[styleKey] || styleKey || '預設';
  }

  return {
    getSettings,
    saveSetting,
    syncFromObject,
    getStyleLabel,
    normalizeSidebarFonts,
    buildSidebarFontFamily,
    normalizeBgColorSetting,
    buildBgPalette,
    DEFAULT_SIDEBAR_FONTS,
    DEFAULT_EYE_CARE_BG,
    BG_COLOR_PRESETS,
    STYLE_LABELS,
    DEFAULT_SETTINGS
  };
})();

if (typeof window !== 'undefined') {
  window.BetterJiraDB = BetterJiraDB;
}
if (typeof global !== 'undefined') {
  global.BetterJiraDB = BetterJiraDB;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = BetterJiraDB;
}
