/**
 * @fileoverview 右欄 80% 未結束衝刺自定義卡片檢視 (Active Sprint View) 元件
 * 提供衝刺標題橫幅、狀態計數徽章、卡片即時關鍵字過濾、非同步 API 同步與完成衝刺觸發。
 * @module components/active-sprint-view
 */

(() => {
  const BetterJira = (typeof window !== 'undefined' ? window : global).BetterJira =
    (typeof window !== 'undefined' ? window : global).BetterJira || {};

  /**
   * 非同步同步未結束衝刺的卡片資料，並寫入 issueMetadataMap 與 allApiIssues，
   * 具備狀態防重、TTL 快取保護與防振盪更新，絕不無窮重複發起請求。
   *
   * @param {Object} item - 衝刺結構物件
   * @param {boolean} [forceRefresh=false] - 是否強制重新發起網路請求
   */
  async function syncActiveSprintIssuesFromApi(item, forceRefresh = false) {
    const { IssueStore, JiraApiService, LayoutManager } = BetterJira;
    const key = item.meta.key;
    const sprintId = item.meta.sprintId;
    const cacheKey = sprintId ? `sprint_${sprintId}` : key;

    let cached = IssueStore.getActiveSprintCache(cacheKey) || IssueStore.getActiveSprintCache(key);
    if (!cached) {
      cached = {
        key: cacheKey,
        title: item.meta.title,
        issues: [],
        allApiIssues: null,
        filterKeyword: '',
        fromApi: false,
        apiSyncing: false,
        lastSyncTime: 0
      };
      IssueStore.setActiveSprintCache(cacheKey, cached);
      IssueStore.setActiveSprintCache(key, cached);
    }

    if (cached.apiSyncing && !forceRefresh) {
      return;
    }
    cached.apiSyncing = true;

    try {
      const apiIssues = await JiraApiService.fetchSprintIssuesForActive(item, forceRefresh);

      if (Array.isArray(apiIssues) && apiIssues.length > 0) {
        const mergedList = apiIssues
          .map((iss) => IssueStore.mergeAndCacheIssue(iss))
          .filter((iss) => iss && !iss.isSubtask && !iss.isEpic && !(typeof IssueStore.isExcludedSprintIssue === 'function' && IssueStore.isExcludedSprintIssue(iss)));
        cached.allApiIssues = mergedList;
        if (forceRefresh) {
          cached.masterIssuesMap = new Map(mergedList.map((iss) => [iss.key, iss]));
          cached.apiAuthoritativeKeys = new Set(mergedList.map((iss) => iss.key));
          cached.issues = mergedList;
        } else {
          if (!cached.masterIssuesMap) cached.masterIssuesMap = new Map();
          mergedList.forEach((iss) => cached.masterIssuesMap.set(iss.key, iss));
        }
        cached.rawIssues = Array.from(cached.masterIssuesMap.values());
      } else if (!cached.allApiIssues) {
        cached.allApiIssues = [];
      }
    } catch {
      // ignore network errors, fallback to cooldown
    } finally {
      cached.apiSyncing = false;
      cached.fromApi = true;
      cached.lastSyncTime = Date.now();
      IssueStore.setActiveSprintCache(cacheKey, cached);
      IssueStore.setActiveSprintCache(key, cached);

      // 同步完成後清除自定義檢視的舊渲染簽名，確保卡片即時重繪出現在畫面上
      if (item.branch) {
        const cv = item.branch.querySelector('.bjwt-active-sprint-custom-view');
        if (cv) cv.removeAttribute('data-bjwt-render-sig');
      }

      if (LayoutManager && typeof LayoutManager.scheduleLayoutRefresh === 'function') {
        LayoutManager.scheduleLayoutRefresh();
      }
    }
  }

  let activeCreationTracker = null;
  let creationObserverAttached = false;

  /**
   * 顯示卡片已成功加入當前衝刺（及關聯 Epic）的浮動提示
   *
   * @param {string} issueKey - 卡片編號
   * @param {string} sprintTitle - 衝刺標題
   * @param {string} [epicKey=''] - 關聯之 Epic 編號
   */
  function showSprintCreationToast(issueKey, sprintTitle, epicKey = '') {
    if (typeof document === 'undefined' || !document.body) return;
    const existing = document.querySelector('.bjwt-sprint-create-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'bjwt-sprint-create-toast';
    const cleanTitle = (BetterJira.TextUtils && typeof BetterJira.TextUtils.cleanSprintTitle === 'function')
      ? BetterJira.TextUtils.cleanSprintTitle(sprintTitle || '')
      : (sprintTitle || '');
    const escapeHtml =
      (BetterJira.TextUtils && typeof BetterJira.TextUtils.escapeHtml === 'function')
        ? BetterJira.TextUtils.escapeHtml
        : (s) => String(s || '');
    const epicSuffix = epicKey ? `（Epic：<strong>${escapeHtml(epicKey)}</strong>）` : '';
    const sprintPart = cleanTitle ? `已建立於衝刺 <strong>「${escapeHtml(cleanTitle)}」</strong>` : '已建立';
    toast.innerHTML = `
      <span class="bjwt-toast-icon">✨</span>
      <span>新卡片 <strong>${escapeHtml(issueKey)}</strong> ${sprintPart}${epicSuffix}！</span>
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('bjwt-toast-fade-out');
      setTimeout(() => toast.remove(), 350);
    }, 4000);
  }

  /**
   * 處理新建立的卡片：自動移入當前衝刺，並依使用者在原生視窗選取之 Epic 進行關聯
   *
   * @param {string} issueKey - 剛建立的卡片 Key
   * @param {Object} tracker - 追蹤器物件
   */
  async function handleNewlyCreatedIssue(issueKey, tracker) {
    if (!issueKey || !tracker) return;
    const { JiraApiService, LayoutManager } = BetterJira;
    if (!JiraApiService) return;

    let sprintId = tracker.sprintId;
    if (!sprintId && tracker.item && typeof JiraApiService.resolveSprintId === 'function') {
      sprintId = await JiraApiService.resolveSprintId(tracker.item);
      if (sprintId) tracker.sprintId = sprintId;
    }

    // 優先讀取原生視窗中仍存在的 Epic 選單值，否則取 tracker 紀錄值
    let selectedEpicKey = (tracker.selectedEpicKey || '').trim();
    if (typeof document !== 'undefined') {
      const liveEpicSelect = document.getElementById('bjwt-native-epic-select');
      if (liveEpicSelect && typeof liveEpicSelect.value === 'string') {
        selectedEpicKey = liveEpicSelect.value.trim();
        tracker.selectedEpicKey = selectedEpicKey;
      }
    }

    let moved = false;
    let linkedEpicKey = '';

    if (sprintId && typeof JiraApiService.moveIssuesToSprint === 'function') {
      try {
        moved = await JiraApiService.moveIssuesToSprint(sprintId, [issueKey]);
      } catch (err) {
        console.warn('[BetterJiraWT] Auto move issue to sprint error:', err);
      }
    }

    if (selectedEpicKey && typeof JiraApiService.updateIssueParent === 'function') {
      try {
        const epicRes = await JiraApiService.updateIssueParent(issueKey, selectedEpicKey);
        if (epicRes && epicRes.success) {
          linkedEpicKey = selectedEpicKey;
        }
      } catch (err) {
        console.warn('[BetterJiraWT] Auto link issue to epic error:', err);
      }
    }

    if (moved || linkedEpicKey) {
      showSprintCreationToast(issueKey, tracker.sprintTitle, linkedEpicKey);
      if (tracker.item && typeof syncActiveSprintIssuesFromApi === 'function') {
        await syncActiveSprintIssuesFromApi(tracker.item, true);
      }
      if (LayoutManager && typeof LayoutManager.scheduleLayoutRefresh === 'function') {
        LayoutManager.scheduleLayoutRefresh();
      }
    }
  }

  /**
   * 確保全域建立監聽器已掛載 (監聽 Jira Toast/Flag 提示與 DOM 異動)
   */
  function ensureCreationObserver() {
    if (creationObserverAttached || typeof document === 'undefined' || !document.body) return;
    creationObserverAttached = true;

    const parseKeysFromText = (str) => {
      if (!str || typeof str !== 'string') return [];
      const matches = str.match(/([A-Z][A-Z0-9_]*-\d+)/g);
      return matches ? Array.from(new Set(matches)) : [];
    };

    const processCandidateNode = (node) => {
      if (!activeCreationTracker || Date.now() - activeCreationTracker.startTime > 300000) {
        return;
      }
      if (!node || !(node instanceof Element)) return;

      // 檢查是否為 Jira Flag、Toast、AUI Message 或包含建立成功的通知
      const isFlagOrAlert =
        Boolean(node.closest && node.closest('[data-testid*="flag"], [role="alert"], [class*="flag"], [class*="Flag"], [class*="toast"], .aui-message')) ||
        (node.getAttribute && /flag|alert|toast/i.test(node.getAttribute('data-testid') || node.getAttribute('role') || '')) ||
        (typeof node.className === 'string' && /flag|toast|aui-message/i.test(node.className));

      if (!isFlagOrAlert) return;

      const links = Array.from(node.querySelectorAll('a[href*="/browse/"]'));
      const keys = [];
      links.forEach((a) => {
        const m = (a.getAttribute('href') || '').match(/\/browse\/([A-Z][A-Z0-9_]*-\d+)/i);
        if (m) keys.push(m[1].toUpperCase());
      });

      if (keys.length === 0) {
        const textKeys = parseKeysFromText(node.textContent || '');
        keys.push(...textKeys);
      }

      keys.forEach((key) => {
        if (!activeCreationTracker.processedKeys.has(key)) {
          activeCreationTracker.processedKeys.add(key);
          handleNewlyCreatedIssue(key, activeCreationTracker);
        }
      });
    };

    try {
      const observer = new MutationObserver((mutations) => {
        if (!activeCreationTracker) return;
        for (const m of mutations) {
          if (m.type === 'childList') {
            m.addedNodes.forEach((node) => {
              processCandidateNode(node);
            });
          }
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
    } catch {
      // ignore
    }
  }

  /**
   * 啟動針對當前衝刺建立卡片的狀態追蹤
   *
   * @param {Object|null} [item=null] - 衝刺結構物件
   */
  function startSprintCreationTracking(item = null) {
    const { cleanSprintTitle } = BetterJira.TextUtils || {};
    const sprintTitle = item && item.meta
      ? ((cleanSprintTitle ? cleanSprintTitle(item.meta.title) : item.meta.title) || '')
      : '';

    activeCreationTracker = {
      item: item || null,
      sprintId: (item && item.meta && item.meta.sprintId) || null,
      sprintTitle,
      rawTitle: (item && item.meta && item.meta.rawTitle) || '',
      selectedEpicKey: '',
      startTime: Date.now(),
      processedKeys: new Set()
    };

    // 若 sprintId 尚未解析，背景非同步比對解析
    if (item && !activeCreationTracker.sprintId && BetterJira.JiraApiService && typeof BetterJira.JiraApiService.resolveSprintId === 'function') {
      BetterJira.JiraApiService.resolveSprintId(item).then((id) => {
        if (id && activeCreationTracker) {
          activeCreationTracker.sprintId = id;
        }
      }).catch(() => {});
    }

    ensureCreationObserver();
  }

  let activeCreateModalObserver = null;
  let activeCreateModalPollTimer = null;

  /**
   * 尋找 Jira 原生「建立問題 / Create Issue」對話框（排除 BetterJira 自建 Modal）
   *
   * @returns {Element|null} 原生建立對話框節點
   */
  function findNativeCreateModal() {
    if (typeof document === 'undefined') return null;
    const isBjwtModal = (el) => {
      if (!el) return true;
      const id = String(el.id || '');
      const cls = typeof el.className === 'string' ? el.className : '';
      return id.startsWith('bjwt-') || /\bbjwt-/.test(cls);
    };

    const prioritySelectors = [
      '[data-testid="issue-create.ui.modal.modal-wrapper.modal"]',
      '[data-testid*="issue-create"][role="dialog"]',
      '#create-issue-dialog',
      '.jira-dialog[id*="create"]'
    ];
    for (const sel of prioritySelectors) {
      const el = document.querySelector(sel);
      if (el && !isBjwtModal(el)) return el;
    }

    const dialogs = Array.from(document.querySelectorAll('[role="dialog"], .jira-dialog'));
    for (const dlg of dialogs) {
      if (isBjwtModal(dlg)) continue;
      const hasCreateForm = Boolean(
        dlg.querySelector(
          '[data-testid*="issue-create"], [data-testid*="project-picker"], [data-testid*="space-picker"], [data-testid*="workspace-picker"], #project-field, #project-single-select, select[name="pid"], input[name="summary"], #summary'
        )
      );
      if (hasCreateForm) return dlg;
    }
    return null;
  }

  /**
   * 在 Jira 原生建立視窗中固定 Workspace / Project 欄位，避免使用者誤切工作區
   * 保留原生表單值與 React 狀態，僅鎖定互動並加上「已固定」標示
   *
   * @param {Element} modal - Jira 原生建立視窗節點
   * @returns {boolean} 是否成功找到並固定 Workspace 欄位
   */
  function lockWorkspaceFieldInModal(modal) {
    if (!modal) return false;

    const findWorkspaceContainer = () => {
      const explicitSelectors = [
        '[data-testid="issue-create.ui.modal.create-form.project-picker.container"]',
        '[data-testid="issue-create.ui.modal.create-form.space-picker.container"]',
        '[data-testid="issue-create.ui.modal.create-form.workspace-picker.container"]',
        '[data-testid*="project-picker.container"]',
        '[data-testid*="space-picker.container"]',
        '[data-testid*="workspace-picker.container"]',
        '[data-testid*="project-picker"]',
        '[data-testid*="space-picker"]',
        '[data-testid*="workspace-picker"]',
        '[data-testid*="field-project"]',
        '#project-single-select',
        '#project-field',
        'select[name="pid"]'
      ];
      for (const sel of explicitSelectors) {
        const el = modal.querySelector(sel);
        if (!el) continue;
        const fieldGroup = el.closest ? el.closest('.field-group') : null;
        if (fieldGroup && modal.contains(fieldGroup) && !fieldGroup.querySelector('#issuetype-single-select, [data-testid*="type-picker"]')) {
          return fieldGroup;
        }
        return el;
      }

      // 依 Label 文字比對（支援 Jira Cloud 的 Space / Workspace / 空間 / 專案）
      const labels = Array.from(modal.querySelectorAll('label, [data-testid*="label"]'));
      const workspaceLabel = labels.find((lbl) => {
        const txt = (lbl.textContent || '').replace(/\*/g, '').replace(/🔒.*$/, '').trim();
        return /^(專案|project|workspace|工作區|空間|space)$/i.test(txt);
      });
      if (workspaceLabel) {
        let cur = workspaceLabel.parentElement;
        while (cur && cur !== modal) {
          const hasControl = Boolean(cur.querySelector('input, select, [role="combobox"], [class*="control"]'));
          const allLabels = cur.querySelectorAll('label');
          if (hasControl && allLabels.length <= 1) {
            return cur;
          }
          if (allLabels.length > 1) break;
          cur = cur.parentElement;
        }
        return workspaceLabel.parentElement || null;
      }

      return null;
    };

    const container = findWorkspaceContainer();
    if (!container) return false;

    container.setAttribute('data-bjwt-workspace-locked', 'true');
    container.setAttribute('title', 'Workspace 已固定為目前專案');

    // 停用內部焦點與鍵盤開啟下拉，但不設 disabled 以免影響原生表單送出
    const interactiveEls = container.querySelectorAll('input, select, button, [role="combobox"]');
    interactiveEls.forEach((el) => {
      el.setAttribute('tabindex', '-1');
      el.setAttribute('aria-disabled', 'true');
    });

    if (container.getAttribute('data-bjwt-lock-bound') !== 'true') {
      container.setAttribute('data-bjwt-lock-bound', 'true');
      const blockEvent = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') {
          e.stopImmediatePropagation();
        }
      };
      container.addEventListener('mousedown', blockEvent, true);
      container.addEventListener('click', blockEvent, true);
      container.addEventListener('keydown', blockEvent, true);
    }

    if (!container.querySelector('.bjwt-native-workspace-lock-badge')) {
      const badge = document.createElement('span');
      badge.className = 'bjwt-native-workspace-lock-badge';
      badge.textContent = '🔒 已固定';
      const labelEl = container.querySelector('label');
      if (labelEl) {
        labelEl.appendChild(badge);
      } else {
        container.insertBefore(badge, container.firstChild);
      }
    }

    return true;
  }

  /**
   * 若原生表單內含原生 <select> 的 Epic / Parent 欄位，同步選取值（不強搶焦點）
   *
   * @param {Element} modal - Jira 原生建立視窗節點
   * @param {string} epicKey - 所選 Epic 編號
   */
  function attemptSyncNativeEpicSelect(modal, epicKey) {
    if (!modal) return;
    const selects = Array.from(modal.querySelectorAll('select'));
    const nativeEpicSelect = selects.find((s) => {
      if (s.id === 'bjwt-native-epic-select') return false;
      const name = (s.getAttribute('name') || '').toLowerCase();
      const id = (s.getAttribute('id') || '').toLowerCase();
      return name.includes('epic') || id.includes('epic') || name === 'parent' || id.includes('parent');
    });
    if (!nativeEpicSelect || !nativeEpicSelect.options) return;

    const targetOpt = Array.from(nativeEpicSelect.options).find((o) => {
      if (!epicKey) return o.value === '';
      return String(o.value).toUpperCase() === epicKey.toUpperCase() || (o.textContent || '').toUpperCase().includes(epicKey.toUpperCase());
    });
    if (targetOpt) {
      nativeEpicSelect.value = targetOpt.value;
      nativeEpicSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  /**
   * 於 Jira 原生建立視窗上方注入「Epic (大型工作)」選取器（支援即時關鍵字過濾）
   * 建立完成後會自動將卡片關聯至所選 Epic
   *
   * @param {Element} modal - Jira 原生建立視窗節點
   * @param {Object|null} [item=null] - 衝刺結構物件
   * @returns {boolean} 是否成功注入或已存在
   */
  function injectEpicSelectorInModal(modal, item = null) {
    if (!modal || typeof document === 'undefined') return false;
    const existing = modal.querySelector('#bjwt-native-epic-field');
    if (existing) return true;

    const { JiraApiService, TextUtils } = BetterJira;
    const escapeHtml =
      (TextUtils && typeof TextUtils.escapeHtml === 'function')
        ? TextUtils.escapeHtml
        : (s) => String(s || '');

    const fieldEl = document.createElement('div');
    fieldEl.id = 'bjwt-native-epic-field';
    fieldEl.className = 'bjwt-native-epic-field';
    fieldEl.innerHTML = `
      <div class="bjwt-native-epic-header">
        <label class="bjwt-native-epic-label" for="bjwt-native-epic-select">Epic (大型工作)</label>
        <span class="bjwt-native-epic-hint">選取後建立卡片時將自動關聯</span>
      </div>
      <div class="bjwt-native-epic-controls">
        <input
          type="text"
          id="bjwt-native-epic-filter"
          class="bjwt-native-epic-filter"
          placeholder="搜尋 Epic 編號或名稱..."
          autocomplete="off"
        />
        <select id="bjwt-native-epic-select" class="bjwt-native-epic-select">
          <option value="">(無 Epic / 載入中...)</option>
        </select>
      </div>
    `;

    // 決定插入位置：優先放在 Summary 欄位之前（緊接在 Workspace / 卡片類型下方）
    const formEl = modal.querySelector('form, [data-testid*="create-form"], .form-body');
    const summaryInput = modal.querySelector(
      'input[name="summary"], #summary, [data-testid*="summary-field"] input, [data-testid*="summary"] input'
    );
    let inserted = false;

    if (summaryInput && formEl) {
      let summaryBlock = summaryInput;
      while (summaryBlock && summaryBlock.parentElement && summaryBlock.parentElement !== formEl) {
        summaryBlock = summaryBlock.parentElement;
      }
      if (summaryBlock && summaryBlock.parentElement === formEl) {
        formEl.insertBefore(fieldEl, summaryBlock);
        inserted = true;
      }
    }

    if (!inserted && formEl) {
      formEl.insertBefore(fieldEl, formEl.firstChild);
      inserted = true;
    }

    if (!inserted) {
      modal.appendChild(fieldEl);
    }

    const filterInput = fieldEl.querySelector('#bjwt-native-epic-filter');
    const epicSelect = fieldEl.querySelector('#bjwt-native-epic-select');
    let allEpics = [];

    const renderOptions = (keyword = '') => {
      if (!epicSelect) return;
      const prevVal = epicSelect.value || (activeCreationTracker && activeCreationTracker.selectedEpicKey) || '';
      const kw = String(keyword || '').trim().toLowerCase();
      const filtered = kw
        ? allEpics.filter((ep) => ep.key.toLowerCase().includes(kw) || (ep.summary || '').toLowerCase().includes(kw))
        : allEpics;
      const opts = ['<option value="">(無 Epic)</option>'];
      filtered.forEach((ep) => {
        const label = ep.summary ? `${ep.key} - ${ep.summary}` : ep.key;
        opts.push(`<option value="${escapeHtml(ep.key)}">${escapeHtml(label)}</option>`);
      });
      epicSelect.innerHTML = opts.join('');
      if (prevVal && filtered.some((ep) => ep.key === prevVal)) {
        epicSelect.value = prevVal;
      }
    };

    if (filterInput) {
      filterInput.addEventListener('input', () => {
        renderOptions(filterInput.value);
      });
    }

    if (epicSelect) {
      epicSelect.addEventListener('change', () => {
        const chosen = (epicSelect.value || '').trim();
        if (activeCreationTracker) {
          activeCreationTracker.selectedEpicKey = chosen;
        }
        attemptSyncNativeEpicSelect(modal, chosen);
      });
    }

    // 非同步載入目前 Workspace 專案之 Epic 清單
    (async () => {
      if (!JiraApiService || typeof JiraApiService.fetchProjectEpics !== 'function') {
        renderOptions();
        return;
      }
      let projectKey = '';
      if (typeof JiraApiService.detectJiraContext === 'function') {
        const ctx = await JiraApiService.detectJiraContext().catch(() => ({ projectKey: '' }));
        projectKey = (ctx && ctx.projectKey) || '';
      }
      if (!projectKey && item && item.meta && item.meta.key) {
        const m = String(item.meta.key).match(/^([A-Z][A-Z0-9_]*)/);
        if (m) projectKey = m[1];
      }
      try {
        const list = await JiraApiService.fetchProjectEpics(projectKey);
        if (!fieldEl.isConnected && !modal.contains(fieldEl)) return;
        allEpics = Array.isArray(list) ? list : [];
        renderOptions(filterInput ? filterInput.value : '');
      } catch {
        if (fieldEl.isConnected || modal.contains(fieldEl)) {
          renderOptions();
        }
      }
    })();

    return true;
  }

  /**
   * 當 Jira 原生建立對話框跳出時，自動固定 Workspace、注入 Epic 選取器並選取當前衝刺
   *
   * @param {Object|null} [item=null] - 衝刺結構物件
   */
  function enhanceNativeCreateModal(item = null) {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
    if (
      typeof document.createElement === 'function' &&
      BetterJira.RuntimeStyles &&
      typeof BetterJira.RuntimeStyles.ensureRuntimeCriticalStyles === 'function'
    ) {
      BetterJira.RuntimeStyles.ensureRuntimeCriticalStyles();
    }

    const { cleanSprintTitle } = BetterJira.TextUtils || {};
    const sprintTitle = item && item.meta
      ? ((cleanSprintTitle ? cleanSprintTitle(item.meta.title) : item.meta.title) || '')
      : '';
    const sprintId = (item && item.meta && item.meta.sprintId) || '';

    if (activeCreateModalPollTimer) {
      clearInterval(activeCreateModalPollTimer);
      activeCreateModalPollTimer = null;
    }

    if (activeCreateModalObserver) {
      try {
        activeCreateModalObserver.disconnect();
      } catch {
        // ignore
      }
      activeCreateModalObserver = null;
    }

    let attempts = 0;
    const maxAttempts = 20;
    let sprintFilled = !item;

    const applyEnhancements = (modal) => {
      lockWorkspaceFieldInModal(modal);
      injectEpicSelectorInModal(modal, item);
      if (!sprintFilled && item) {
        sprintFilled = attemptFillSprintField(modal, sprintTitle, sprintId);
      }
    };

    activeCreateModalPollTimer = setInterval(() => {
      attempts++;
      if (attempts > maxAttempts) {
        clearInterval(activeCreateModalPollTimer);
        activeCreateModalPollTimer = null;
        return;
      }

      const modal = findNativeCreateModal();
      if (!modal) return;

      clearInterval(activeCreateModalPollTimer);
      activeCreateModalPollTimer = null;
      applyEnhancements(modal);

      // 監聽原生 Modal 內部重新渲染（例如切換卡片類型時），維持 Workspace 鎖定與 Epic 選取器
      try {
        let recheckScheduled = false;
        const obs = new MutationObserver(() => {
          if (!modal.isConnected) {
            obs.disconnect();
            if (activeCreateModalObserver === obs) activeCreateModalObserver = null;
            return;
          }
          if (recheckScheduled) return;
          recheckScheduled = true;
          setTimeout(() => {
            recheckScheduled = false;
            if (modal.isConnected) {
              applyEnhancements(modal);
            }
          }, 80);
        });
        obs.observe(modal, { childList: true, subtree: true });
        activeCreateModalObserver = obs;
      } catch {
        // ignore
      }
    }, 250);
  }

  /**
   * 向下相容別名：呼叫 enhanceNativeCreateModal
   *
   * @param {Object} item - 衝刺結構物件
   */
  function autoFillSprintInModal(item) {
    enhanceNativeCreateModal(item);
  }

  /**
   * 於建立對話框內尋找並選取衝刺欄位
   */
  function attemptFillSprintField(modal, sprintTitle, sprintId) {
    if (!modal) return false;

    // 1. 檢查原生 <select>
    const selects = Array.from(modal.querySelectorAll('select'));
    const sprintSelect = selects.find((s) => {
      const name = (s.getAttribute('name') || '').toLowerCase();
      const id = (s.getAttribute('id') || '').toLowerCase();
      return name.includes('sprint') || name.includes('10020') || id.includes('sprint') || id.includes('10020');
    });

    if (sprintSelect && sprintSelect.options) {
      const opt = Array.from(sprintSelect.options).find(
        (o) =>
          (sprintId && String(o.value) === String(sprintId)) ||
          (sprintTitle && o.textContent.toLowerCase().includes(sprintTitle.toLowerCase()))
      );
      if (opt && sprintSelect.value !== opt.value) {
        sprintSelect.value = opt.value;
        sprintSelect.dispatchEvent(new Event('change', { bubbles: true }));
        sprintSelect.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      }
    }

    // 2. 檢查 Atlaskit / React-Select 容器
    const labels = Array.from(modal.querySelectorAll('label, [data-testid*="label"]'));
    const sprintLabel = labels.find((l) => /sprint|衝刺/i.test(l.textContent || ''));
    const fieldContainer =
      modal.querySelector('[data-testid*="sprint-select"], [data-testid*="field-sprint"], [id*="customfield_10020"]') ||
      (sprintLabel ? sprintLabel.closest('[data-testid*="form-field"], .field-group, div') : null);

    if (fieldContainer) {
      const currentText = (fieldContainer.textContent || '').trim().toLowerCase();
      if (sprintTitle && currentText.includes(sprintTitle.toLowerCase())) {
        return true;
      }

      const input = fieldContainer.querySelector('input[id*="react-select"], input[id*="sprint"], input');
      if (input && typeof input.focus === 'function') {
        input.focus();
        const control = fieldContainer.querySelector('[class*="control"], [class*="select__control"]') || input;
        control.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));

        setTimeout(() => {
          const menuOptions = Array.from(
            document.querySelectorAll('[data-testid*="select-option"], [class*="-option"], [role="option"]')
          );
          const targetOpt = menuOptions.find((o) => {
            const t = (o.textContent || '').trim().toLowerCase();
            return (sprintTitle && t.includes(sprintTitle.toLowerCase())) || (sprintId && t.includes(String(sprintId)));
          });
          if (targetOpt && typeof targetOpt.click === 'function') {
            targetOpt.click();
          }
        }, 120);
        return true;
      }
    }

    return false;
  }

  /**
   * 觸發 Jira 原生「建立問題 (Create Issue)」操作
   * 依序嘗試 Jira 頂部導航列之全域「建立 / Create」按鈕、導航列文字按鈕或原生快捷鍵 'c'，
   * 同時註冊當前衝刺自動指派與建立對話框自動選取衝刺。
   *
   * @param {Object|null} [item=null] - 衝刺結構物件
   * @returns {boolean} 是否成功觸發按鈕或分發快捷鍵
   */
  function triggerCreateIssue(item = null) {
    startSprintCreationTracking(item);

    // 1. 優先尋找 Jira 頂部導航列之全域「建立 / Create」按鈕
    const globalCreateSelectors = [
      '#createGlobalItem',
      '[data-testid="atlassian-navigation--create"]',
      '[data-testid="atlassian-navigation--primary-actions--create"]',
      '#create-menu',
      '#quick-create-button',
      'button[aria-label="Create"]',
      'button[aria-label="建立"]',
      'button[aria-label*="Create issue"]',
      'button[aria-label*="建立問題"]'
    ];

    let triggered = false;
    for (const selector of globalCreateSelectors) {
      const btn = document.querySelector(selector);
      if (btn && typeof btn.click === 'function') {
        btn.click();
        triggered = true;
        break;
      }
    }

    // 2. 尋找頂部導航列包含「建立」或「Create」文字的按鈕
    if (!triggered) {
      const navButtons = Array.from(
        document.querySelectorAll('header button, nav button, [role="banner"] button, [data-testid*="navigation"] button')
      );
      const matchedNavBtn = navButtons.find((btn) => {
        const text = (btn.textContent || '').trim();
        const aria = btn.getAttribute('aria-label') || '';
        return /^(建立|create)$/i.test(text) || /^(建立|create)/i.test(aria);
      });
      if (matchedNavBtn && typeof matchedNavBtn.click === 'function') {
        matchedNavBtn.click();
        triggered = true;
      }
    }

    // 3. 嘗試衝刺容器或 partner 內部的原生建立按鈕（若存在且非自定義檢視內的按鈕）
    if (!triggered && item) {
      const containers = [item.branch, item.headerPartner].filter(Boolean);
      for (const container of containers) {
        const nativeBtn = container.querySelector(
          'button[data-testid*="create-issue"], button[data-testid*="inline-issue-create"], .ghx-create-issue, button[aria-label*="建立"], button[aria-label*="Create"]'
        );
        if (nativeBtn && !nativeBtn.classList.contains('bjwt-active-create-btn')) {
          nativeBtn.click();
          triggered = true;
          break;
        }
      }
    }

    // 4. 退回方案：分發 Jira 原生快捷鍵 'c' 觸發建立對話框
    if (!triggered) {
      try {
        const activeEl = document.activeElement;
        if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable)) {
          activeEl.blur();
        }
        const keyboardEvent = new KeyboardEvent('keydown', {
          key: 'c',
          code: 'KeyC',
          keyCode: 67,
          which: 67,
          bubbles: true,
          cancelable: true
        });
        document.dispatchEvent(keyboardEvent);
        triggered = true;
      } catch {
        triggered = false;
      }
    }

    if (triggered) {
      enhanceNativeCreateModal(item);
    }

    return triggered;
  }

  /**
   * 渲染未結束衝刺的自定義卡片檢視 (與歷史衝刺一體呈現，並即時連動 Jira 原生篩選搜尋區)
   *
   * @param {Object} item - 衝刺結構物件
   * @param {Object|null} [nativeFilter=null] - 原生篩選狀態物件
   */
  function renderActiveSprintBranch(item, nativeFilter = null) {
    const { TextUtils, SprintStatsService, FilterService, FrontendFilterService, FilterToolbarComponent, IssueStore, IssueCardComponent, IssueModalComponent, QuickEditPopoverComponent, CardContextMenuComponent, LayoutManager } = BetterJira;
    const { cleanSprintTitle, cleanSummaryText, escapeHtml } = TextUtils;
    const { calculateSprintStatistics } = SprintStatsService;
    const { getNativeBacklogFilterState } = FilterService;
    const { renderIssueCardHtml } = IssueCardComponent;
    const { openHistoricalIssueDetailModal } = IssueModalComponent;

    const branchEl = item.branch;
    if (!branchEl) return;

    const key = item.meta.key;
    const activeNativeFilter = nativeFilter || getNativeBacklogFilterState();

    // 每次渲染前皆確保與最新原生 DOM 及篩選狀態同步 (純畫面計算，不重複觸發 API 請求)
    if (LayoutManager && typeof LayoutManager.resolveSprintIssuesForLayout === 'function') {
      LayoutManager.resolveSprintIssuesForLayout(item, activeNativeFilter, false);
    }
    const sprintData = IssueStore.getActiveSprintCache(key);
    if (!sprintData) return;

    // 確保快取中的所有卡片標題皆經過深度去重清理
    if (Array.isArray(sprintData.issues)) {
      sprintData.issues.forEach((iss) => {
        if (iss && iss.summary) {
          iss.summary = cleanSummaryText(iss.summary);
        }
      });
    }

    // 從原生標頭提取日期區間 (例如 "22 10月 - 4 11月")
    let dateRange = sprintData.dateRange || '';
    const headerNodes = [
      item.headerPartner,
      branchEl.querySelector('[data-testid*="header"], .ghx-backlog-header, header')
    ].filter(Boolean);

    if (!dateRange) {
      for (const hdr of headerNodes) {
        const text = (hdr.innerText || hdr.textContent || '').replace(/\s+/g, ' ');
        const dateMatch =
          text.match(/(\d{1,4}[-/年\s]?\d{1,2}[-/月\s]?\d{1,2}[日]?\s*[-~至到–—]\s*\d{1,4}[-/年\s]?\d{1,2}[-/月\s]?\d{1,2}[日]?)/i) ||
          text.match(/(\d{1,2}\s*[^\d\s\(\)]+\s*[-~至到–—]\s*\d{1,2}\s*[^\d\s\(\)]+)/i);
        if (dateMatch) {
          dateRange = dateMatch[1].trim();
          break;
        }
      }
      sprintData.dateRange = dateRange;
    }

    // 尋找原生「完成衝刺」或「開始衝刺」按鈕以利在自定義 Banner 中支援轉發點擊
    let nativeCompleteBtn = null;
    let nativeStartBtn = null;
    for (const hdr of headerNodes) {
      const btns = Array.from(hdr.querySelectorAll('button, [role="button"], a, input[type="button"]'));
      if (!nativeCompleteBtn) {
        nativeCompleteBtn = btns.find(
          (b) =>
            /完成衝刺|complete sprint/i.test((b.textContent || b.value || '').trim()) ||
            (b.getAttribute('data-testid') || '').includes('complete-sprint')
        );
      }
      if (!nativeStartBtn) {
        nativeStartBtn = btns.find(
          (b) =>
            /開始衝刺|start sprint/i.test((b.textContent || b.value || '').trim()) ||
            (b.getAttribute('data-testid') || '').includes('start-sprint')
        );
      }
    }

    // 建立或取得自定義容器
    let customView = branchEl.querySelector('.bjwt-active-sprint-custom-view');
    if (!customView) {
      customView = document.createElement('div');
      customView.className = 'bjwt-active-sprint-custom-view';
      customView.setAttribute('data-bjwt-custom-view', 'true');
      branchEl.appendChild(customView);
    }

    // 取得衝刺完整未篩選卡片清單 (母體卡片池優先，確保選單中人員與類型 100% 完整列出，嚴格排除子任務)
    const rawCandidateIssues =
      Array.isArray(sprintData.rawIssues) && sprintData.rawIssues.length > 0
        ? sprintData.rawIssues
        : Array.isArray(sprintData.allApiIssues) && sprintData.allApiIssues.length > 0
        ? sprintData.allApiIssues.map((iss) => IssueStore.mergeAndCacheIssue(iss))
        : sprintData.issues || [];
    const isDeleted = (iss) => Boolean(iss && IssueStore && typeof IssueStore.isIssueDeleted === 'function' && IssueStore.isIssueDeleted(iss.key));
    const isExcluded = (iss) => Boolean(
      !iss ||
      iss.isSubtask ||
      iss.isEpic ||
      (IssueStore && typeof IssueStore.isExcludedSprintIssue === 'function' && IssueStore.isExcludedSprintIssue(iss))
    );
    const allIssues = rawCandidateIssues.filter((iss) => !isExcluded(iss) && !isDeleted(iss));

    // 透過純前端篩選服務多維度過濾卡片
    const visibleIssues = (
      FrontendFilterService && typeof FrontendFilterService.filterIssues === 'function'
        ? FrontendFilterService.filterIssues(allIssues)
        : allIssues
    ).filter((iss) => !isExcluded(iss));

    // 點數與數量統計完全依據目前篩選後可見的卡片計算
    const stats = calculateSprintStatistics(visibleIssues);
    const displayTitle = cleanSprintTitle(sprintData.title);

    const issuesSig = visibleIssues
      .map(
        (i) =>
          `${i.key}:${i.summary}:${i.statusName}:${i.statusCategory || ''}:${i.storyPoints ?? ''}:${i.priorityName || ''}:${i.priorityIcon || ''}:${i.prioritySvg || ''}:${i.issueTypeName || ''}:${i.issueTypeIcon || ''}:${i.parentKey || ''}:${i.parentSummary || ''}:${i.dueDate || ''}:${i.isUnassigned ? 'U' : 'A'}:${i.assigneeName || ''}:${i.assigneeInitials || ''}:${i.assigneeAvatar || ''}:${i.assigneeBgColor || ''}`
      )
      .join('|');

    const currentTheme = LayoutManager ? LayoutManager.getCurrentTheme() : 'Default';
    const frontendFilterSig = FrontendFilterService ? JSON.stringify(FrontendFilterService.getState()) : '';
    const filterOptions = FrontendFilterService ? FrontendFilterService.extractFilterOptions(allIssues) : null;
    const optionsSig = filterOptions
      ? `${filterOptions.assignees.length}:${filterOptions.types.length}:${allIssues.length}`
      : '';

    const resolvedSprintState = (item.meta && item.meta.sprintState) || 'future';
    const sig = JSON.stringify({
      key,
      sprintState: resolvedSprintState,
      count: visibleIssues.length,
      points: stats.totalPoints,
      fromApi: Boolean(sprintData.fromApi),
      apiSyncing: Boolean(sprintData.apiSyncing),
      nativeFilterSig: activeNativeFilter.sig,
      frontendFilterSig,
      optionsSig,
      issuesSig,
      dateRange,
      theme: currentTheme
    });

    if (customView.getAttribute('data-bjwt-render-sig') === sig) {
      return;
    }
    customView.setAttribute('data-bjwt-render-sig', sig);

    const isBacklogPool = /backlog|待辦池|待辦事項/i.test(sprintData.title);
    const isFuture = isBacklogPool || resolvedSprintState !== 'active';
    const badgeText = isBacklogPool ? '待辦池' : (isFuture ? '未開始' : '進行中');
    const badgeClass = isFuture ? 'badge-future' : 'badge-active';

    const prevScrollBody = customView.querySelector('.bjwt-sprint-scroll-body');
    const prevScrollTop = prevScrollBody ? prevScrollBody.scrollTop : 0;

    customView.innerHTML = `
      <div class="bjwt-history-sprint-container sprint-container">
        <!-- 全新設計的 Sprint 標題 Banner (固定於右側欄最上方，與歷史衝刺一體呈現) -->
        <div class="bjwt-history-sprint-banner">
          <div class="bjwt-history-banner-main">
            <span class="bjwt-history-banner-badge ${badgeClass}">
              <svg class="bjwt-icon-svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              ${badgeText}
            </span>
            <h2 class="bjwt-history-banner-title">${escapeHtml(displayTitle)}</h2>
            ${dateRange ? `<span class="bjwt-history-banner-dates">${escapeHtml(dateRange)}</span>` : ''}
            <span class="bjwt-history-banner-stats">
              (${stats.totalIssues} 個工作項目 · 共 ${stats.totalPoints} 點)
            </span>
          </div>
          <div class="bjwt-history-banner-controls">
            <span class="bjwt-history-status-counters" title="Story Points (待辦 / 進行中 / 完成)">
              <span class="bjwt-counter-pill counter-todo" title="待辦: ${stats.todoPoints} 點 (${stats.todoCount} 個工作項目)">${stats.todoPoints}</span>
              <span class="bjwt-counter-pill counter-inprogress" title="進行中: ${stats.inProgressPoints} 點 (${stats.inProgressCount} 個工作項目)">${stats.inProgressPoints}</span>
              <span class="bjwt-counter-pill counter-done" title="完成: ${stats.donePoints} 點 (${stats.doneCount} 個工作項目)">${stats.donePoints}</span>
            </span>
            <button type="button" class="bjwt-active-create-btn" title="在此衝刺新增卡片">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              新增卡片
            </button>
            <button type="button" class="bjwt-history-refresh-btn" title="從 Jira 重新同步此衝刺">
              ↻ 重新整理
            </button>
            ${
              nativeCompleteBtn
                ? `<button type="button" class="bjwt-active-complete-btn" title="完成此衝刺">完成衝刺</button>`
                : (nativeStartBtn
                    ? `<button type="button" class="bjwt-active-start-btn" title="開始此衝刺">開始衝刺</button>`
                    : '')
            }
          </div>
        </div>
        <div class="bjwt-sprint-scroll-body">
          ${
            sprintData.goal
              ? `<div class="bjwt-history-sprint-goal"><strong>衝刺目標：</strong>${escapeHtml(sprintData.goal)}</div>`
              : ''
          }
          <div class="bjwt-history-card-list">
            ${
              visibleIssues.length === 0
                ? (sprintData.apiSyncing
                    ? `<div class="bjwt-history-empty-cards"><span class="bjwt-spinner-inline">⏳</span> 正在從 Jira 同步此衝刺卡片資料...</div>`
                    : `<div class="bjwt-history-empty-cards">目前沒有符合搜尋與篩選條件的卡片。您可以點選左側其他衝刺查看結果，或點擊上方「清除篩選」。</div>`)
                : visibleIssues.map(renderIssueCardHtml).join('')
            }
          </div>
        </div>
      </div>
    `;

    if (prevScrollTop > 0) {
      const nextScrollBody = customView.querySelector('.bjwt-sprint-scroll-body');
      if (nextScrollBody) {
        nextScrollBody.scrollTop = prevScrollTop;
      }
    }

    // 綁定重新整理按鈕
    const refreshBtn = customView.querySelector('.bjwt-history-refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.textContent = '同步中...';
        if (IssueStore && typeof IssueStore.clearUserOverrides === 'function') {
          IssueStore.clearUserOverrides();
        }
        customView.removeAttribute('data-bjwt-render-sig');
        await syncActiveSprintIssuesFromApi(item, true);
        if (LayoutManager && typeof LayoutManager.scheduleLayoutRefresh === 'function') {
          LayoutManager.scheduleLayoutRefresh();
        }
        refreshBtn.disabled = false;
        refreshBtn.textContent = '↻ 重新整理';
      });
    }

    // 綁定完成衝刺按鈕
    const completeBtn = customView.querySelector('.bjwt-active-complete-btn');
    if (completeBtn && nativeCompleteBtn) {
      completeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        nativeCompleteBtn.click();
      });
    }

    // 綁定開始衝刺按鈕
    const startBtn = customView.querySelector('.bjwt-active-start-btn');
    if (startBtn && nativeStartBtn) {
      startBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        nativeStartBtn.click();
      });
    }

    // 綁定新增卡片按鈕 (頂部 Banner 控制列按鈕 -> 開啟 Jira 原生建立視窗，固定 Workspace 並支援 Epic 選取)
    const createBtn = customView.querySelector('.bjwt-active-create-btn');
    if (createBtn) {
      createBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        triggerCreateIssue(item);
      });
    }

    // 綁定卡片點擊事件以置中 Modal 預覽
    customView.querySelectorAll('.bjwt-history-card').forEach((cardEl) => {
      const issueKey = cardEl.getAttribute('data-bjwt-history-issue-key');
      const issueObj =
        visibleIssues.find((i) => i.key === issueKey) ||
        sprintData.issues.find((i) => i.key === issueKey);
      const handleActivate = (e) => {
        const latestIssue =
          (IssueStore && typeof IssueStore.getCachedIssue === 'function' && IssueStore.getCachedIssue(issueKey)) ||
          issueObj;
        // 檢查是否點擊了快速編輯欄位 (類型、狀態、StoryPoint、優先度、指派人員)
        const quickEditTarget = e.target && e.target.closest ? e.target.closest('[data-bjwt-quick-edit]') : null;
        if (quickEditTarget) {
          e.preventDefault();
          e.stopPropagation();
          const editType = quickEditTarget.getAttribute('data-bjwt-quick-edit');
          if (QuickEditPopoverComponent && typeof QuickEditPopoverComponent.open === 'function') {
            QuickEditPopoverComponent.open(quickEditTarget, issueKey, editType, latestIssue);
          }
          return;
        }

        e.preventDefault();
        e.stopPropagation();
        if (issueKey) {
          openHistoricalIssueDetailModal(issueKey, latestIssue);
        }
      };
      cardEl.addEventListener('click', handleActivate);
      cardEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleActivate(e);
        }
      });
      cardEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const summaryText =
          (issueObj && (issueObj.summary || issueObj.cleanSummary)) ||
          cardEl.getAttribute('data-bjwt-issue-summary') ||
          (cardEl.querySelector('.bjwt-history-card-summary') && cardEl.querySelector('.bjwt-history-card-summary').textContent.trim()) ||
          '';
        if (CardContextMenuComponent && typeof CardContextMenuComponent.open === 'function') {
          CardContextMenuComponent.open(e.clientX, e.clientY, {
            key: issueKey,
            summary: summaryText,
            sprintItem: item,
            sprintTitle: (sprintData && sprintData.title) || (item && item.meta && item.meta.title) || '',
            sprintId: (item && item.meta && item.meta.sprintId) || (sprintData && sprintData.sprintId) || ''
          });
        }
      });
    });
  }

  BetterJira.ActiveSprintView = {
    syncActiveSprintIssuesFromApi,
    renderActiveSprintBranch,
    triggerCreateIssue,
    startSprintCreationTracking,
    handleNewlyCreatedIssue,
    showSprintCreationToast,
    findNativeCreateModal,
    lockWorkspaceFieldInModal,
    injectEpicSelectorInModal,
    enhanceNativeCreateModal
  };
})();
