const memoInput = document.getElementById('memoInput');
const addBtn = document.getElementById('addBtn');
const sphere = document.getElementById('sphere');
const closeFocusBtn = document.getElementById('closeFocusBtn');
const emptyMessage = document.getElementById('emptyMessage');
const starCanvas = document.getElementById('starCanvas');
const hintEl = document.getElementById('hint');
const inputArea = document.getElementById('inputArea');

const langSelect = document.getElementById('langSelect');
const toggleDetailBtn = document.getElementById('toggleDetailBtn');
const detailPanel = document.getElementById('detailPanel');
const detailInput = document.getElementById('detailInput');
const detailCount = document.getElementById('detailCount');

const focusLayer = document.getElementById('focusLayer');
const focusedTitleDisplay = document.getElementById('focusedTitleDisplay');
const detailOverlay = document.getElementById('detailOverlay');
const detailViewMode = document.getElementById('detailViewMode');
const detailEditMode = document.getElementById('detailEditMode');
const detailBody = document.getElementById('detailBody');
const detailBookmarkBtn = document.getElementById('detailBookmarkBtn');
const editDetailBtn = document.getElementById('editDetailBtn');
const deleteMemoBtn = document.getElementById('deleteMemoBtn');
const editTitleInput = document.getElementById('editTitleInput');
const editBodyInput = document.getElementById('editBodyInput');
const editDetailCount = document.getElementById('editDetailCount');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const saveEditBtn = document.getElementById('saveEditBtn');

const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
const closeSidebarBtn = document.getElementById('closeSidebarBtn');
const sidebar = document.getElementById('sidebar');
const sidebarTitleText = document.getElementById('sidebarTitleText');
const memoCountBadge = document.getElementById('memoCountBadge');
const addRootFolderBtn = document.getElementById('addRootFolderBtn');
const filterBookmarkBtn = document.getElementById('filterBookmarkBtn');
const folderTree = document.getElementById('folderTree');

const searchTriggerBtn = document.getElementById('searchTriggerBtn');
const searchBarOverlay = document.getElementById('searchBarOverlay');
const searchInput = document.getElementById('searchInput');
const searchTarget = document.getElementById('searchTarget');
const closeSearchBtn = document.getElementById('closeSearchBtn');
const searchResultsLayer = document.getElementById('searchResultsLayer');

const folderDeleteModal = document.getElementById('folderDeleteModal');
const deleteModalTitle = document.getElementById('deleteModalTitle');
const deleteModalDesc = document.getElementById('deleteModalDesc');
const modalMoveToUnclassifiedBtn = document.getElementById('modalMoveToUnclassifiedBtn');
const modalDeleteAllBtn = document.getElementById('modalDeleteAllBtn');
const modalCancelBtn = document.getElementById('modalCancelBtn');

const trashConfirmModal = document.getElementById('trashConfirmModal');
const trashModalTitle = document.getElementById('trashModalTitle');
const trashModalDesc = document.getElementById('trashModalDesc');
const trashConfirmYesBtn = document.getElementById('trashConfirmYesBtn');
const trashConfirmNoBtn = document.getElementById('trashConfirmNoBtn');

