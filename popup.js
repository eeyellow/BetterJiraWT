/**
 * @fileoverview BetterJiraWT Popup 選單邏輯
 * 提供待辦事項網址設定、快捷功能開關與跨頁面設定同步。
 * @module popup
 */

document.addEventListener('DOMContentLoaded', async () => {
  const settingsToggleBtn = document.getElementById('settingsToggleBtn');
  const settingsSubmenu = document.getElementById('settingsSubmenu');

  const openBacklogModalBtn = document.getElementById('openBacklogModalBtn');
  const backlogModal = document.getElementById('backlogModal');
  const closeBacklogModalBtn = document.getElementById('closeBacklogModalBtn');
  const cancelBacklogBtn = document.getElementById('cancelBacklogBtn');
  const saveBacklogBtn = document.getElementById('saveBacklogBtn');
  const backlogUrlInput = document.getElementById('backlogUrlInput');
  const backlogUrlPreview = document.getElementById('backlogUrlPreview');
  const useCurrentTabUrlBtn = document.getElementById('useCurrentTabUrlBtn');
  const useExampleUrlBtn = document.getElementById('useExampleUrlBtn');

  const openDefaultSprintModalBtn = document.getElementById('openDefaultSprintModalBtn');
  const defaultSprintModal = document.getElementById('defaultSprintModal');
  const closeDefaultSprintModalBtn = document.getElementById('closeDefaultSprintModalBtn');
  const cancelDefaultSprintBtn = document.getElementById('cancelDefaultSprintBtn');
  const saveDefaultSprintBtn = document.getElementById('saveDefaultSprintBtn');
  const defaultSprintInput = document.getElementById('defaultSprintInput');
  const defaultSprintPreview = document.getElementById('defaultSprintPreview');

  const openAssigneesModalBtn = document.getElementById('openAssigneesModalBtn');
  const assigneesModal = document.getElementById('assigneesModal');
  const closeAssigneesModalBtn = document.getElementById('closeAssigneesModalBtn');
  const cancelAssigneesBtn = document.getElementById('cancelAssigneesBtn');
  const saveAssigneesBtn = document.getElementById('saveAssigneesBtn');
  const newAssigneeNameInput = document.getElementById('newAssigneeNameInput');
  const newAssigneeEmailInput = document.getElementById('newAssigneeEmailInput');
  const addAssigneeBtn = document.getElementById('addAssigneeBtn');
  const clearAllAssigneesBtn = document.getElementById('clearAllAssigneesBtn');
  const assigneesList = document.getElementById('assigneesList');
  const assigneesCount = document.getElementById('assigneesCount');
  const assigneesPreview = document.getElementById('assigneesPreview');

  const openFontsModalBtn = document.getElementById('openFontsModalBtn');
  const fontsModal = document.getElementById('fontsModal');
  const closeFontsModalBtn = document.getElementById('closeFontsModalBtn');
  const saveFontsBtn = document.getElementById('saveFontsBtn');
  const newFontNameInput = document.getElementById('newFontNameInput');
  const addFontBtn = document.getElementById('addFontBtn');
  const resetDefaultFontsBtn = document.getElementById('resetDefaultFontsBtn');
  const fontsList = document.getElementById('fontsList');
  const fontsCount = document.getElementById('fontsCount');
  const fontsPreview = document.getElementById('fontsPreview');
  const fontLivePreviewSample = document.getElementById('fontLivePreviewSample');

  const openBgColorModalBtn = document.getElementById('openBgColorModalBtn');
  const bgColorModal = document.getElementById('bgColorModal');
  const closeBgColorModalBtn = document.getElementById('closeBgColorModalBtn');
  const saveBgColorBtn = document.getElementById('saveBgColorBtn');
  const bgPresetList = document.getElementById('bgPresetList');
  const bgColorPicker = document.getElementById('bgColorPicker');
  const bgColorHexInput = document.getElementById('bgColorHexInput');
  const applyCustomBgColorBtn = document.getElementById('applyCustomBgColorBtn');
  const bgColorPreview = document.getElementById('bgColorPreview');
  const bgColorLivePreview = document.getElementById('bgColorLivePreview');
  const bgPreviewHeader = document.getElementById('bgPreviewHeader');
  const bgPreviewBody = document.getElementById('bgPreviewBody');
  const bgPreviewCard = document.getElementById('bgPreviewCard');
  const bgPreviewKey = document.getElementById('bgPreviewKey');
  const bgPreviewText = document.getElementById('bgPreviewText');

  let modalAssignees = [];
  let modalFonts = [];
  let draggingFontIndex = null;
  let modalBgColor = 'auto';

  const powerToggle = document.getElementById('powerToggle');
  const powerStatusDesc = document.getElementById('powerStatusDesc');

  const statusText = document.getElementById('statusText');

  const EXAMPLE_URL = 'https://your-domain.atlassian.net/jira/software/projects/PROJ/boards/1/backlog';

  let currentSettings = await BetterJiraDB.getSettings();
  renderUI(currentSettings);

  // 0. 快捷開啟/關閉切換
  if (powerToggle) {
    powerToggle.addEventListener('change', async () => {
      const isEnabled = powerToggle.checked;
      currentSettings = await BetterJiraDB.saveSetting('enabled', isEnabled);
      renderUI(currentSettings);
      notifyActiveTabs(currentSettings);
      setStatusMessage(isEnabled ? '已啟用 BetterJiraWT 擴充功能' : '已關閉 BetterJiraWT (恢復 Jira 原生版面)');
    });
  }

  // 1. 設定 選單展開/收合
  settingsToggleBtn.addEventListener('click', () => {
    const isExpanded = settingsToggleBtn.classList.toggle('expanded');
    settingsSubmenu.classList.toggle('collapsed', !isExpanded);
  });

  // 1.1 待辦事項網址 Modal 開關
  openBacklogModalBtn.addEventListener('click', () => {
    backlogUrlInput.value = currentSettings.backlogUrl || '';
    backlogModal.classList.remove('hidden');
    backlogUrlInput.focus();
  });

  function closeBacklogModal() {
    backlogModal.classList.add('hidden');
  }

  closeBacklogModalBtn.addEventListener('click', closeBacklogModal);
  cancelBacklogBtn.addEventListener('click', closeBacklogModal);

  // 快捷：帶入目前分頁網址
  useCurrentTabUrlBtn.addEventListener('click', () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs && tabs[0] && tabs[0].url) {
          backlogUrlInput.value = tabs[0].url;
          backlogUrlInput.focus();
        }
      });
    }
  });

  // 快捷：填入範例網址
  useExampleUrlBtn.addEventListener('click', () => {
    backlogUrlInput.value = EXAMPLE_URL;
    backlogUrlInput.focus();
  });

  // 儲存待辦事項網址至 IndexedDB
  saveBacklogBtn.addEventListener('click', async () => {
    const urlValue = backlogUrlInput.value.trim();
    currentSettings = await BetterJiraDB.saveSetting('backlogUrl', urlValue);
    renderUI(currentSettings);
    notifyActiveTabs(currentSettings);
    setStatusMessage('已儲存「待辦事項網址」至 IndexedDB');
    closeBacklogModal();
  });

  backlogUrlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveBacklogBtn.click();
    }
  });

  // 1.2 預設 Sprint Modal 開關
  openDefaultSprintModalBtn.addEventListener('click', () => {
    defaultSprintInput.value = currentSettings.defaultSprint || '';
    defaultSprintModal.classList.remove('hidden');
    defaultSprintInput.focus();
  });

  function closeDefaultSprintModal() {
    defaultSprintModal.classList.add('hidden');
  }

  closeDefaultSprintModalBtn.addEventListener('click', closeDefaultSprintModal);
  cancelDefaultSprintBtn.addEventListener('click', closeDefaultSprintModal);

  // 儲存預設 Sprint 至 IndexedDB
  saveDefaultSprintBtn.addEventListener('click', async () => {
    const sprintVal = defaultSprintInput.value.trim();
    currentSettings = await BetterJiraDB.saveSetting('defaultSprint', sprintVal);
    renderUI(currentSettings);
    notifyActiveTabs(currentSettings);
    setStatusMessage('已儲存「預設 Sprint」至 IndexedDB');
    closeDefaultSprintModal();
  });

  defaultSprintInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveDefaultSprintBtn.click();
    }
  });

  // 1.3 經辦人名單 Modal 開關與互動
  function renderModalAssigneesList() {
    if (!assigneesList) return;
    assigneesList.innerHTML = '';
    if (assigneesCount) {
      assigneesCount.textContent = String(modalAssignees.length);
    }

    if (modalAssignees.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'assignees-empty-placeholder';
      emptyEl.textContent = '尚未新增任何人員，請在上方輸入名稱與 Email 後點擊「新增」';
      assigneesList.appendChild(emptyEl);
      return;
    }

    modalAssignees.forEach((member, index) => {
      const itemEl = document.createElement('div');
      itemEl.className = 'assignee-item';

      const infoEl = document.createElement('div');
      infoEl.className = 'assignee-item-info';

      const nameEl = document.createElement('span');
      nameEl.className = 'assignee-item-name';
      nameEl.textContent = member.name;

      infoEl.appendChild(nameEl);

      if (member.email) {
        const emailEl = document.createElement('span');
        emailEl.className = 'assignee-item-email';
        emailEl.textContent = member.email;
        infoEl.appendChild(emailEl);
      }

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'assignee-remove-btn';
      removeBtn.title = '刪除此人員';
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', () => {
        modalAssignees.splice(index, 1);
        renderModalAssigneesList();
      });

      itemEl.appendChild(infoEl);
      itemEl.appendChild(removeBtn);
      assigneesList.appendChild(itemEl);
    });
  }

  function handleAddNewAssignee() {
    const name = (newAssigneeNameInput.value || '').trim();
    const email = (newAssigneeEmailInput.value || '').trim();

    if (!name) {
      newAssigneeNameInput.focus();
      return;
    }

    // 檢查是否重複名稱
    const isDuplicate = modalAssignees.some(
      (m) => m.name.toLowerCase() === name.toLowerCase() || (email && m.email && m.email.toLowerCase() === email.toLowerCase())
    );
    if (isDuplicate) {
      setStatusMessage(`人員「${name}」已在名單中`);
    }

    modalAssignees.push({ name, email });
    newAssigneeNameInput.value = '';
    newAssigneeEmailInput.value = '';
    newAssigneeNameInput.focus();
    renderModalAssigneesList();
  }

  if (openAssigneesModalBtn && assigneesModal) {
    openAssigneesModalBtn.addEventListener('click', () => {
      modalAssignees = Array.isArray(currentSettings.customAssignees)
        ? JSON.parse(JSON.stringify(currentSettings.customAssignees))
        : [];
      renderModalAssigneesList();
      assigneesModal.classList.remove('hidden');
      if (newAssigneeNameInput) newAssigneeNameInput.focus();
    });

    const closeAssigneesModal = () => {
      assigneesModal.classList.add('hidden');
    };

    if (closeAssigneesModalBtn) closeAssigneesModalBtn.addEventListener('click', closeAssigneesModal);
    if (cancelAssigneesBtn) cancelAssigneesBtn.addEventListener('click', closeAssigneesModal);

    if (addAssigneeBtn) {
      addAssigneeBtn.addEventListener('click', handleAddNewAssignee);
    }

    if (newAssigneeNameInput) {
      newAssigneeNameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (newAssigneeEmailInput && !newAssigneeEmailInput.value) {
            newAssigneeEmailInput.focus();
          } else {
            handleAddNewAssignee();
          }
        }
      });
    }

    if (newAssigneeEmailInput) {
      newAssigneeEmailInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAddNewAssignee();
        }
      });
    }

    if (clearAllAssigneesBtn) {
      clearAllAssigneesBtn.addEventListener('click', () => {
        modalAssignees = [];
        renderModalAssigneesList();
      });
    }

    if (saveAssigneesBtn) {
      saveAssigneesBtn.addEventListener('click', async () => {
        currentSettings = await BetterJiraDB.saveSetting('customAssignees', modalAssignees);
        renderUI(currentSettings);
        notifyActiveTabs(currentSettings);
        setStatusMessage(`已儲存「經辦人名單」至 IndexedDB (共 ${modalAssignees.length} 位)`);
        closeAssigneesModal();
      });
    }
  }

  // 1.4 左右側欄字型 Modal 開關、排序與手動新增互動
  function moveFontItem(fromIdx, toIdx) {
    if (
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= modalFonts.length ||
      toIdx >= modalFonts.length ||
      fromIdx === toIdx
    ) {
      return;
    }
    const [moved] = modalFonts.splice(fromIdx, 1);
    modalFonts.splice(toIdx, 0, moved);
    renderModalFontsList();
  }

  function renderModalFontsList() {
    if (!fontsList) return;
    fontsList.innerHTML = '';
    if (fontsCount) {
      fontsCount.textContent = String(modalFonts.length);
    }
    if (fontLivePreviewSample) {
      fontLivePreviewSample.style.fontFamily = BetterJiraDB.buildSidebarFontFamily(modalFonts);
    }

    if (modalFonts.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'assignees-empty-placeholder';
      emptyEl.textContent = '目前清單為空，請手動加入字型或點擊「恢復預設」';
      fontsList.appendChild(emptyEl);
      return;
    }

    modalFonts.forEach((fontName, index) => {
      const itemEl = document.createElement('div');
      itemEl.className = 'font-item';
      itemEl.draggable = true;
      itemEl.dataset.index = String(index);

      const leftEl = document.createElement('div');
      leftEl.className = 'font-item-left';

      const handleEl = document.createElement('span');
      handleEl.className = 'font-drag-handle';
      handleEl.textContent = '⋮⋮';
      handleEl.title = '拖曳調整順序';

      const orderEl = document.createElement('span');
      orderEl.className = 'font-order-badge';
      orderEl.textContent = String(index + 1);

      const nameEl = document.createElement('span');
      nameEl.className = 'font-item-name';
      nameEl.textContent = fontName;
      nameEl.title = fontName;
      nameEl.style.fontFamily = BetterJiraDB.buildSidebarFontFamily([fontName]);

      leftEl.appendChild(handleEl);
      leftEl.appendChild(orderEl);
      leftEl.appendChild(nameEl);

      const actionsEl = document.createElement('div');
      actionsEl.className = 'font-item-actions';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'font-move-btn';
      upBtn.title = '上移優先順序';
      upBtn.textContent = '↑';
      upBtn.disabled = index === 0;
      upBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        moveFontItem(index, index - 1);
      });

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'font-move-btn';
      downBtn.title = '下移優先順序';
      downBtn.textContent = '↓';
      downBtn.disabled = index === modalFonts.length - 1;
      downBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        moveFontItem(index, index + 1);
      });

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'assignee-remove-btn';
      removeBtn.title = '移除此字型';
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        modalFonts.splice(index, 1);
        renderModalFontsList();
      });

      actionsEl.appendChild(upBtn);
      actionsEl.appendChild(downBtn);
      actionsEl.appendChild(removeBtn);

      itemEl.addEventListener('dragstart', (e) => {
        draggingFontIndex = index;
        itemEl.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(index));
        }
      });

      itemEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) {
          e.dataTransfer.dropEffect = 'move';
        }
        if (draggingFontIndex !== null && draggingFontIndex !== index) {
          itemEl.classList.add('is-drag-over');
        }
      });

      itemEl.addEventListener('dragleave', () => {
        itemEl.classList.remove('is-drag-over');
      });

      itemEl.addEventListener('drop', (e) => {
        e.preventDefault();
        itemEl.classList.remove('is-drag-over');
        if (draggingFontIndex !== null && draggingFontIndex !== index) {
          moveFontItem(draggingFontIndex, index);
        }
        draggingFontIndex = null;
      });

      itemEl.addEventListener('dragend', () => {
        draggingFontIndex = null;
        itemEl.classList.remove('is-dragging');
        fontsList.querySelectorAll('.font-item').forEach((el) => {
          el.classList.remove('is-drag-over');
        });
      });

      itemEl.appendChild(leftEl);
      itemEl.appendChild(actionsEl);
      fontsList.appendChild(itemEl);
    });
  }

  function handleAddNewFont() {
    if (!newFontNameInput) return;
    const raw = (newFontNameInput.value || '').trim();
    const parsed = BetterJiraDB.normalizeSidebarFonts(raw);
    if (parsed.length === 0) {
      newFontNameInput.focus();
      return;
    }

    const existingLower = new Set(modalFonts.map((f) => f.toLowerCase()));
    const toInsert = [];
    const duplicates = [];

    parsed.forEach((fontName) => {
      if (existingLower.has(fontName.toLowerCase())) {
        duplicates.push(fontName);
      } else {
        existingLower.add(fontName.toLowerCase());
        toInsert.push(fontName);
      }
    });

    if (toInsert.length > 0) {
      modalFonts = [...toInsert, ...modalFonts];
      setStatusMessage(`已將「${toInsert.join('、')}」加入字型最優先位置`);
    } else if (duplicates.length > 0) {
      setStatusMessage(`字型「${duplicates[0]}」已在清單中`);
    }

    newFontNameInput.value = '';
    newFontNameInput.focus();
    renderModalFontsList();
  }

  if (openFontsModalBtn && fontsModal) {
    openFontsModalBtn.addEventListener('click', () => {
      const savedFonts = Array.isArray(currentSettings.sidebarFonts) && currentSettings.sidebarFonts.length > 0
        ? currentSettings.sidebarFonts
        : BetterJiraDB.DEFAULT_SIDEBAR_FONTS;
      modalFonts = BetterJiraDB.normalizeSidebarFonts(savedFonts);
      renderModalFontsList();
      fontsModal.classList.remove('hidden');
      if (newFontNameInput) newFontNameInput.focus();
    });

    const closeFontsModal = () => {
      fontsModal.classList.add('hidden');
    };

    if (closeFontsModalBtn) closeFontsModalBtn.addEventListener('click', closeFontsModal);

    if (addFontBtn) {
      addFontBtn.addEventListener('click', handleAddNewFont);
    }

    if (newFontNameInput) {
      newFontNameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAddNewFont();
        }
      });
    }

    if (resetDefaultFontsBtn) {
      resetDefaultFontsBtn.addEventListener('click', () => {
        modalFonts = [...BetterJiraDB.DEFAULT_SIDEBAR_FONTS];
        renderModalFontsList();
        setStatusMessage('已恢復為預設字型優先順序（尚未儲存）');
      });
    }

    if (saveFontsBtn) {
      saveFontsBtn.addEventListener('click', async () => {
        const normalized = BetterJiraDB.normalizeSidebarFonts(modalFonts);
        const fontsToSave = normalized.length > 0 ? normalized : [...BetterJiraDB.DEFAULT_SIDEBAR_FONTS];
        currentSettings = await BetterJiraDB.saveSetting('sidebarFonts', fontsToSave);
        renderUI(currentSettings);
        notifyActiveTabs(currentSettings);
        setStatusMessage(`已儲存「左右側欄字型」設定 (共 ${fontsToSave.length} 項)`);
        closeFontsModal();
      });
    }
  }

  // 1.5 畫面底色 (護眼/自訂底色) Modal 開關與互動
  function getBgPresetDisplayLabel(bgValue) {
    const normalized = BetterJiraDB.normalizeBgColorSetting(bgValue);
    const preset = (BetterJiraDB.BG_COLOR_PRESETS || []).find(
      (p) => p.value.toLowerCase() === normalized.toLowerCase()
    );
    if (preset) {
      if (preset.value === 'auto') return `自動護眼 (${BetterJiraDB.DEFAULT_EYE_CARE_BG})`;
      if (preset.value === 'none') return '原生跟隨 Jira（不覆蓋）';
      return `${preset.label} (${preset.value})`;
    }
    return `自訂底色 (${normalized})`;
  }

  function renderBgColorModalState() {
    const normalized = BetterJiraDB.normalizeBgColorSetting(modalBgColor);
    const effectiveHex =
      normalized === 'auto'
        ? BetterJiraDB.DEFAULT_EYE_CARE_BG
        : normalized === 'none'
        ? '#FFFFFF'
        : normalized;

    if (bgColorPicker) {
      bgColorPicker.value = effectiveHex;
    }
    if (bgColorHexInput) {
      bgColorHexInput.value = normalized === 'auto' || normalized === 'none' ? effectiveHex : normalized;
    }

    if (bgPresetList) {
      bgPresetList.innerHTML = '';
      (BetterJiraDB.BG_COLOR_PRESETS || []).forEach((preset) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isActive = preset.value.toLowerCase() === normalized.toLowerCase();
        btn.className = `bg-preset-btn ${isActive ? 'is-active' : ''}`;
        btn.title = preset.desc || preset.label;

        const swatch = document.createElement('span');
        swatch.className = 'bg-preset-swatch';
        swatch.style.background = preset.previewHex;

        const info = document.createElement('span');
        info.className = 'bg-preset-info';

        const nameEl = document.createElement('span');
        nameEl.className = 'bg-preset-name';
        nameEl.textContent = preset.label;

        const codeEl = document.createElement('span');
        codeEl.className = 'bg-preset-code';
        codeEl.textContent =
          preset.value === 'auto' ? '淺色自動' : preset.value === 'none' ? '不覆蓋' : preset.value;

        info.appendChild(nameEl);
        info.appendChild(codeEl);
        btn.appendChild(swatch);
        btn.appendChild(info);

        btn.addEventListener('click', () => {
          modalBgColor = preset.value;
          renderBgColorModalState();
        });

        bgPresetList.appendChild(btn);
      });
    }

    if (bgColorLivePreview && bgPreviewHeader && bgPreviewBody && bgPreviewCard && bgPreviewKey && bgPreviewText) {
      const palette = BetterJiraDB.buildBgPalette(effectiveHex);
      bgColorLivePreview.style.borderColor = palette.border;
      bgPreviewHeader.style.background = palette.raised;
      bgPreviewHeader.style.borderBottomColor = palette.border;
      bgPreviewHeader.style.color = palette.text;
      bgPreviewBody.style.background = palette.sunken;
      bgPreviewCard.style.background = palette.surface;
      bgPreviewCard.style.borderColor = palette.border;
      bgPreviewKey.style.color = palette.textSubtle;
      bgPreviewText.style.color = palette.text;
      bgPreviewText.textContent =
        normalized === 'none'
          ? '維持 Jira 原生底色（不覆蓋）'
          : normalized === 'auto'
          ? `淺色主題自動套用護眼底色 (${effectiveHex})`
          : `套用底色 ${effectiveHex}（左右側欄與卡片視窗）`;
    }
  }

  function applyCustomHexFromInput() {
    if (!bgColorHexInput) return;
    const raw = (bgColorHexInput.value || '').trim();
    const isHex = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(raw);
    if (!isHex) {
      setStatusMessage('請輸入有效的 6 碼 Hex 色碼，例如 #EDF3EE');
      bgColorHexInput.focus();
      return;
    }
    modalBgColor = BetterJiraDB.normalizeBgColorSetting(raw);
    renderBgColorModalState();
  }

  if (openBgColorModalBtn && bgColorModal) {
    openBgColorModalBtn.addEventListener('click', () => {
      modalBgColor = BetterJiraDB.normalizeBgColorSetting(currentSettings.sidebarBgColor || 'auto');
      renderBgColorModalState();
      bgColorModal.classList.remove('hidden');
    });

    const closeBgColorModal = () => {
      bgColorModal.classList.add('hidden');
    };

    if (closeBgColorModalBtn) closeBgColorModalBtn.addEventListener('click', closeBgColorModal);

    if (bgColorPicker) {
      bgColorPicker.addEventListener('input', () => {
        modalBgColor = BetterJiraDB.normalizeBgColorSetting(bgColorPicker.value);
        renderBgColorModalState();
      });
    }

    if (applyCustomBgColorBtn) {
      applyCustomBgColorBtn.addEventListener('click', applyCustomHexFromInput);
    }

    if (bgColorHexInput) {
      bgColorHexInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyCustomHexFromInput();
        }
      });
    }

    if (saveBgColorBtn) {
      saveBgColorBtn.addEventListener('click', async () => {
        const toSave = BetterJiraDB.normalizeBgColorSetting(modalBgColor);
        currentSettings = await BetterJiraDB.saveSetting('sidebarBgColor', toSave);
        renderUI(currentSettings);
        notifyActiveTabs(currentSettings);
        setStatusMessage(`已儲存「畫面底色」：${getBgPresetDisplayLabel(toSave)}`);
        closeBgColorModal();
      });
    }
  }

  function updateBrowserActionIcon(enabled = true, backlogUrl = '') {
    const isEnabled = enabled !== false;
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage(
        {
          type: 'BETTER_JIRA_WT_UPDATE_ICON',
          enabled: isEnabled,
          backlogUrl: typeof backlogUrl === 'string' ? backlogUrl : ''
        },
        () => {
          void chrome.runtime.lastError;
        }
      );
    }
  }

  function renderUI(settings) {
    const { backlogUrl, defaultSprint, enabled } = settings;
    const isEnabled = enabled !== false;

    document.body.classList.toggle('is-disabled', !isEnabled);

    if (powerToggle) {
      powerToggle.checked = isEnabled;
    }
    if (powerStatusDesc) {
      powerStatusDesc.textContent = isEnabled ? '已啟用雙欄版面美化' : '已停用 (保持 Jira 預設介面)';
    }

    if (backlogUrl) {
      backlogUrlPreview.textContent = backlogUrl;
      backlogUrlPreview.title = backlogUrl;
    } else {
      backlogUrlPreview.textContent = '尚未設定網址 (點擊設定)';
      backlogUrlPreview.title = '';
    }

    if (defaultSprintPreview) {
      if (defaultSprint) {
        defaultSprintPreview.textContent = defaultSprint;
        defaultSprintPreview.title = defaultSprint;
      } else {
        defaultSprintPreview.textContent = '尚未設定 (依首個衝刺)';
        defaultSprintPreview.title = '';
      }
    }

    if (assigneesPreview) {
      const list = Array.isArray(settings.customAssignees) ? settings.customAssignees : [];
      if (list.length > 0) {
        assigneesPreview.textContent = `已設定 ${list.length} 位人員`;
        assigneesPreview.title = list.map((m) => m.email ? `${m.name} (${m.email})` : m.name).join('、');
      } else {
        assigneesPreview.textContent = '尚未設定人員 (點擊設定)';
        assigneesPreview.title = '';
      }
    }

    if (fontsPreview) {
      const fonts = Array.isArray(settings.sidebarFonts) && settings.sidebarFonts.length > 0
        ? settings.sidebarFonts
        : BetterJiraDB.DEFAULT_SIDEBAR_FONTS;
      const topTwo = fonts.slice(0, 2).join('、');
      fontsPreview.textContent = fonts.length > 2 ? `${topTwo} 等 ${fonts.length} 項` : `${topTwo} (${fonts.length} 項)`;
      fontsPreview.title = fonts.join(', ');
    }

    if (bgColorPreview) {
      const bgLabel = getBgPresetDisplayLabel(settings.sidebarBgColor || 'auto');
      bgColorPreview.textContent = bgLabel;
      bgColorPreview.title = bgLabel;
    }

    updateBrowserActionIcon(isEnabled, backlogUrl);
  }

  function setStatusMessage(msg) {
    statusText.textContent = msg;
  }

  function notifyActiveTabs(settings) {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach((tab) => {
          if (tab.id) {
            chrome.tabs.sendMessage(
              tab.id,
              {
                type: 'BETTER_JIRA_WT_SETTINGS_UPDATED',
                payload: settings
              },
              () => {
                void chrome.runtime.lastError;
              }
            );
          }
        });
      });
    }
  }
});
