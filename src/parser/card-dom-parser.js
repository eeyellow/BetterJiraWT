/**
 * @fileoverview Jira 工作項目卡片 (Issue Card) DOM 解析器
 * 從原生卡片 DOM 節點提取卡片編號、去重標題、狀態、Story Points、優先順序、經辦人頭像與縮寫等欄位。
 * @module parser/card-dom-parser
 */

(() => {
  const BetterJira = (typeof window !== 'undefined' ? window : global).BetterJira =
    (typeof window !== 'undefined' ? window : global).BetterJira || {};

  let typeImg = null;

  /**
   * Jira 官方標準 Issue Type Avatar ID 映射表
   */
  const JIRA_STANDARD_AVATAR_MAP = {
    '10315': 'Story',
    '10303': 'Bug',
    '10318': 'Task',
    '10316': 'Sub-task',
    '10307': 'Epic',
    '10311': 'New Feature',
    '10310': 'Improvement'
  };

  /**
   * 嘗試從圖片 URL 或與專案已知問題類型 (IssueStore.getProjectIssueTypes) 比對解析問題類型名稱
   *
   * @param {string} url - 圖示 URL
   * @returns {string} 解析出的類型名稱 (若無法推導則回傳空字串)
   */
  function resolveIssueTypeFromProjectOrUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const lower = url.toLowerCase();

    // 1. 優先從 URL 參數或路徑提取 avatarId (如 /avatar/10315 或 avatarId=10315)
    const matchAvatarId = url.match(/(?:\/avatar\/|avatarId=)(\d+)/i);
    if (matchAvatarId) {
      const avatarId = matchAvatarId[1];
      // 1-1. 優先檢查專案定義之問題類型 (支援自訂類型)
      if (BetterJira.IssueStore && typeof BetterJira.IssueStore.getProjectIssueTypes === 'function') {
        const pTypes = BetterJira.IssueStore.getProjectIssueTypes();
        if (Array.isArray(pTypes)) {
          const found = pTypes.find((pt) => pt.avatarId === avatarId || pt.id === avatarId);
          if (found && found.name) return found.name;
        }
      }
      // 1-2. 檢查官方標準 avatarId 映射
      if (JIRA_STANDARD_AVATAR_MAP[avatarId]) {
        return JIRA_STANDARD_AVATAR_MAP[avatarId];
      }
    }

    // 2. 檢查專案自訂類型的完整 iconUrl 吻合
    if (BetterJira.IssueStore && typeof BetterJira.IssueStore.getProjectIssueTypes === 'function') {
      const pTypes = BetterJira.IssueStore.getProjectIssueTypes();
      if (Array.isArray(pTypes)) {
        for (const pt of pTypes) {
          if (pt.iconUrl && (pt.iconUrl === url || url.includes(pt.iconUrl))) {
            return pt.name;
          }
        }
      }
    }

    // 3. 檢查常見類型關鍵字路徑 (subtask 優先於 task，避免誤判)
    if (lower.includes('subtask') || lower.includes('sub-task') || lower.includes('子任務')) return 'Sub-task';
    if (lower.includes('story') || lower.includes('故事')) return 'Story';
    if (lower.includes('bug') || lower.includes('缺陷') || lower.includes('錯誤')) return 'Bug';
    if (lower.includes('epic') || lower.includes('史詩') || lower.includes('史诗') || lower.includes('大型工作')) return 'Epic';
    if (lower.includes('task') || lower.includes('任務') || lower.includes('工作')) return 'Task';

    return '';
  }

  /**
   * 從原生卡片 DOM 中提取乾淨且無重複的標題
   *
   * @param {Element} cardEl - 原生卡片容器節點
   * @param {string} [issueKey=''] - 當前卡片編號
   * @returns {string} 提取並深度去重後的乾淨標題
   */
  function extractCleanSummaryFromDom(cardEl, issueKey = '') {
    if (!cardEl) return '';
    const { TextUtils, DomUtils } = BetterJira;
    const { cleanSummaryText, deduplicateSummaryChunks } = TextUtils;
    const { isVisuallyHiddenOrIgnoredNode } = DomUtils;

    const summarySelectors = [
      '[data-testid="software-backlog.card-list.card.card-contents.summary"]',
      '[data-testid*="card-contents.summary"]',
      '[data-testid*="summary"]',
      '[data-testid*="card-title"]',
      '.ghx-summary .ghx-inner',
      '.ghx-summary'
    ];

    let summaryEl = null;
    for (const sel of summarySelectors) {
      const found = cardEl.querySelector(sel);
      if (found) {
        summaryEl = found;
        break;
      }
    }

    // 若無明確 summary data-testid，嘗試尋找卡片編號連結 (a[href*="/browse/"]) 後方的同層標題節點
    if (!summaryEl) {
      const keyAnchor =
        cardEl.querySelector('a[href*="/browse/"]') ||
        cardEl.querySelector('[data-testid*="accessible-card-key"]') ||
        cardEl.querySelector('[data-testid*="key"]');
      if (keyAnchor) {
        let sib = keyAnchor.nextElementSibling;
        while (sib) {
          if (
            !sib.matches(
              '[data-testid*="status"], [data-testid*="estimate"], [data-testid*="priority"], [data-testid*="assignee"], [data-testid*="epic"], [data-testid*="parent"], [data-testid*="due"]'
            )
          ) {
            const txt = (sib.textContent || '').trim();
            if (txt && txt !== issueKey) {
              summaryEl = sib;
              break;
            }
          }
          sib = sib.nextElementSibling;
        }
      }
    }

    if (!summaryEl) return '';

    const nonSummaryFieldSelector =
      'svg, img, style, script, button, [data-testid*="key"], [data-testid*="epic"], [data-testid*="parent"], [data-testid*="lozenge"], [data-testid*="status"], [data-testid*="estimate"], [data-testid*="story-point"], [data-testid*="points"], [data-testid*="statistic"], [data-testid*="priority"], [data-testid*="assignee"], [data-testid*="avatar"], [data-testid*="due-date"], [data-testid*="duedate"], [data-testid*="subtask"], .ghx-key, .ghx-end, .ghx-stat-fields';

    // 步驟 1：走訪活體 summaryEl 的文字節點，先在節點層級將重複或截斷的 span 去重，避免被 textContent 直接串接
    const collectTextChunks = (ignoreHidden) => {
      const chunks = [];
      const walker = document.createTreeWalker(summaryEl, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (parent.closest(nonSummaryFieldSelector)) {
            return NodeFilter.FILTER_REJECT;
          }
          if (ignoreHidden) {
            let curr = parent;
            while (curr && curr !== summaryEl) {
              if (isVisuallyHiddenOrIgnoredNode(curr)) {
                return NodeFilter.FILTER_REJECT;
              }
              curr = curr.parentElement;
            }
          }
          const val = (node.nodeValue || '')
            .replace(/[\u200B-\u200D\uFEFF]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
          return val ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        }
      });

      let currentNode = walker.nextNode();
      while (currentNode) {
        const val = (currentNode.nodeValue || '')
          .replace(/[\u200B-\u200D\uFEFF]/g, '')
          .replace(/\s+/g, ' ')
          .trim();
        if (val && val !== issueKey) {
          chunks.push(val);
        }
        currentNode = walker.nextNode();
      }
      return chunks;
    };

    let rawChunks = collectTextChunks(true);
    if (rawChunks.length === 0) {
      rawChunks = collectTextChunks(false);
    }

    if (rawChunks.length > 0) {
      const deduped = deduplicateSummaryChunks(rawChunks, issueKey);
      if (deduped.length === 1) {
        return cleanSummaryText(deduped[0]);
      }
      if (deduped.length > 1) {
        return cleanSummaryText(deduped.join(' '));
      }
    }

    // 步驟 2：備援直接取 summaryEl 文字並交由 cleanSummaryText 深度去重
    const fallbackRaw = (summaryEl.textContent || '').replace(/\s+/g, ' ').trim();
    return cleanSummaryText(fallbackRaw);
  }

  /**
   * 從原生 Jira DOM 卡片節點解析卡片欄位資料
   *
   * @param {Element} cardEl - 卡片 DOM 節點
   * @returns {Object|null} 解析並快取融合後之卡片物件，若無法提取 key 則回傳 null
   */
  function parseIssueFromDomCard(cardEl) {
    if (!cardEl || !(cardEl instanceof Element)) return null;
    const { TextUtils, AssigneeUtils, IssueStore } = BetterJira;
    const {
      cleanSummaryText,
      deduplicateSummaryChunks,
      isTruncatedDuplicateOf,
      cleanStatusText,
      cleanDueDateText
    } = TextUtils;
    const { cleanAssigneeLabel, isUnassignedText, deriveInitialsVariants, getDisplayInitialsForIssue } = AssigneeUtils;

    let key = '';
    let accessibleSummaryFromKey = '';
    let isDone = false;
    const keyLink =
      cardEl.querySelector('a[href*="/browse/"]') ||
      cardEl.querySelector('[data-testid*="accessible-card-key"]') ||
      cardEl.querySelector('[data-testid*="key"]');

    if (keyLink) {
      const rawKeyText = (keyLink.textContent || '')
        .replace(/[\u200B-\u200D\uFEFF]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      const hrefVal =
        keyLink.getAttribute('href') ||
        (keyLink.closest('a[href*="/browse/"]') &&
          keyLink.closest('a[href*="/browse/"]').getAttribute('href')) ||
        '';
      const hrefKeyMatch = hrefVal.match(/\/browse\/([A-Z][A-Z0-9_]*-\d+)/i);
      const textKeyMatch = rawKeyText.match(/([A-Z][A-Z0-9_]*-\d+)/i);

      if (hrefKeyMatch) {
        key = hrefKeyMatch[1].toUpperCase();
      } else if (textKeyMatch) {
        key = textKeyMatch[1].toUpperCase();
      }

      if (key && rawKeyText.length > key.length) {
        const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const remainder = rawKeyText.replace(new RegExp(`^${escapedKey}\\s*[-:]?\\s*`, 'i'), '').trim();
        if (remainder && remainder.toUpperCase() !== key) {
          accessibleSummaryFromKey = cleanSummaryText(remainder);
        }
      }

      const style = window.getComputedStyle(keyLink);
      if (
        (style && style.textDecorationLine && style.textDecorationLine.includes('line-through')) ||
        keyLink.closest('del, s, strike') ||
        keyLink.classList.contains('is-done')
      ) {
        isDone = true;
      }
    }

    if (!key) {
      const match = (cardEl.textContent || '').match(/([A-Z][A-Z0-9_]*-\d+)/);
      if (match) {
        key = match[1].toUpperCase();
      }
    }

    if (!key) return null;

    let issueTypeIcon = '';
    let issueTypeName = '';
    let typeImg = null;

    // 0. 最高優先級：若快取中已有完整真實的 API 資料，直接採用
    if (BetterJira.IssueStore && typeof BetterJira.IssueStore.getCachedIssue === 'function' && key) {
      const cachedIss = BetterJira.IssueStore.getCachedIssue(key);
      if (cachedIss && cachedIss.issueTypeName) {
        issueTypeName = cachedIss.issueTypeName;
        if (!issueTypeIcon) issueTypeIcon = cachedIss.issueTypeIcon;
      }
    }

    // 1. 若快取未命中，從 DOM 尋找類型節點或圖示
    if (!issueTypeName) {
      const typeEl = cardEl.querySelector(
        '[data-testid*="issue-type"], [data-testid*="issuetype"], [data-testid*="type-icon"], [data-testid*="type"], [aria-label*="Issue Type"], [aria-label*="工作項目類型"], [aria-label*="問題類型"], img[src*="issuetype"], img[src*="avatar/type"], img[src*="icons/issuetypes"], img[src*="universal_avatar"]'
      );
      if (typeEl) {
        typeImg = typeEl.tagName === 'IMG' ? typeEl : typeEl.querySelector('img');
        const svg = typeEl.tagName === 'SVG' ? typeEl : typeEl.querySelector('svg');
        const imgSrc = typeImg ? (typeImg.src || (typeof typeImg.getAttribute === 'function' && typeImg.getAttribute('src'))) : '';
        if (typeImg && imgSrc) {
          issueTypeIcon = imgSrc;
          issueTypeName =
            (typeof typeImg.getAttribute === 'function' && (typeImg.getAttribute('alt') || typeImg.getAttribute('title'))) ||
            typeImg.alt ||
            typeImg.title ||
            '';
        }
        if (!issueTypeName) {
          // 向上遍歷 3 層父節點查找 aria-label 或 title
          let pCurr = typeEl;
          for (let pDepth = 0; pDepth < 3 && pCurr && pCurr !== cardEl; pDepth++) {
            const pAria = (typeof pCurr.getAttribute === 'function' && (pCurr.getAttribute('aria-label') || pCurr.getAttribute('title'))) || '';
            if (pAria) {
              issueTypeName = pAria;
              break;
            }
            pCurr = pCurr.parentElement;
          }
          if (!issueTypeName && svg) {
            issueTypeName = (typeof svg.getAttribute === 'function' && (svg.getAttribute('aria-label') || svg.getAttribute('title'))) || '';
          }
        }
        if (!issueTypeName && imgSrc) {
          issueTypeName = resolveIssueTypeFromProjectOrUrl(imgSrc);
        }
      }
    }

    // 2. 若仍未找到，掃描卡片內非頭像的圖示 (Jira 卡片常在 Key 前放置類型圖示)
    if (!issueTypeName) {
      const allImgs = Array.from(cardEl.querySelectorAll('img'));
      const candidateTypeImg = allImgs.find((im) => {
        const src = (im.src || (typeof im.getAttribute === 'function' && im.getAttribute('src')) || '').toLowerCase();
        return (
          /issuetype|\/type\/|icons\/issuetypes|universal_avatar|story|bug|task|subtask|epic/i.test(src) &&
          !/user|avatar\/user|ownerId/i.test(src)
        );
      });
      if (candidateTypeImg) {
        typeImg = candidateTypeImg;
        issueTypeIcon = candidateTypeImg.src || (typeof candidateTypeImg.getAttribute === 'function' && candidateTypeImg.getAttribute('src')) || '';
        issueTypeName =
          (typeof candidateTypeImg.getAttribute === 'function' && (candidateTypeImg.getAttribute('alt') || candidateTypeImg.getAttribute('title'))) ||
          candidateTypeImg.alt ||
          candidateTypeImg.title ||
          '';
        if (!issueTypeName && candidateTypeImg.parentElement) {
          let pCurr = candidateTypeImg.parentElement;
          for (let pDepth = 0; pDepth < 3 && pCurr && pCurr !== cardEl; pDepth++) {
            const pAria = (typeof pCurr.getAttribute === 'function' && (pCurr.getAttribute('aria-label') || pCurr.getAttribute('title'))) || '';
            if (pAria) {
              issueTypeName = pAria;
              break;
            }
            pCurr = pCurr.parentElement;
          }
        }
        if (!issueTypeName && issueTypeIcon) {
          issueTypeName = resolveIssueTypeFromProjectOrUrl(issueTypeIcon);
        }
      }
    }

    if (issueTypeName) {
      issueTypeName = issueTypeName.replace(/^(?:issue\s*type|工作項目類型|問題類型|類型)\s*[:：]\s*/i, '').trim();
    }

    let statusName = '';
    let statusCategory = isDone ? 'done' : 'new';
    const statusEl =
      cardEl.querySelector('[data-testid*="status"], [data-testid*="lozenge"]') ||
      cardEl.querySelector('button[id*="status"], [role="button"]:has(svg)');

    if (statusEl) {
      const clone = statusEl.cloneNode(true);
      clone.querySelectorAll('svg, [class*="icon"], [aria-hidden="true"]').forEach((e) => e.remove());
      statusName = (clone.innerText || clone.textContent || '').trim().replace(/\s+/g, ' ');
    }

    if (!statusName) {
      const candidates = Array.from(cardEl.querySelectorAll('button, [role="button"], span'));
      for (const c of candidates) {
        const txt = (c.textContent || '').trim();
        if (/^(待辦事項|進行中|完成|local testing|DEV Verify|To Do|In Progress|Done|Closed|Resolved)/i.test(txt)) {
          statusName = txt;
          break;
        }
      }
    }

    // 清理狀態文字 (去除前綴「狀態:」與按鈕 chevron / trailing arrow)
    statusName = cleanStatusText(statusName);

    if (!statusName) {
      statusName = isDone ? '完成' : '待辦事項';
    }

    const lowerStatus = statusName.toLowerCase();
    if (isDone || /完成|done|closed|resolved/i.test(lowerStatus)) {
      statusCategory = 'done';
    } else if (/進行中|in progress|testing|verify|wait|開發|進行/i.test(lowerStatus)) {
      statusCategory = 'indeterminate';
    } else {
      statusCategory = 'new';
    }

    let storyPoints = null;
    const pointEl =
      cardEl.querySelector(
        '[data-testid*="estimate"], [data-testid*="story-point"], [data-testid*="storypoint"], [data-testid*="points"], [data-testid*="statistic"], [aria-label*="story point" i], [aria-label*="estimate" i], [aria-label*="點數" i], [aria-label*="預估" i], [title*="story point" i], [title*="estimate" i], [title*="點數" i], .ghx-estimate'
      );
    if (pointEl) {
      const inp = pointEl.tagName === 'INPUT' ? pointEl : pointEl.querySelector('input');
      const raw = inp
        ? (inp.value || inp.getAttribute('value') || '')
        : (pointEl.textContent || pointEl.getAttribute('value') || pointEl.getAttribute('aria-label') || pointEl.getAttribute('title') || '');
      const trimmed = String(raw).trim();
      const m = trimmed.match(/^(\d{1,4}(?:\.\d+)?)\s*(?:點|pts?|points?)?$/i) ||
                (pointEl.getAttribute('aria-label') || '').match(/(?:預估|估算|story\s*points?|estimate|points?)\s*[:：]?\s*(\d{1,4}(?:\.\d+)?)/i);
      if (m && !isNaN(parseFloat(m[1]))) {
        storyPoints = parseFloat(m[1]);
      } else if (trimmed && trimmed !== '-' && !isNaN(parseFloat(trimmed))) {
        storyPoints = parseFloat(trimmed);
      }
    }

    if (storyPoints === null) {
      const candidates = Array.from(cardEl.querySelectorAll('button, span, div, input'));
      for (const el of candidates) {
        const inp = el.tagName === 'INPUT' ? el : null;
        const txt = inp ? (inp.value || '').trim() : (el.children.length === 0 ? (el.textContent || '').trim() : '');
        const aria = (el.getAttribute('aria-label') || el.getAttribute('title') || '').trim();
        const m = txt.match(/^(\d{1,4}(?:\.\d+)?)\s*(?:點|pts?|points?)?$/i) ||
                  aria.match(/(?:預估|估算|story\s*points?|estimate|points?)\s*[:：]?\s*(\d{1,4}(?:\.\d+)?)/i);
        if (m) {
          const isBadge = Boolean(
            el.closest(
              '[data-testid*="badge"], [data-testid*="estimate"], [data-testid*="story-point"], [data-testid*="points"], [class*="badge"], [class*="estimate"], [class*="statistic"], [aria-label*="estimate" i], [aria-label*="story point" i]'
            )
          );
          if (isBadge) {
            storyPoints = parseFloat(m[1]);
            break;
          }
        }
      }
    }

    let priorityName = '';
    let priorityIcon = '';
    let prioritySvg = '';
    const prioEl = cardEl.querySelector(
      '[data-testid*="priority"], img[src*="priority"], svg[data-testid*="priority"], .ghx-priority'
    );
    if (prioEl) {
      const img = prioEl.tagName === 'IMG' ? prioEl : prioEl.querySelector('img');
      const svg = prioEl.tagName === 'SVG' ? prioEl : prioEl.querySelector('svg');
      if (img && img.src) {
        priorityIcon = img.src;
        priorityName = img.alt || img.title || '';
      } else if (svg) {
        prioritySvg = svg.outerHTML;
        priorityName =
          prioEl.getAttribute('aria-label') ||
          svg.getAttribute('aria-label') ||
          prioEl.getAttribute('title') ||
          svg.getAttribute('title') ||
          '';
      }
    }

    // 擷取負責人資訊：嚴格排除左側的 issueTypeIcon，避免將問題類型圖示誤判為負責人頭像
    let assigneeName = '未指派';
    let assigneeInitials = '';
    let assigneeAvatar = '';
    let assigneeBgColor = '';
    let isUnassigned = true;
    const assigneeTokens = new Set();

    const isIssueTypeElement = (el) => {
      if (!el || !(el instanceof Element)) return true;
      const currentTypeImg = typeof typeImg !== 'undefined' ? typeImg : null;
      if (
        currentTypeImg &&
        (el === currentTypeImg ||
          (typeof el.contains === 'function' && el.contains(currentTypeImg)) ||
          (typeof currentTypeImg.contains === 'function' && currentTypeImg.contains(el)))
      ) {
        return true;
      }
      if (el.closest('[data-testid*="issue-type"], [data-testid*="issuetype"], [data-testid*="type-icon"], [data-testid*="priority"]')) {
        return true;
      }
      const tid = (el.getAttribute('data-testid') || '').toLowerCase();
      if (tid.includes('issue-type') || tid.includes('issuetype') || tid.includes('priority')) {
        return true;
      }
      return false;
    };

    // 優先尋找卡片上任何明確帶有負責人/經辦人相關 aria-label 或 title 的節點
    const explicitAssigneeEl = cardEl.querySelector(
      '[aria-label*="負責人"], [aria-label*="經辦人"], [aria-label*="指派給"], [aria-label*="指派對象"], [aria-label*="Assignee"], [aria-label*="assignee"], [title*="負責人"], [title*="經辦人"], [title*="Assignee"], [title*="assignee"], [data-testid*="assignee"]'
    );

    const assigneeCandidates = Array.from(
      cardEl.querySelectorAll(
        '[data-testid*="assignee"], [data-testid*="card-end"] [data-testid*="avatar"], [data-testid*="card-End"] [data-testid*="avatar"], [data-testid*="card-contents"] [data-testid*="avatar"], [data-testid*="avatar"], [data-testid*="Avatar"], .ghx-avatar, [class*="avatar"], img[src*="avatar"], img[src*="useravatar"], img[src*="atl-paas"], img[src*="gravatar"]'
      )
    ).filter((el) => !isIssueTypeElement(el));

    const avatarRoot =
      explicitAssigneeEl ||
      assigneeCandidates.find((el) => (el.getAttribute('data-testid') || '').toLowerCase().includes('assignee')) ||
      assigneeCandidates[assigneeCandidates.length - 1] ||
      null;

    if (avatarRoot) {
      const rawAriaPieces = [];
      const addPiece = (str) => {
        if (str && typeof str === 'string' && str.trim()) rawAriaPieces.push(str.trim());
      };

      addPiece(avatarRoot.getAttribute('aria-label'));
      addPiece(avatarRoot.getAttribute('title'));
      addPiece(avatarRoot.getAttribute('alt'));

      // 檢查內部所有子節點之 aria-label、title 與 alt (例如 img 標籤上的 alt)
      avatarRoot
        .querySelectorAll('[aria-label], [title], [alt], img, [class*="ScreenReader"], [class*="visually-hidden"], [class*="sr-only"]')
        .forEach((d) => {
          addPiece(d.getAttribute('aria-label'));
          addPiece(d.getAttribute('title'));
          addPiece(d.getAttribute('alt'));
          if (d.textContent) addPiece(d.textContent.trim());
        });

      // 向上遍歷父節點至 cardEl (Jira 常將 aria-label 放在包裹頭像的 button、tooltip-wrapper 或 container 上)
      let searchParent = avatarRoot.parentElement;
      while (searchParent && searchParent !== cardEl) {
        if (typeof searchParent.getAttribute === 'function') {
          addPiece(searchParent.getAttribute('aria-label'));
          addPiece(searchParent.getAttribute('title'));
        }
        searchParent = searchParent.parentElement;
      }

      if (explicitAssigneeEl && explicitAssigneeEl !== avatarRoot) {
        addPiece(explicitAssigneeEl.getAttribute('aria-label'));
        addPiece(explicitAssigneeEl.getAttribute('title'));
        addPiece(explicitAssigneeEl.getAttribute('alt'));
      }

      const avatarImg =
        avatarRoot.tagName === 'IMG'
          ? avatarRoot
          : avatarRoot.querySelector(
              'img:not([src*="issuetype"]):not([src*="avatar/type"]):not([src*="universal_avatar/view/type/issuetype"]):not([src*="priority"])'
            ) ||
            cardEl.querySelector(
              'img[src*="avatar"]:not([src*="issuetype"]):not([src*="priority"]), img[src*="useravatar"], img[src*="atl-paas"], img[src*="gravatar"]'
            );

      if (avatarImg) {
        addPiece(avatarImg.getAttribute('alt'));
        addPiece(avatarImg.getAttribute('title'));
        addPiece(avatarImg.getAttribute('aria-label'));
      }

      const currentTypeImg = typeof typeImg !== 'undefined' ? typeImg : null;
      const imgSrc = avatarImg ? (avatarImg.src || avatarImg.getAttribute('src') || '') : '';
      if (
        avatarImg &&
        imgSrc &&
        (!currentTypeImg || avatarImg !== currentTypeImg) &&
        (!issueTypeIcon || imgSrc !== issueTypeIcon) &&
        !/issuetype|avatar\/type|universal_avatar\/view\/type\/issuetype|priority/i.test(imgSrc)
      ) {
        assigneeAvatar = imgSrc;
      } else {
        const bgImg = window.getComputedStyle(avatarRoot).backgroundImage;
        const bgMatch = bgImg && bgImg.match(/url\(["']?([^"']+)["']?\)/);
        if (
          bgMatch &&
          !bgMatch[1].includes('none') &&
          !/issuetype|avatar\/type|universal_avatar\/view\/type\/issuetype|priority/i.test(bgMatch[1])
        ) {
          assigneeAvatar = bgMatch[1];
        }
      }

      // 擷取頭像圓圈內的縮寫文字 (例如 "RAY", "B", "BP")，排除 aria-hidden 以外的螢幕報讀長字串
      const cloneForInitials = avatarRoot.cloneNode(true);
      cloneForInitials
        .querySelectorAll('[class*="ScreenReader"], [class*="visually-hidden"], [class*="sr-only"], svg, img, style, script')
        .forEach((n) => n.remove());
      const visibleShortText = (cloneForInitials.textContent || '').replace(/\s+/g, '').trim();
      if (
        visibleShortText &&
        visibleShortText.length <= 6 &&
        !isUnassignedText(visibleShortText)
      ) {
        assigneeInitials = visibleShortText.toUpperCase();
        assigneeTokens.add(visibleShortText.toLowerCase());
      }

      // 擷取圓形頭像背景色 (供自定義卡片呈現一致的色塊)
      const bgNodes = [avatarRoot, ...Array.from(avatarRoot.querySelectorAll('span, div'))];
      for (const n of bgNodes) {
        const bgc = window.getComputedStyle(n).backgroundColor;
        if (
          bgc &&
          !/rgba?\(0,\s*0,\s*0,\s*0\)|transparent|rgb\(255,\s*255,\s*255\)/i.test(bgc)
        ) {
          assigneeBgColor = bgc;
          break;
        }
      }

      // 解析負責人完整名稱或未指派狀態
      let foundExplicitUnassigned = false;
      const cleanedLabels = [];
      rawAriaPieces.forEach((rawPiece) => {
        if (isUnassignedText(rawPiece)) {
          foundExplicitUnassigned = true;
        }
        const cleaned = cleanAssigneeLabel(rawPiece);
        if (cleaned) {
          if (isUnassignedText(cleaned)) {
            foundExplicitUnassigned = true;
          } else if (cleaned.toLowerCase() !== issueTypeName.toLowerCase()) {
            cleanedLabels.push(cleaned);
            deriveInitialsVariants(cleaned).forEach((t) => assigneeTokens.add(t));
          }
        }
      });

      if (foundExplicitUnassigned && cleanedLabels.length === 0 && !assigneeInitials && !assigneeAvatar) {
        isUnassigned = true;
        assigneeName = '未指派';
      } else if (cleanedLabels.length > 0) {
        isUnassigned = false;
        assigneeName = cleanedLabels[0];
        if (!assigneeInitials) {
          assigneeInitials = getDisplayInitialsForIssue({ assigneeName, isUnassigned: false });
        }
      } else if (assigneeAvatar) {
        // 嘗試從頭像網址反查已知人員目錄
        const resolvedByAvatar =
          BetterJira.AssigneeUtils && typeof BetterJira.AssigneeUtils.resolveUserByAvatar === 'function'
            ? BetterJira.AssigneeUtils.resolveUserByAvatar(assigneeAvatar)
            : null;
        if (resolvedByAvatar && resolvedByAvatar.name) {
          isUnassigned = false;
          assigneeName = resolvedByAvatar.name;
          if (!assigneeInitials) assigneeInitials = resolvedByAvatar.initials || '';
        } else if (assigneeInitials) {
          // 嘗試從縮寫反查
          const resolvedByInit =
            BetterJira.AssigneeUtils && typeof BetterJira.AssigneeUtils.resolveUserByInitials === 'function'
              ? BetterJira.AssigneeUtils.resolveUserByInitials(assigneeInitials)
              : null;
          isUnassigned = false;
          assigneeName = resolvedByInit && resolvedByInit.name ? resolvedByInit.name : assigneeInitials;
        } else {
          isUnassigned = false;
          assigneeName = '已指派';
        }
      } else if (assigneeInitials) {
        const resolvedByInit =
          BetterJira.AssigneeUtils && typeof BetterJira.AssigneeUtils.resolveUserByInitials === 'function'
            ? BetterJira.AssigneeUtils.resolveUserByInitials(assigneeInitials)
            : null;
        isUnassigned = false;
        assigneeName = resolvedByInit && resolvedByInit.name ? resolvedByInit.name : assigneeInitials;
      } else {
        isUnassigned = true;
        assigneeName = '未指派';
      }

      // 若先前已有快取的真實姓名 (例如 API 獲取過)，優先繼承真實姓名
      if (BetterJira.IssueStore && typeof BetterJira.IssueStore.getCachedIssue === 'function' && key) {
        const cachedIss = BetterJira.IssueStore.getCachedIssue(key);
        if (cachedIss && cachedIss.assigneeName && !isUnassignedText(cachedIss.assigneeName) && cachedIss.assigneeName !== '已指派') {
          assigneeName = cachedIss.assigneeName;
          isUnassigned = false;
        }
      }

      // 若成功解析出真實經辦人姓名，主動註冊至 AssigneeUtils 全域目錄供其他卡片反查
      if (
        assigneeName &&
        assigneeName !== '未指派' &&
        assigneeName !== '已指派' &&
        BetterJira.AssigneeUtils &&
        typeof BetterJira.AssigneeUtils.registerAssignee === 'function'
      ) {
        BetterJira.AssigneeUtils.registerAssignee({
          name: assigneeName,
          avatar: assigneeAvatar,
          initials: assigneeInitials
        });
      }
    }

    let parentKey = '';
    let parentSummary = '';
    const epicEl = cardEl.querySelector(
      '[data-testid*="epic"], [data-testid*="parent"], [data-testid*="lozenge-epic"], [class*="lozenge-epic"], [class*="EpicLabel"]'
    );
    if (epicEl && epicEl !== statusEl) {
      const epicText = (epicEl.innerText || epicEl.textContent || '').trim().replace(/\s+/g, ' ');
      if (epicText && epicText !== statusName && !epicText.includes(key)) {
        parentSummary = epicText;
      }
    }

    let dueDate = '';
    const dueEl = cardEl.querySelector('[data-testid*="due-date"], [data-testid*="duedate"]');
    if (dueEl) {
      dueDate = (dueEl.innerText || dueEl.textContent || '').trim().replace(/\s+/g, ' ');
      dueDate = cleanDueDateText(dueDate);
    } else {
      const dateMatch = (cardEl.textContent || '').match(/(\d{1,2}月\d{1,2}日|\d{4}-\d{2}-\d{2})/);
      if (dateMatch) {
        dueDate = cleanDueDateText(dateMatch[1]);
      }
    }

    let summary = extractCleanSummaryFromDom(cardEl, key);

    // 若 keyLink 內帶有完整無截斷的螢幕報讀標題，且目前提取到的標題為空或為截斷版 (...)，優先採用完整標題
    if (accessibleSummaryFromKey) {
      if (!summary || summary === key || isTruncatedDuplicateOf(summary, accessibleSummaryFromKey)) {
        summary = accessibleSummaryFromKey;
      }
    }

    if (!summary || summary === key) {
      const cloneCard = cardEl.cloneNode(true);
      cloneCard
        .querySelectorAll(
          'a[href*="/browse/"], svg, img, style, script, button, [aria-hidden="true"], [class*="ScreenReader"], [class*="visually-hidden"], [class*="sr-only"], [hidden], [data-testid*="key"], [data-testid*="status"], [data-testid*="lozenge"], [data-testid*="estimate"], [data-testid*="story-point"], [data-testid*="points"], [data-testid*="statistic"], [data-testid*="priority"], [data-testid*="assignee"], [data-testid*="avatar"], [data-testid*="epic"], [data-testid*="parent"], [data-testid*="due"], .ghx-key, .ghx-end, .ghx-stat-fields'
        )
        .forEach((el) => el.remove());

      const fallbackChunks = [];
      if (typeof document !== 'undefined' && typeof document.createTreeWalker === 'function') {
        const showText = typeof NodeFilter !== 'undefined' && NodeFilter.SHOW_TEXT ? NodeFilter.SHOW_TEXT : 4;
        const walker = document.createTreeWalker(cloneCard, showText, null);
        let node = walker ? walker.nextNode() : null;
        while (node) {
          const val = (node.nodeValue || '')
            .replace(/[\u200B-\u200D\uFEFF]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
          if (
            val &&
            val !== key &&
            val !== statusName &&
            val !== parentSummary &&
            val !== dueDate &&
            val !== assigneeName &&
            val !== assigneeInitials &&
            val !== '-' &&
            !/^\d{1,3}(\.\d)?$/.test(val)
          ) {
            fallbackChunks.push(val);
          }
          node = walker.nextNode();
        }
      }

      const dedupedFallback = deduplicateSummaryChunks(fallbackChunks, key);
      if (dedupedFallback.length > 0) {
        summary = cleanSummaryText(dedupedFallback.join(' '));
      }

      if (!summary || summary === key) {
        const allText = (cardEl.innerText || cardEl.textContent || '').replace(/\s+/g, ' ');
        let stripped = allText.split(key).join('').trim();
        if (statusName) stripped = stripped.split(statusName).join('').trim();
        if (assigneeName && assigneeName !== '未指派') {
          stripped = stripped.split(assigneeName).join('').trim();
        }
        if (parentSummary) stripped = stripped.split(parentSummary).join('').trim();
        if (dueDate) stripped = stripped.split(dueDate).join('').trim();
        summary = cleanSummaryText(stripped) || '(無標題)';
      }
    }

    if (summary && key) {
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      summary = summary.replace(new RegExp(`^${escapedKey}\\s*[-:]?\\s*`, 'i'), '').trim();
    }

    summary = cleanSummaryText(summary) || '(無標題)';

    let numericId =
      cardEl.getAttribute('data-issue-id') ||
      cardEl.getAttribute('data-card-id') ||
      (cardEl.closest && cardEl.closest('[data-issue-id]') && cardEl.closest('[data-issue-id]').getAttribute('data-issue-id')) ||
      (cardEl.closest && cardEl.closest('[data-card-id]') && cardEl.closest('[data-card-id]').getAttribute('data-card-id')) ||
      '';
    if (!numericId) {
      const matchId = (cardEl.id || '').match(/issue[-_]?(\d+)/i) || (cardEl.getAttribute('data-testid') || '').match(/card[-_.]?(\d+)/i);
      if (matchId) {
        numericId = matchId[1];
      }
    }

    const isSubtask = Boolean(
      (BetterJira.TextUtils && typeof BetterJira.TextUtils.isSubtaskTypeName === 'function' && BetterJira.TextUtils.isSubtaskTypeName(issueTypeName)) ||
      (cardEl && (
        (typeof cardEl.matches === 'function' && (cardEl.matches('[data-testid*="subtask"]') || cardEl.matches('[class*="subtask"]'))) ||
        (typeof cardEl.closest === 'function' && (cardEl.closest('[data-testid*="subtask-list"]') || cardEl.closest('.ghx-subtask-group'))) ||
        (typeof cardEl.querySelector === 'function' && cardEl.querySelector('[data-testid*="subtask-label"]'))
      ))
    );

    const isEpic = Boolean(
      BetterJira.TextUtils && typeof BetterJira.TextUtils.isEpicTypeName === 'function' && BetterJira.TextUtils.isEpicTypeName(issueTypeName)
    );

    const parsedIssue = {
      id: numericId || key,
      issueId: numericId || '',
      key,
      summary,
      statusName,
      statusCategory,
      issueTypeName,
      issueTypeIcon,
      isSubtask,
      isEpic,
      priorityName,
      priorityIcon,
      prioritySvg,
      assigneeName,
      assigneeInitials,
      assigneeBgColor,
      isUnassigned,
      assigneeTokens: Array.from(assigneeTokens),
      assigneeAvatar,
      parentKey,
      parentSummary,
      dueDate,
      storyPoints,
      fromDom: true,
      _isFromDom: true
    };

    return IssueStore.mergeAndCacheIssue(parsedIssue);
  }

  /**
   * 檢查卡片 DOM 元素是否被 Jira 原生篩選器標記為隱藏或過濾。
   * 嚴格僅檢查卡片本體或其直接包裹卡片之單一外層節點 (如 li.ghx-issue)，
   * 支援 Jira Classic 的 ghx-filtered、ghx-hidden，
   * 以及 hidden、aria-hidden="true"、inline style display: none 等。
   *
   * ⚠️ 注意：絕不可向上走訪並將外層看板或衝刺清單容器上的 is-filtered / filtered /
   * [data-is-filtered="true"] 狀態誤判為單張卡片隱藏，否則會導致整批符合篩選的卡片全數誤殺呈空列表！
   *
   * @param {Element} cardEl - 卡片 DOM 元素
   * @param {Element|null} [stopAncestor=null] - 停止向上遍歷的祖先節點
   * @returns {boolean} 是否處於被過濾或隱藏狀態
   */
  function isDomCardFilteredOrHidden(cardEl, stopAncestor = null) {
    if (!cardEl || !(cardEl instanceof Element)) return true;

    const isFilteredCardEl = (el) => {
      if (!el || !(el instanceof Element)) return false;

      // 1. 檢查 inline style display: none 與 visibility: hidden
      if (el.style && (el.style.display === 'none' || el.style.visibility === 'hidden')) {
        return true;
      }

      // 2. 檢查原生 hidden 屬性與 aria-hidden="true"
      if (el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') {
        return true;
      }

      // 3. 檢查 Jira 經典卡片隱藏 class (僅 ghx-filtered 與 ghx-hidden，絕不可比對容器狀態 is-filtered)
      const cls = typeof el.className === 'string' ? el.className : '';
      if (/(?:^|\s)(?:ghx-filtered|ghx-hidden)(?:$|\s)/.test(cls)) {
        return true;
      }

      // 4. 檢查卡片自身是否明確標記為 data-hidden="true"
      if (el.getAttribute('data-hidden') === 'true') {
        return true;
      }

      return false;
    };

    if (isFilteredCardEl(cardEl)) return true;

    // 若 cardEl 是內層容器 (例如 Jira Classic 的 div.ghx-issue-content)，
    // 僅向上檢查其直接包裹單張卡片的單一父節點 (例如 li.ghx-issue 或 li)，絕不可走訪至清單容器
    const parent = cardEl.parentElement;
    if (
      parent &&
      parent !== document.body &&
      parent !== stopAncestor &&
      (parent.tagName === 'LI' ||
        (typeof parent.className === 'string' && parent.className.includes('ghx-issue')) ||
        parent.getAttribute('role') === 'listitem')
    ) {
      if (isFilteredCardEl(parent)) {
        return true;
      }
    }

    return false;
  }

  /**
   * 從未結束衝刺的原生 DOM 中提取所有卡片
   *
   * @param {Element|null} branchEl - 衝刺 branch 節點
   * @param {Element} sprintEl - 衝刺 container 節點
   * @returns {Array<Object>} 解析出的卡片資料陣列
   */
  function parseIssuesFromBranch(branchEl, sprintEl) {
    const { CARD_SELECTORS } = BetterJira.Constants;
    const root = branchEl || sprintEl;
    if (!root) return [];

    const foundCards = [];
    for (const sel of CARD_SELECTORS) {
      const nodes = Array.from(root.querySelectorAll(sel));
      const filtered = nodes.filter(
        (c) =>
          !c.classList.contains('bjwt-history-card') &&
          !c.closest('[data-bjwt-custom-view]') &&
          !isDomCardFilteredOrHidden(c, root) &&
          !nodes.some((other) => other !== c && other.contains(c))
      );
      if (filtered.length > 0) {
        foundCards.push(...filtered);
        break;
      }
    }

    const issues = [];
    const seenKeys = new Set();
    foundCards.forEach((cardEl) => {
      try {
        const iss = parseIssueFromDomCard(cardEl);
        if (iss && iss.key && !seenKeys.has(iss.key) && !iss.isSubtask && !iss.isEpic) {
          seenKeys.add(iss.key);
          issues.push(iss);
        }
      } catch (err) {
        console.warn('[BetterJiraWT] Card parsing warning:', err);
      }
    });

    return issues;
  }

  BetterJira.CardDomParser = {
    extractCleanSummaryFromDom,
    parseIssueFromDomCard,
    isDomCardFilteredOrHidden,
    parseIssuesFromBranch
  };
})();