if (!memoInput || !addBtn || !sphere || !starCanvas || !sidebar || !folderTree) {
  console.error('Required HTML elements not found.');
} else {
  const ctx = starCanvas.getContext('2d');
  const STORAGE_KEY = 'sphere_memos_v1';
  const FOLDER_KEY = 'sphere_folders_v1';
  const LANG_KEY = 'sphere_lang_v1';
  const MAX_MEMOS = 200;
  const MAX_DETAIL = 10000;

  const I18N = {
    ja: {
      menuBtn: '≡ メモ一覧',
      searchBtn: '検索',
      searchPlaceholder: '単語を検索...',
      searchBoth: '両方',
      searchTitle: 'タイトル',
      searchDetail: '詳細',
      sidebarTitle: '整理・一覧',
      addFolder: '＋ フォルダ作成',
      favOff: '☆ お気に入りのみ',
      favOn: '★ お気に入りのみ',
      unclassified: '未分類',
      trash: 'ゴミ箱',
      restore: '復元',
      permDelete: '完全削除',
      deleteBtn: '削除',
      editBtn: '編集',
      addDetailBtn: '詳細を追加',
      saveBtn: '保存',
      cancelBtn: 'キャンセル',
      confirmBtn: '決定',
      shortCancel: '取消',
      hint: '背景ドラッグで回転 / タップでズーム',
      closeFocus: '元の空間に戻る',
      emptyMsg: 'メモを浮かばせる',
      memoPlaceholder: 'メモを入力...',
      memoFullPlaceholder: '上限（200個）に達しました',
      memoLimitAlert: 'メモの上限（200個）に達しています。不要なメモを削除してから追加してください。',
      storageQuotaAlert: 'ブラウザの保存容量がいっぱいになったため保存できませんでした。不要なメモを完全削除するか、詳細の文字数を減らしてください。',
      storageErrorAlert: 'データの保存中にエラーが発生しました。',
      detailPlaceholder: '詳細を入力（最大10000文字）...',
      editTitlePlaceholder: 'タイトルを入力...',
      openDetailInput: '＋詳細を書く',
      closeDetailInput: '詳細を閉じる',
      addBtn: '浮かべる',
      folderPlaceholder: 'フォルダ名...',
      subFolderPlaceholder: 'サブフォルダ名...',
      newFolderPlaceholder: '新しいフォルダ名...',
      folderDeleteTitle: 'を削除しますか',
      folderDeleteDesc: 'フォルダ内のメモとサブフォルダの扱いを選択してください。',
      moveToUnclassified: '未分類に戻して削除',
      deleteAllInFolder: '中身のメモをゴミ箱へ移動',
      trashConfirmTitle: '完全に削除しますか',
      trashConfirmDesc: 'この操作は取り消せません。',
      bookmarkTitle: 'ブックマーク',
      addSubTitle: 'サブフォルダ作成',
      renameTitle: '名前変更'
    },
    en: {
      menuBtn: '≡ Memos',
      searchBtn: 'Search',
      searchPlaceholder: 'Search keywords...',
      searchBoth: 'Both',
      searchTitle: 'Title',
      searchDetail: 'Detail',
      sidebarTitle: 'Organize',
      addFolder: '+ New Folder',
      favOff: '☆ Favorites',
      favOn: '★ Favorites',
      unclassified: 'Unclassified',
      trash: 'Trash',
      restore: 'Restore',
      permDelete: 'Delete',
      deleteBtn: 'Delete',
      editBtn: 'Edit',
      addDetailBtn: 'Add Detail',
      saveBtn: 'Save',
      cancelBtn: 'Cancel',
      confirmBtn: 'OK',
      shortCancel: 'Cancel',
      hint: 'Drag background to rotate / Tap to zoom',
      closeFocus: 'Back to space',
      emptyMsg: 'Float your first memo',
      memoPlaceholder: 'Enter a memo...',
      memoFullPlaceholder: 'Limit reached (200)',
      memoLimitAlert: 'You have reached the limit of 200 memos. Please delete old memos before adding more.',
      storageQuotaAlert: 'Browser storage is full and could not save your data. Please permanently delete unused memos or shorten details.',
      storageErrorAlert: 'An error occurred while saving your data.',
      detailPlaceholder: 'Enter detail (up to 10,000 chars)...',
      editTitlePlaceholder: 'Enter title...',
      openDetailInput: '+ Detail',
      closeDetailInput: 'Close detail',
      addBtn: 'Float',
      folderPlaceholder: 'Folder name...',
      subFolderPlaceholder: 'Subfolder name...',
      newFolderPlaceholder: 'New folder name...',
      folderDeleteTitle: ' - Delete this folder?',
      folderDeleteDesc: 'Choose what to do with memos and subfolders inside.',
      moveToUnclassified: 'Move to Unclassified & delete',
      deleteAllInFolder: 'Move memos inside to Trash',
      trashConfirmTitle: 'Delete permanently?',
      trashConfirmDesc: 'This action cannot be undone.',
      bookmarkTitle: 'Bookmark',
      addSubTitle: 'Add subfolder',
      renameTitle: 'Rename'
    },
    zh: {
      menuBtn: '≡ 备忘录',
      searchBtn: '搜索',
      searchPlaceholder: '输入关键词搜索...',
      searchBoth: '全部',
      searchTitle: '标题',
      searchDetail: '详情',
      sidebarTitle: '整理与列表',
      addFolder: '＋ 新建文件夹',
      favOff: '☆ 仅看收藏',
      favOn: '★ 仅看收藏',
      unclassified: '未分类',
      trash: '回收站',
      restore: '恢复',
      permDelete: '彻底删除',
      deleteBtn: '删除',
      editBtn: '编辑',
      addDetailBtn: '添加详情',
      saveBtn: '保存',
      cancelBtn: '取消',
      confirmBtn: '确定',
      shortCancel: '取消',
      hint: '拖动背景旋转 / 点击文字放大',
      closeFocus: '返回星空',
      emptyMsg: '添加第一条悬浮备忘录',
      memoPlaceholder: '输入备忘录...',
      memoFullPlaceholder: '已达上限（200条）',
      memoLimitAlert: '已达到200条备忘录的上限。请删除不需要的备忘录后再添加。',
      storageQuotaAlert: '浏览器存储空间已满，无法保存数据。请彻底删除不需要的备忘录或减少详情字数。',
      storageErrorAlert: '保存数据时发生错误。',
      detailPlaceholder: '输入详情（最多10000字）...',
      editTitlePlaceholder: '输入标题...',
      openDetailInput: '＋写详情',
      closeDetailInput: '收起详情',
      addBtn: '悬浮',
      folderPlaceholder: '文件夹名称...',
      subFolderPlaceholder: '子文件夹名称...',
      newFolderPlaceholder: '新文件夹名称...',
      folderDeleteTitle: '：确定删除此文件夹吗',
      folderDeleteDesc: '请选择如何处理其中的备忘录和子文件夹。',
      moveToUnclassified: '移至未分类并删除',
      deleteAllInFolder: '将其中内容移至回收站',
      trashConfirmTitle: '确定彻底删除吗',
      trashConfirmDesc: '此操作无法撤销。',
      bookmarkTitle: '收藏',
      addSubTitle: '新建子文件夹',
      renameTitle: '重命名'
    }
  };

  let currentLang = 'ja';
  try {
    const savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang === 'en' || savedLang === 'ja' || savedLang === 'zh') currentLang = savedLang;
  } catch (e) {}
  langSelect.value = currentLang;

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ja[key] || key;
  }

  const memos = [];
  let folders = [];
  const collapsedFolders = new Set();
  let trashCollapsed = true;
  const stars = [];
  const STAR_COUNT = 110;
  let maxRadius = 380;

  let rotateX = 0;
  let rotateY = 0;
  let rotSpeedFactor = 1;
  let isDragging = false;
  let dragMoved = false;
  let startX = 0;
  let startY = 0;
  let focusedMemo = null;

  let camX = 0;
  let camY = 0;
  let camZ = 0;
  let camRx = 0;
  let camRy = 0;
  let camRz = 0;
  let camScale = 1;
  let camOffsetY = 0;

  let searchQuery = '';
  let searchMode = 'both';
  let bookmarkOnly = false;
  let pendingDeleteFolderId = null;
  let pendingTrashDeleteMemo = null;
  let flyingElements = [];
  let flightRafId = null;
  let inlineFolderMode = null;
  let draggedMemoIndex = null;
  let isMemoDragging = false;

  function isInteractiveUI(target) {
    if (!target || !target.closest) return false;
    return Boolean(
      target.closest('.input-area') ||
      target.closest('#focusLayer') ||
      target.closest('#sidebar') ||
      target.closest('#searchBarOverlay') ||
      target.closest('#searchResultsLayer') ||
      target.closest('#folderDeleteModal') ||
      target.closest('#trashConfirmModal') ||
      target.closest('#topRightControls') ||
      target.closest('#toggleSidebarBtn') ||
      target.closest('#closeFocusBtn') ||
      target.tagName === 'BUTTON' ||
      target.tagName === 'SELECT'
    );
  }

  function applyLanguage() {
    document.documentElement.lang = currentLang;
    toggleSidebarBtn.textContent = t('menuBtn');
    searchTriggerBtn.textContent = t('searchBtn');
    searchInput.placeholder = t('searchPlaceholder');
    searchTarget.options[0].textContent = t('searchBoth');
    searchTarget.options[1].textContent = t('searchTitle');
    searchTarget.options[2].textContent = t('searchDetail');
    sidebarTitleText.textContent = t('sidebarTitle');
    addRootFolderBtn.textContent = t('addFolder');
    filterBookmarkBtn.textContent = bookmarkOnly ? t('favOn') : t('favOff');
    deleteModalDesc.textContent = t('folderDeleteDesc');
    modalMoveToUnclassifiedBtn.textContent = t('moveToUnclassified');
    modalDeleteAllBtn.textContent = t('deleteAllInFolder');
    modalCancelBtn.textContent = t('cancelBtn');
    trashModalTitle.textContent = t('trashConfirmTitle');
    trashModalDesc.textContent = t('trashConfirmDesc');
    trashConfirmYesBtn.textContent = t('permDelete');
    trashConfirmNoBtn.textContent = t('cancelBtn');
    hintEl.textContent = t('hint');
    closeFocusBtn.textContent = t('closeFocus');
    emptyMessage.textContent = t('emptyMsg');
    detailInput.placeholder = t('detailPlaceholder');
    editTitleInput.placeholder = t('editTitlePlaceholder');
    editBodyInput.placeholder = t('detailPlaceholder');
    cancelEditBtn.textContent = t('cancelBtn');
    saveEditBtn.textContent = t('saveBtn');
    addBtn.textContent = t('addBtn');
    detailBookmarkBtn.title = t('bookmarkTitle');
    deleteMemoBtn.textContent = t('deleteBtn');
    toggleDetailBtn.textContent = detailPanel.classList.contains('open') ? t('closeDetailInput') : t('openDetailInput');
    if (focusedMemo) updateDetailUI(focusedMemo);
    updateUI();
  }

  langSelect.addEventListener('change', (e) => {
    e.stopPropagation();
    const val = langSelect.value;
    currentLang = (val === 'en' || val === 'zh') ? val : 'ja';
    try { localStorage.setItem(LANG_KEY, currentLang); } catch (err) {}
    applyLanguage();
  });

  function generateId(prefix) {
    return prefix + '_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
  }

  function isQuotaError(err) {
    return Boolean(
      err && (
        err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22 ||
        err.code === 1014
      )
    );
  }

  function saveMemos() {
    try {
      const data = memos.map((m) => ({
        text: m.text,
        detail: m.detail || '',
        bookmarked: Boolean(m.bookmarked),
        folderId: m.folderId || null,
        trashed: Boolean(m.trashed)
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error('Save error:', err);
      if (isQuotaError(err)) {
        alert(t('storageQuotaAlert'));
      } else {
        alert(t('storageErrorAlert'));
      }
      return false;
    }
  }

  function saveFolders() {
    try {
      localStorage.setItem(FOLDER_KEY, JSON.stringify(folders));
      return true;
    } catch (err) {
      console.error('Folder save error:', err);
      if (isQuotaError(err)) {
        alert(t('storageQuotaAlert'));
      } else {
        alert(t('storageErrorAlert'));
      }
      return false;
    }
  }

  function loadMemos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function loadFolders() {
    try {
      const raw = localStorage.getItem(FOLDER_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function getActiveMemos() {
    return memos.filter((m) => !m.trashed);
  }

  function getDescendantFolderIds(rootId) {
    const result = [rootId];
    const stack = [rootId];
    while (stack.length > 0) {
      const current = stack.pop();
      for (let i = 0; i < folders.length; i++) {
        if (folders[i].parentId === current) {
          result.push(folders[i].id);
          stack.push(folders[i].id);
        }
      }
    }
    return result;
  }

  function samplePointInSphere(isSmallCount) {
    // 3D空間のあらゆる方向へ均等にランダムな方向を作る
    const u = Math.random() * 2 - 1;
    const phi = Math.random() * Math.PI * 2;
    const horizR = Math.sqrt(Math.max(0, 1 - u * u));

    const dirX = Math.cos(phi) * horizR;
    const dirY = u;
    const dirZ = Math.sin(phi) * horizR;

    // 3乗根を使うことで、空間全体の密度を均一（内側少・外側多）にする
    const shellRatio = isSmallCount
      ? (0.35 + 0.45 * Math.random())
      : (0.12 + 0.84 * Math.cbrt(Math.random()));
    const r = maxRadius * shellRatio;

    return { x: dirX * r, y: dirY * r, z: dirZ * r };
  }

  function pickRandomTarget(memoObj) {
    const active = getActiveMemos();
    const candidateCount = active.length > 80 ? 8 : 12;

    let bestPoint = null;
    let bestMinDistSq = -1;

    // 複数のランダムな候補点から、他のメモと最も距離が離れた（空いている）場所を選ぶ
    for (let c = 0; c < candidateCount; c++) {
      const pt = samplePointInSphere(active.length <= 3);
      let minDistSq = Infinity;

      for (let j = 0; j < active.length; j++) {
        const other = active[j];
        if (other === memoObj) continue;

        const dx = pt.x - other.x;
        const dy = pt.y - other.y;
        const dz = pt.z - other.z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < minDistSq) minDistSq = dSq;
      }

      if (minDistSq > bestMinDistSq) {
        bestMinDistSq = minDistSq;
        bestPoint = pt;
      }
    }

    if (bestPoint) {
      memoObj.tx = bestPoint.x;
      memoObj.ty = bestPoint.y;
      memoObj.tz = bestPoint.z;
    }
  }

  function distributeEvenly(snapImmediate = false) {
    const active = getActiveMemos();
    const total = active.length;
    if (total === 0) return;

    const placed = [];
    const candidateCount = total > 80 ? 8 : 12;

    for (let i = 0; i < total; i++) {
      const m = active[i];
      let bestPoint = null;
      let bestMinDistSq = -1;

      for (let c = 0; c < candidateCount; c++) {
        const pt = samplePointInSphere(total <= 3);
        if (placed.length === 0) {
          bestPoint = pt;
          break;
        }
        let minDistSq = Infinity;
        for (let j = 0; j < placed.length; j++) {
          const p = placed[j];
          const dx = pt.x - p.x;
          const dy = pt.y - p.y;
          const dz = pt.z - p.z;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq < minDistSq) minDistSq = dSq;
        }
        if (minDistSq > bestMinDistSq) {
          bestMinDistSq = minDistSq;
          bestPoint = pt;
        }
      }

      placed.push(bestPoint);
      m.bx = bestPoint.x;
      m.by = bestPoint.y;
      m.bz = bestPoint.z;

      if (snapImmediate) {
        m.x = m.bx;
        m.y = m.by;
        m.z = m.bz;
      }
    }

    for (let i = 0; i < total; i++) {
      pickRandomTarget(active[i]);
    }
  }

  function moveMemoToTrash(memoObj) {
    if (!memoObj) return;
    if (focusedMemo === memoObj) clearFocus();
    memoObj.trashed = true;
    memoObj.el.classList.add('trashed');
    distributeEvenly(false);
    saveMemos();
    updateUI();
  }

  function restoreMemo(memoObj) {
    if (!memoObj) return;
    memoObj.trashed = false;
    memoObj.el.classList.remove('trashed');
    distributeEvenly(false);
    saveMemos();
    updateUI();
  }

  function permanentlyDeleteMemo(memoObj) {
    if (!memoObj) return;
    if (focusedMemo === memoObj) clearFocus();
    memoObj.el.remove();
    const idx = memos.indexOf(memoObj);
    if (idx > -1) memos.splice(idx, 1);
    distributeEvenly(false);
    saveMemos();
    updateUI();
  }

  function clearFlyingResults() {
    if (flightRafId) {
      cancelAnimationFrame(flightRafId);
      flightRafId = null;
    }
    for (let i = 0; i < flyingElements.length; i++) flyingElements[i].remove();
    flyingElements = [];
    if (searchResultsLayer) searchResultsLayer.innerHTML = '';
    for (let i = 0; i < memos.length; i++) memos[i].el.classList.remove('extracted');
  }

  function matchesSearch(memoObj) {
    if (searchQuery === '' || memoObj.trashed) return false;
    const tMatch = memoObj.text.toLowerCase().includes(searchQuery);
    const dMatch = (memoObj.detail || '').toLowerCase().includes(searchQuery);
    if (searchMode === 'title') return tMatch;
    if (searchMode === 'detail') return dMatch;
    return tMatch || dMatch;
  }

  function runSearchFlight() {
    clearFlyingResults();
    if (searchQuery === '' || !searchBarOverlay.classList.contains('open')) return;

    const hits = memos.filter((m) => matchesSearch(m));
    if (hits.length === 0) return;

    const centerX = window.innerWidth / 2;
    const layerRect = searchResultsLayer
      ? searchResultsLayer.getBoundingClientRect()
      : { top: 96 };
    const startTop = Math.max(88, layerRect.top + 8);
    const rowStep = 44;

    const items = [];
    hits.forEach((m, index) => {
      const rect = m.el.getBoundingClientRect();
      m.el.classList.add('extracted');

      const clone = document.createElement('div');
      clone.className = 'flying-result-item';
      clone.textContent = m.text;

      const initLeft = Number.isFinite(rect.left) ? rect.left : (index % 2 === 0 ? -120 : window.innerWidth + 120);
      const initTop = Number.isFinite(rect.top) ? rect.top : startTop + index * rowStep;

      clone.style.left = `${initLeft}px`;
      clone.style.top = `${initTop}px`;
      clone.style.opacity = '0.95';
      document.body.appendChild(clone);
      flyingElements.push(clone);

      clone.addEventListener('click', (e) => {
        e.stopPropagation();
        closeSearchOverlay();
        setFocus(m);
      });

      const targetWidth = Math.min(440, clone.offsetWidth || 160);
      const targetLeft = centerX - targetWidth / 2;
      const targetTop = Math.min(window.innerHeight - 100, startTop + Math.min(index, 8) * rowStep);
      const arcLift = 70 + (index % 3) * 28;

      items.push({
        el: clone,
        sx: initLeft,
        sy: initTop,
        tx: targetLeft,
        ty: targetTop,
        cx: (initLeft + targetLeft) / 2 + (index % 2 === 0 ? -40 : 40),
        cy: Math.min(initTop, targetTop) - arcLift,
        delay: index * 35,
        duration: 650,
        settled: false,
        index: index
      });
    });

    const startTime = performance.now();
    function stepFlight(now) {
      let allDone = true;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const elapsed = now - startTime - it.delay;
        if (elapsed <= 0) {
          allDone = false;
          continue;
        }
        const rawT = Math.min(1, elapsed / it.duration);
        const u = 1 - Math.pow(1 - rawT, 3);
        const inv = 1 - u;

        const x = inv * inv * it.sx + 2 * inv * u * it.cx + u * u * it.tx;
        const y = inv * inv * it.sy + 2 * inv * u * it.cy + u * u * it.ty;

        it.el.style.left = `${x}px`;
        it.el.style.top = `${y}px`;

        if (rawT < 1) {
          allDone = false;
        } else if (!it.settled) {
          it.settled = true;
          it.el.style.animationDelay = `${(it.index % 5) * 0.35}s`;
          it.el.classList.add('settled');
          if (searchResultsLayer) {
            searchResultsLayer.appendChild(it.el);
          }
        }
      }
      if (!allDone) {
        flightRafId = requestAnimationFrame(stepFlight);
      } else {
        flightRafId = null;
      }
    }
    flightRafId = requestAnimationFrame(stepFlight);
  }

  function closeSearchOverlay() {
    document.body.classList.remove('is-searching');
    searchBarOverlay.classList.remove('open');
    searchTriggerBtn.classList.remove('hidden');
    searchQuery = '';
    searchInput.value = '';
    clearFlyingResults();
  }

  searchTriggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (focusedMemo) return;
    sidebar.classList.remove('open');
    document.body.classList.add('is-searching');
    searchTriggerBtn.classList.add('hidden');
    searchBarOverlay.classList.add('open');
    searchInput.focus();
  });

  closeSearchBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeSearchOverlay();
  });

  searchBarOverlay.addEventListener('click', (e) => e.stopPropagation());

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    runSearchFlight();
  });

  searchTarget.addEventListener('change', () => {
    searchMode = searchTarget.value;
    runSearchFlight();
  });

  function createInlineFolderForm(initialValue, placeholderText, onSubmit) {
    const form = document.createElement('div');
    form.className = 'inline-folder-form';

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'inline-folder-input';
    input.value = initialValue || '';
    input.placeholder = placeholderText || t('folderPlaceholder');

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'inline-folder-save';
    saveBtn.textContent = t('confirmBtn');

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'inline-folder-cancel';
    cancelBtn.textContent = t('shortCancel');

    function submit() {
      const val = input.value.trim();
      if (val === '') return;
      inlineFolderMode = null;
      onSubmit(val);
    }

    function cancel() {
      inlineFolderMode = null;
      renderFolderTree();
    }

    saveBtn.addEventListener('click', (e) => { e.stopPropagation(); submit(); });
    cancelBtn.addEventListener('click', (e) => { e.stopPropagation(); cancel(); });
    input.addEventListener('click', (e) => e.stopPropagation());
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') submit();
      if (e.key === 'Escape') cancel();
    });

    form.appendChild(input);
    form.appendChild(saveBtn);
    form.appendChild(cancelBtn);
    setTimeout(() => { input.focus(); input.select(); }, 0);
    return form;
  }

  function attachDropTarget(headerEl, targetFolderId) {
    headerEl.addEventListener('dragover', (e) => {
      if (draggedMemoIndex === null) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      headerEl.classList.add('drag-over');
    });

    headerEl.addEventListener('dragleave', () => headerEl.classList.remove('drag-over'));

    headerEl.addEventListener('drop', (e) => {
      e.preventDefault();
      headerEl.classList.remove('drag-over');
      if (draggedMemoIndex === null) return;
      const targetMemo = memos[draggedMemoIndex];
      draggedMemoIndex = null;
      if (!targetMemo || targetMemo.trashed) return;
      if ((targetMemo.folderId || null) !== (targetFolderId || null)) {
        targetMemo.folderId = targetFolderId || null;
        saveMemos();
        renderFolderTree();
      }
    });
  }

  function renderFolderTree() {
    folderTree.innerHTML = '';

    function buildMoveSelect(memoObj) {
      const sel = document.createElement('select');
      sel.className = 'memo-move-select';
      const optNone = document.createElement('option');
      optNone.value = '';
      optNone.textContent = t('unclassified');
      sel.appendChild(optNone);

      function addFolderOpts(parentId, depth) {
        const list = folders.filter((f) => (f.parentId || null) === parentId);
        list.forEach((f) => {
          const opt = document.createElement('option');
          opt.value = f.id;
          opt.textContent = ' '.repeat(depth) + f.name;
          sel.appendChild(opt);
          addFolderOpts(f.id, depth + 1);
        });
      }
      addFolderOpts(null, 0);

      sel.value = memoObj.folderId || '';
      sel.addEventListener('click', (e) => e.stopPropagation());
      sel.addEventListener('change', (e) => {
        e.stopPropagation();
        memoObj.folderId = sel.value || null;
        saveMemos();
        renderFolderTree();
      });
      return sel;
    }

    function createMemoRow(memoObj) {
      const row = document.createElement('div');
      row.className = 'tree-memo-item';
      row.draggable = true;

      row.addEventListener('dragstart', (e) => {
        isMemoDragging = true;
        draggedMemoIndex = memos.indexOf(memoObj);
        row.classList.add('dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(draggedMemoIndex));
        }
      });

      row.addEventListener('dragend', () => {
        row.classList.remove('dragging');
        draggedMemoIndex = null;
        folderTree.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
        setTimeout(() => { isMemoDragging = false; }, 50);
      });

      const textSpan = document.createElement('span');
      textSpan.className = 'tree-memo-text';
      textSpan.textContent = memoObj.text;

      const star = document.createElement('button');
      star.className = 'star-btn' + (memoObj.bookmarked ? ' bookmarked' : '');
      star.textContent = memoObj.bookmarked ? '★' : '☆';
      star.addEventListener('click', (e) => {
        e.stopPropagation();
        memoObj.bookmarked = !memoObj.bookmarked;
        saveMemos();
        renderFolderTree();
        if (focusedMemo === memoObj) {
          detailBookmarkBtn.textContent = memoObj.bookmarked ? '★' : '☆';
          detailBookmarkBtn.classList.toggle('bookmarked', memoObj.bookmarked);
        }
      });

      const delBtn = document.createElement('button');
      delBtn.className = 'folder-btn danger';
      delBtn.textContent = '🗑';
      delBtn.title = t('deleteBtn');
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        moveMemoToTrash(memoObj);
      });

      row.appendChild(textSpan);
      row.appendChild(buildMoveSelect(memoObj));
      row.appendChild(star);
      row.appendChild(delBtn);

      row.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isMemoDragging) return;
        sidebar.classList.remove('open');
        setFocus(memoObj);
      });
      return row;
    }

    function createTrashRow(memoObj) {
      const row = document.createElement('div');
      row.className = 'tree-memo-item';

      const textSpan = document.createElement('span');
      textSpan.className = 'tree-memo-text';
      textSpan.textContent = memoObj.text;

      const restoreBtn = document.createElement('button');
      restoreBtn.className = 'trash-action-btn';
      restoreBtn.textContent = t('restore');
      restoreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        restoreMemo(memoObj);
      });

      const permBtn = document.createElement('button');
      permBtn.className = 'trash-action-btn danger';
      permBtn.textContent = t('permDelete');
      permBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        pendingTrashDeleteMemo = memoObj;
        trashConfirmModal.classList.add('open');
      });

      row.appendChild(textSpan);
      row.appendChild(restoreBtn);
      row.appendChild(permBtn);
      return row;
    }

    function renderFolderNode(folderObj, container, isRoot) {
      const block = document.createElement('div');
      block.className = 'folder-block' + (isRoot ? ' root-block' : '');
      const isCollapsed = collapsedFolders.has(folderObj.id);

      if (inlineFolderMode && inlineFolderMode.type === 'rename' && inlineFolderMode.folderId === folderObj.id) {
        block.appendChild(createInlineFolderForm(folderObj.name, t('folderPlaceholder'), (newName) => {
          folderObj.name = newName;
          saveFolders();
          renderFolderTree();
        }));
      } else {
        const header = document.createElement('div');
        header.className = 'folder-header-row';
        attachDropTarget(header, folderObj.id);

        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'folder-toggle-btn';
        toggleBtn.textContent = isCollapsed ? '▶' : '▼';
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (collapsedFolders.has(folderObj.id)) collapsedFolders.delete(folderObj.id);
          else collapsedFolders.add(folderObj.id);
          renderFolderTree();
        });

        const nameSpan = document.createElement('span');
        nameSpan.className = 'folder-name';
        nameSpan.textContent = '📁 ' + folderObj.name;

        const addSubBtn = document.createElement('button');
        addSubBtn.className = 'folder-btn';
        addSubBtn.title = t('addSubTitle');
        addSubBtn.textContent = '＋';
        addSubBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          collapsedFolders.delete(folderObj.id);
          inlineFolderMode = { type: 'addSub', parentId: folderObj.id, folderId: null };
          renderFolderTree();
        });

        const renameBtn = document.createElement('button');
        renameBtn.className = 'folder-btn';
        renameBtn.title = t('renameTitle');
        renameBtn.textContent = '✎';
        renameBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          inlineFolderMode = { type: 'rename', parentId: null, folderId: folderObj.id };
          renderFolderTree();
        });

        const delBtn = document.createElement('button');
        delBtn.className = 'folder-btn';
        delBtn.title = t('deleteBtn');
        delBtn.textContent = '×';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          pendingDeleteFolderId = folderObj.id;
          deleteModalTitle.textContent = currentLang === 'en'
            ? `"${folderObj.name}"${t('folderDeleteTitle')}`
            : `「${folderObj.name}」${t('folderDeleteTitle')}`;
          folderDeleteModal.classList.add('open');
        });

        header.appendChild(toggleBtn);
        header.appendChild(nameSpan);
        header.appendChild(addSubBtn);
        header.appendChild(renameBtn);
        header.appendChild(delBtn);
        block.appendChild(header);
      }

      if (!isCollapsed) {
        if (inlineFolderMode && inlineFolderMode.type === 'addSub' && inlineFolderMode.parentId === folderObj.id) {
          block.appendChild(createInlineFolderForm('', t('subFolderPlaceholder'), (name) => {
            folders.push({ id: generateId('fld'), name: name, parentId: folderObj.id });
            saveFolders();
            renderFolderTree();
          }));
        }

        const folderMemos = memos.filter((m) => !m.trashed && m.folderId === folderObj.id && (!bookmarkOnly || m.bookmarked));
        folderMemos.forEach((m) => block.appendChild(createMemoRow(m)));

        const children = folders.filter((f) => f.parentId === folderObj.id);
        children.forEach((c) => renderFolderNode(c, block, false));
      }

      container.appendChild(block);
    }

    if (inlineFolderMode && inlineFolderMode.type === 'addRoot') {
      folderTree.appendChild(createInlineFolderForm('', t('newFolderPlaceholder'), (name) => {
        folders.push({ id: generateId('fld'), name: name, parentId: null });
        saveFolders();
        renderFolderTree();
      }));
    }

    folders.filter((f) => !f.parentId).forEach((r) => renderFolderNode(r, folderTree, true));

    const validIds = new Set(folders.map((f) => f.id));
    const unclassified = memos.filter((m) => !m.trashed && (!m.folderId || !validIds.has(m.folderId)) && (!bookmarkOnly || m.bookmarked));

    const uBlock = document.createElement('div');
    uBlock.className = 'folder-block root-block';
    const uHead = document.createElement('div');
    uHead.className = 'folder-header-row';
    uHead.textContent = t('unclassified');
    uHead.style.color = '#94a3b8';
    attachDropTarget(uHead, null);
    uBlock.appendChild(uHead);
    unclassified.forEach((m) => uBlock.appendChild(createMemoRow(m)));
    folderTree.appendChild(uBlock);

    const trashedMemos = memos.filter((m) => m.trashed);
    const tBlock = document.createElement('div');
    tBlock.className = 'folder-block root-block';
    const tHead = document.createElement('div');
    tHead.className = 'folder-header-row trash-header';

    const tToggle = document.createElement('button');
    tToggle.className = 'folder-toggle-btn';
    tToggle.style.color = '#fca5a5';
    tToggle.textContent = trashCollapsed ? '▶' : '▼';
    tToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      trashCollapsed = !trashCollapsed;
      renderFolderTree();
    });

    const tName = document.createElement('span');
    tName.className = 'folder-name';
    tName.style.color = '#fca5a5';
    tName.textContent = `🗑 ${t('trash')} (${trashedMemos.length})`;

    tHead.appendChild(tToggle);
    tHead.appendChild(tName);
    tBlock.appendChild(tHead);

    if (!trashCollapsed) {
      trashedMemos.forEach((m) => tBlock.appendChild(createTrashRow(m)));
    }
    folderTree.appendChild(tBlock);
  }

  addRootFolderBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    inlineFolderMode = { type: 'addRoot', parentId: null, folderId: null };
    renderFolderTree();
  });

  modalCancelBtn.addEventListener('click', () => {
    pendingDeleteFolderId = null;
    folderDeleteModal.classList.remove('open');
  });

  modalMoveToUnclassifiedBtn.addEventListener('click', () => {
    if (!pendingDeleteFolderId) return;
    const delIds = getDescendantFolderIds(pendingDeleteFolderId);
    memos.forEach((m) => { if (m.folderId && delIds.includes(m.folderId)) m.folderId = null; });
    folders = folders.filter((f) => !delIds.includes(f.id));
    saveFolders();
    saveMemos();
    pendingDeleteFolderId = null;
    folderDeleteModal.classList.remove('open');
    renderFolderTree();
  });

  modalDeleteAllBtn.addEventListener('click', () => {
    if (!pendingDeleteFolderId) return;
    const delIds = getDescendantFolderIds(pendingDeleteFolderId);
    memos.forEach((m) => {
      if (m.folderId && delIds.includes(m.folderId)) {
        if (focusedMemo === m) clearFocus();
        m.trashed = true;
        m.folderId = null;
        m.el.classList.add('trashed');
      }
    });
    folders = folders.filter((f) => !delIds.includes(f.id));
    distributeEvenly(false);
    saveFolders();
    saveMemos();
    pendingDeleteFolderId = null;
    folderDeleteModal.classList.remove('open');
    updateUI();
  });

  trashConfirmNoBtn.addEventListener('click', () => {
    pendingTrashDeleteMemo = null;
    trashConfirmModal.classList.remove('open');
  });

  trashConfirmYesBtn.addEventListener('click', () => {
    if (pendingTrashDeleteMemo) {
      permanentlyDeleteMemo(pendingTrashDeleteMemo);
      pendingTrashDeleteMemo = null;
    }
    trashConfirmModal.classList.remove('open');
  });

  toggleSidebarBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (focusedMemo || searchBarOverlay.classList.contains('open')) return;
    sidebar.classList.add('open');
  });
  closeSidebarBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    inlineFolderMode = null;
    sidebar.classList.remove('open');
  });
  sidebar.addEventListener('click', (e) => e.stopPropagation());

  filterBookmarkBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    bookmarkOnly = !bookmarkOnly;
    filterBookmarkBtn.classList.toggle('active', bookmarkOnly);
    filterBookmarkBtn.textContent = bookmarkOnly ? t('favOn') : t('favOff');
    renderFolderTree();
  });

  toggleDetailBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = detailPanel.classList.toggle('open');
    toggleDetailBtn.textContent = isOpen ? t('closeDetailInput') : t('openDetailInput');
  });

  detailInput.addEventListener('input', () => { detailCount.textContent = String(detailInput.value.length); });
  editBodyInput.addEventListener('input', () => { editDetailCount.textContent = String(editBodyInput.value.length); });
  focusLayer.addEventListener('click', (e) => e.stopPropagation());

  detailBookmarkBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!focusedMemo) return;
    focusedMemo.bookmarked = !focusedMemo.bookmarked;
    detailBookmarkBtn.textContent = focusedMemo.bookmarked ? '★' : '☆';
    detailBookmarkBtn.classList.toggle('bookmarked', focusedMemo.bookmarked);
    saveMemos();
    renderFolderTree();
  });

  deleteMemoBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!focusedMemo) return;
    moveMemoToTrash(focusedMemo);
  });

  function updateDetailUI(memoObj) {
    const hasDetail = Boolean(memoObj.detail && memoObj.detail.trim() !== '');
    focusedTitleDisplay.textContent = memoObj.text;
    if (hasDetail) {
      detailOverlay.classList.remove('empty-detail');
      detailBody.textContent = memoObj.detail;
      editDetailBtn.textContent = t('editBtn');
    } else {
      detailOverlay.classList.add('empty-detail');
      detailBody.textContent = '';
      editDetailBtn.textContent = t('addDetailBtn');
    }
  }

  function showViewMode() {
    detailOverlay.classList.remove('editing');
    detailViewMode.style.display = 'block';
    detailEditMode.style.display = 'none';
    if (focusedMemo) updateDetailUI(focusedMemo);
  }

  function showEditMode() {
    if (!focusedMemo) return;
    detailOverlay.classList.remove('empty-detail');
    detailOverlay.classList.add('editing');
    editTitleInput.value = focusedMemo.text;
    editBodyInput.value = focusedMemo.detail || '';
    editDetailCount.textContent = String(editBodyInput.value.length);
    detailViewMode.style.display = 'none';
    detailEditMode.style.display = 'flex';
  }

  editDetailBtn.addEventListener('click', (e) => { e.stopPropagation(); showEditMode(); });
  cancelEditBtn.addEventListener('click', (e) => { e.stopPropagation(); showViewMode(); });

  saveEditBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!focusedMemo) return;
    const newTitle = editTitleInput.value.trim();
    if (newTitle === '') return;

    const prevTitle = focusedMemo.text;
    const prevDetail = focusedMemo.detail;

    focusedMemo.text = newTitle;
    focusedMemo.detail = editBodyInput.value.slice(0, MAX_DETAIL);
    if (!saveMemos()) {
      focusedMemo.text = prevTitle;
      focusedMemo.detail = prevDetail;
      return;
    }

    focusedMemo.el.textContent = newTitle;
    updateDetailUI(focusedMemo);
    renderFolderTree();
    showViewMode();
  });

  function initStars() {
    starCanvas.width = window.innerWidth;
    starCanvas.height = window.innerHeight;
    stars.length = 0;
    const colors = ['#e0f2fe', '#c4b5fd', '#bae6fd', '#f8fafc'];
    for (let i = 0; i < STAR_COUNT; i++) {
      const depth = 0.2 + Math.random() * 0.8;
      stars.push({
        x: Math.random() * starCanvas.width,
        y: Math.random() * starCanvas.height,
        r: 0.4 + depth * 1.1,
        depth: depth,
        baseAlpha: 0.12 + depth * 0.32,
        twinkleFreq: 0.0008 + Math.random() * 0.0022,
        phase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function updateSphereSize() {
    const minSide = Math.min(window.innerWidth, window.innerHeight);
    const newRadius = Math.max(180, Math.min(820, minSide * 0.56));
    const ratio = maxRadius > 0 ? newRadius / maxRadius : 1;
    maxRadius = newRadius;
    for (let i = 0; i < memos.length; i++) {
      memos[i].x *= ratio;
      memos[i].y *= ratio;
      memos[i].z *= ratio;
      memos[i].bx *= ratio;
      memos[i].by *= ratio;
      memos[i].bz *= ratio;
      memos[i].tx *= ratio;
      memos[i].ty *= ratio;
      memos[i].tz *= ratio;
    }
    initStars();
  }

  window.addEventListener('resize', updateSphereSize);
  updateSphereSize();

  function drawStars(tVal) {
    const w = starCanvas.width;
    const h = starCanvas.height;
    ctx.clearRect(0, 0, w, h);
    const offsetX = (-camRy * 1.4 - camX * 0.15);
    const offsetY = (camRx * 1.4 - camY * 0.15);
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      let sx = (s.x + offsetX * s.depth) % w;
      let sy = (s.y + offsetY * s.depth) % h;
      if (sx < 0) sx += w;
      if (sy < 0) sy += h;
      const twinkle = 0.65 + 0.35 * Math.sin(tVal * s.twinkleFreq + s.phase);
      ctx.globalAlpha = s.baseAlpha * twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function updateUI() {
    const activeCount = getActiveMemos().length;
    emptyMessage.style.display = activeCount === 0 ? 'block' : 'none';
    memoCountBadge.textContent = String(activeCount);
    memoInput.placeholder = activeCount >= MAX_MEMOS ? t('memoFullPlaceholder') : t('memoPlaceholder');
    renderFolderTree();
  }

  function clearFocus() {
    if (!focusedMemo) return;
    rotateX = camRx;
    rotateY = camRy;
    rotSpeedFactor = 0;
    focusedMemo.el.classList.remove('focused', 'hidden-focused');
    focusedMemo.lastOpacity = '';
    focusedMemo.lastZIndex = '';
    focusedMemo.lastFilter = '';
    focusedMemo.el.style.filter = '';
    focusedMemo = null;
    document.body.classList.remove('is-focused');
    closeFocusBtn.style.display = 'none';
    focusLayer.classList.remove('active');
    inputArea.classList.remove('hidden-during-focus');
    hintEl.style.opacity = '1';
    showViewMode();
    detailOverlay.scrollTop = 0;
    for (let i = 0; i < memos.length; i++) {
      memos[i].el.classList.remove('dimmed');
      memos[i].el.style.filter = '';
      memos[i].lastFilter = '';
    }
  }

  function setFocus(memoObj) {
    if (!memoObj || memoObj.trashed || focusedMemo === memoObj) return;
    closeSearchOverlay();
    clearFocus();
    focusedMemo = memoObj;
    document.body.classList.add('is-focused');
    memoObj.el.classList.add('focused');
    memoObj.el.style.filter = '';
    memoObj.lastFilter = '';
    closeFocusBtn.style.display = 'block';
    inputArea.classList.add('hidden-during-focus');
    hintEl.style.opacity = '0';
    showViewMode();
    updateDetailUI(memoObj);
    detailOverlay.scrollTop = 0;
    detailBookmarkBtn.textContent = memoObj.bookmarked ? '★' : '☆';
    detailBookmarkBtn.classList.toggle('bookmarked', memoObj.bookmarked);

    for (let i = 0; i < memos.length; i++) {
      if (memos[i] !== memoObj) {
        memos[i].el.style.filter = '';
        memos[i].lastFilter = '';
        memos[i].el.classList.add('dimmed');
      }
    }
  }

  function createMemo(text, detail = '', bookmarked = false, folderId = null, trashed = false, skipSave = false) {
    const el = document.createElement('div');
    el.className = 'memo-item' + (trashed ? ' trashed' : '');
    el.textContent = text;
    sphere.appendChild(el);

    const memoObj = {
      text: text,
      detail: detail,
      bookmarked: Boolean(bookmarked),
      folderId: folderId || null,
      trashed: Boolean(trashed),
      el: el,
      x: 0,
      y: 0,
      z: 0,
      bx: 0,
      by: 0,
      bz: 0,
      tx: 0,
      ty: 0,
      tz: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      baseSpeed: 0.14 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
      renderRx: (Math.random() - 0.5) * 40,
      renderRy: Math.random() * 360,
      renderRz: (Math.random() - 0.5) * 16,
      pulseAmp: 0.04 + Math.random() * 0.05,
      pulseFreq: 0.0003 + Math.random() * 0.0006,
      currentScale: 1,
      lastOpacity: '',
      lastZIndex: '',
      lastFilter: ''
    };

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (sidebar.classList.contains('open')) {
        inlineFolderMode = null;
        sidebar.classList.remove('open');
        return;
      }
      if (!dragMoved && !memoObj.trashed && !searchBarOverlay.classList.contains('open')) {
        setFocus(memoObj);
      }
    });

    memos.push(memoObj);
    if (!skipSave) {
      if (!saveMemos()) {
        el.remove();
        memos.pop();
        return false;
      }
      distributeEvenly(false);
    }
    updateUI();
    return true;
  }

  function addMemo() {
    if (getActiveMemos().length >= MAX_MEMOS) {
      alert(t('memoLimitAlert'));
      return;
    }
    const text = memoInput.value.trim();
    if (text === '') return;
    const detail = detailInput.value.slice(0, MAX_DETAIL);
    if (!createMemo(text, detail, false, null, false)) return;
    memoInput.value = '';
    detailInput.value = '';
    detailCount.textContent = '0';
    detailPanel.classList.remove('open');
    toggleDetailBtn.textContent = t('openDetailInput');
  }

  addBtn.addEventListener('click', addMemo);
  memoInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addMemo(); });
  closeFocusBtn.addEventListener('click', (e) => { e.stopPropagation(); clearFocus(); });

  folders = loadFolders();
  const savedData = loadMemos();
  if (savedData.length > 0) {
    savedData.forEach((item) => {
      if (typeof item === 'string') {
        createMemo(item, '', false, null, false, true);
      } else if (item && typeof item.text === 'string') {
        createMemo(item.text, item.detail || '', Boolean(item.bookmarked), item.folderId || null, Boolean(item.trashed), true);
      }
    });
    distributeEvenly(true);
  }
  applyLanguage();

  function lerp(current, target, speed) {
    return current + (target - current) * speed;
  }

  function angleDiff(current, target) {
    return ((((target - current) % 360) + 540) % 360) - 180;
  }

  function lerpAngle(current, target, speed) {
    return current + angleDiff(current, target) * speed;
  }

  function animate(time) {
    const tNow = typeof time === 'number' ? time : performance.now();

    // 視点の回転角を反映した本当の奥行き（viewZ）を計算するための sin / cos
    const radY = (camRy * Math.PI) / 180;
    const radX = (camRx * Math.PI) / 180;
    const cosY = Math.cos(radY);
    const sinY = Math.sin(radY);
    const cosX = Math.cos(radX);
    const sinX = Math.sin(radX);

    const outerLimit = maxRadius * 0.97;
    const minGap = maxRadius * 0.22;
    const minGapSq = minGap * minGap;

    for (let i = 0; i < memos.length; i++) {
      const m = memos[i];
      if (m.trashed) continue;

      if (m !== focusedMemo) {
        const dx = m.tx - m.x;
        const dy = m.ty - m.y;
        const dz = m.tz - m.z;
        const distToTarget = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (distToTarget < maxRadius * 0.04) {
          pickRandomTarget(m);
        } else {
          const desiredVx = (dx / distToTarget) * m.baseSpeed;
          const desiredVy = (dy / distToTarget) * m.baseSpeed;
          const desiredVz = (dz / distToTarget) * m.baseSpeed;
          m.vx = lerp(m.vx, desiredVx, 0.02);
          m.vy = lerp(m.vy, desiredVy, 0.02);
          m.vz = lerp(m.vz, desiredVz, 0.02);
        }

        // 他のメモに近づきすぎたら、反対方向へ軽く避ける（反発力）
        for (let j = 0; j < memos.length; j++) {
          const other = memos[j];
          if (other === m || other.trashed) continue;
          const rx = m.x - other.x;
          const ry = m.y - other.y;
          const rz = m.z - other.z;
          const distSq = rx * rx + ry * ry + rz * rz;
          if (distSq > 0.001 && distSq < minGapSq) {
            const dist = Math.sqrt(distSq);
            const push = ((minGap - dist) / minGap) * 0.04;
            m.vx += (rx / dist) * push;
            m.vy += (ry / dist) * push;
            m.vz += (rz / dist) * push;
          }
        }

        m.x += m.vx;
        m.y += m.vy;
        m.z += m.vz;

        // 外側の輪郭がでこぼこしないよう、外周を超えた分を滑らかに球面上へ引き戻す
        let r = Math.sqrt(m.x * m.x + m.y * m.y + m.z * m.z);
        if (r > outerLimit) {
          const pull = outerLimit / r;
          m.x = lerp(m.x, m.x * pull, 0.18);
          m.y = lerp(m.y, m.y * pull, 0.18);
          m.z = lerp(m.z, m.z * pull, 0.18);
          r = Math.sqrt(m.x * m.x + m.y * m.y + m.z * m.z);
        }

        const edgeRatio = Math.max(0, Math.min(1, r / maxRadius));

        // 中心付近（0.42以下）は回転させず、外側ではS字カーブ（smoothstep）で滑らかに外を向かせる
        const rawOuter = Math.max(0, Math.min(1, (edgeRatio - 0.42) / 0.54));
        const smoothOuter = rawOuter * rawOuter * (3 - 2 * rawOuter);
        const followStrength = smoothOuter * 0.065;

        if (followStrength > 0.0001) {
          const horiz = Math.sqrt(m.x * m.x + m.z * m.z);
          const horizRatio = horiz / maxRadius;

          // 上から見た中心（北極・南極付近）では横の角度が急反転するため、横回転（renderRy）にブレーキをかける
          const rawHoriz = Math.max(0, Math.min(1, (horizRatio - 0.22) / 0.33));
          const horizFade = rawHoriz * rawHoriz * (3 - 2 * rawHoriz);

          const outwardRy = (Math.atan2(m.x, m.z) * 180) / Math.PI;
          const outwardRx = (Math.atan2(-m.y, horiz) * 180) / Math.PI;

          const useBack = Math.abs(angleDiff(m.renderRy, outwardRy)) > 90;
          const targetRy = useBack ? outwardRy + 180 : outwardRy;
          const targetRx = useBack ? -outwardRx : outwardRx;

          const ryStrength = followStrength * horizFade;
          if (ryStrength > 0.0001) {
            m.renderRy = lerpAngle(m.renderRy, targetRy, ryStrength);
          }

          m.renderRx = lerpAngle(m.renderRx, targetRx, followStrength * 0.75);
          m.renderRz = lerpAngle(m.renderRz, 0, followStrength * 0.55);
        }

        m.currentScale = 1 + Math.sin(tNow * m.pulseFreq + m.phase) * m.pulseAmp;
      }

      m.el.style.transform = `translate3d(${m.x}px, ${m.y}px, ${m.z}px) rotateY(${m.renderRy}deg) rotateX(${m.renderRx}deg) rotateZ(${m.renderRz}deg) scale(${m.currentScale})`;

      // 回転後のカメラから見た奥行き viewZ を算出（rotateY → rotateX）
      const z1 = -m.x * sinY + m.z * cosY;
      const viewZ = m.y * sinX + z1 * cosX;

      const nextZ = m === focusedMemo ? '999' : String(Math.round(viewZ + maxRadius + 10));
      if (m.lastZIndex !== nextZ) {
        m.el.style.zIndex = nextZ;
        m.lastZIndex = nextZ;
      }

      if (m === focusedMemo) {
        if (!m.el.classList.contains('hidden-focused') && m.lastOpacity !== '1') {
          m.el.style.opacity = '1';
          m.lastOpacity = '1';
        }
      } else {
        // 奥(-maxRadius) = 0.0、中心(0) = 0.5、手前(+maxRadius) = 1.0 に変換
        const normalizedZ = Math.max(0, Math.min(1, (viewZ + maxRadius) / (maxRadius * 2)));

        // 手前側（0.55より手前）ははっきり 1.00 で表示し、奥側だけを段階的に薄くする
        let baseOpacity = 1.0;
        if (normalizedZ < 0.55) {
          const backRatio = normalizedZ / 0.55;
          baseOpacity = 0.12 + backRatio * backRatio * 0.88;
        }

        const nextOpacity = (focusedMemo ? baseOpacity * 0.22 : baseOpacity).toFixed(2);
        if (m.lastOpacity !== nextOpacity) {
          m.el.style.opacity = nextOpacity;
          m.lastOpacity = nextOpacity;
        }

        // 手前側はぼかしなし、奥側だけ段階的にぼかす
        if (!focusedMemo) {
          let nextFilter = 'none';
          if (normalizedZ < 0.25) nextFilter = 'blur(2.8px)';
          else if (normalizedZ < 0.40) nextFilter = 'blur(1.6px)';
          else if (normalizedZ < 0.50) nextFilter = 'blur(0.8px)';

          if (m.lastFilter !== nextFilter) {
            m.el.style.filter = nextFilter;
            m.lastFilter = nextFilter;
          }
        }
      }
    }

    if (focusedMemo) {
      const slowCam = 0.028;
      camX = lerp(camX, -focusedMemo.x, slowCam);
      camY = lerp(camY, -focusedMemo.y, slowCam);
      camZ = lerp(camZ, -focusedMemo.z, slowCam);
      camRx = lerpAngle(camRx, -focusedMemo.renderRx, slowCam);
      camRy = lerpAngle(camRy, -focusedMemo.renderRy, slowCam);
      camRz = lerpAngle(camRz, -focusedMemo.renderRz, slowCam);
      camScale = lerp(camScale, 1.32, slowCam);
      const isNarrow = window.innerWidth <= 600;
      const visualShift = window.innerHeight * (isNarrow ? 0.16 : 0.14);
      const perspectiveFactor = 1200 / (1200 - 360);
      camOffsetY = lerp(camOffsetY, -(visualShift / perspectiveFactor), slowCam);
      sphere.style.transform = `translate3d(0px, ${camOffsetY}px, 360px) scale(${camScale}) rotateZ(${camRz}deg) rotateX(${camRx}deg) rotateY(${camRy}deg) translate3d(${camX}px, ${camY}px, ${camZ}px)`;

      const distRemain =
        Math.abs(camX + focusedMemo.x) +
        Math.abs(camY + focusedMemo.y) +
        Math.abs(camZ + focusedMemo.z);
      if (distRemain < 18 && !focusLayer.classList.contains('active')) {
        focusedMemo.el.classList.add('hidden-focused');
        focusLayer.classList.add('active');
      }
    } else {
      const returnCam = 0.038;
      if (!isDragging) {
        rotSpeedFactor = lerp(rotSpeedFactor, 1, 0.02);
        rotateY += 0.055 * rotSpeedFactor;
        rotateX += 0.016 * rotSpeedFactor;
      }
      camX = lerp(camX, 0, returnCam);
      camY = lerp(camY, 0, returnCam);
      camZ = lerp(camZ, 0, returnCam);
      camRx = lerp(camRx, rotateX, returnCam);
      camRy = lerp(camRy, rotateY, returnCam);
      camRz = lerp(camRz, 0, returnCam);
      camScale = lerp(camScale, 1, returnCam);
      camOffsetY = lerp(camOffsetY, 0, returnCam);
      sphere.style.transform = `translate3d(0px, ${camOffsetY}px, 0px) scale(${camScale}) rotateZ(${camRz}deg) rotateX(${camRx}deg) rotateY(${camRy}deg) translate3d(${camX}px, ${camY}px, ${camZ}px)`;
    }

    drawStars(tNow);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // マウス操作
  document.addEventListener('mousedown', (e) => {
    if (isInteractiveUI(e.target) || focusedMemo) return;
    isDragging = true;
    dragMoved = false;
    startX = e.clientX;
    startY = e.clientY;
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging || focusedMemo) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
    rotateY += dx * 0.4;
    rotateX -= dy * 0.4;
    startX = e.clientX;
    startY = e.clientY;
  });

  document.addEventListener('mouseup', () => { isDragging = false; });

  // スマホのタッチ操作
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    if (isInteractiveUI(e.target) || focusedMemo) return;
    isDragging = true;
    dragMoved = false;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!isDragging || focusedMemo || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMoved = true;
    rotateY += dx * 0.45;
    rotateX -= dy * 0.45;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', () => {
    isDragging = false;
    setTimeout(() => { dragMoved = false; }, 60);
  });

  document.addEventListener('click', (e) => {
    if (sidebar.classList.contains('open') && !e.target.closest('#sidebar') && !e.target.closest('#toggleSidebarBtn')) {
      inlineFolderMode = null;
      sidebar.classList.remove('open');
      return;
    }
    if (isInteractiveUI(e.target)) return;
    if (!dragMoved && focusedMemo) clearFocus();
  });
}