const memoInput = document.getElementById('memoInput');
const addBtn = document.getElementById('addBtn');
const sphere = document.getElementById('sphere');
const closeFocusBtn = document.getElementById('closeFocusBtn');
const emptyMessage = document.getElementById('emptyMessage');
const starCanvas = document.getElementById('starCanvas');

const toggleDetailBtn = document.getElementById('toggleDetailBtn');
const detailPanel = document.getElementById('detailPanel');
const detailInput = document.getElementById('detailInput');
const detailCount = document.getElementById('detailCount');

const detailOverlay = document.getElementById('detailOverlay');
const detailViewMode = document.getElementById('detailViewMode');
const detailEditMode = document.getElementById('detailEditMode');
const detailBody = document.getElementById('detailBody');
const detailBookmarkBtn = document.getElementById('detailBookmarkBtn');
const editDetailBtn = document.getElementById('editDetailBtn');
const editTitleInput = document.getElementById('editTitleInput');
const editBodyInput = document.getElementById('editBodyInput');
const editDetailCount = document.getElementById('editDetailCount');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const saveEditBtn = document.getElementById('saveEditBtn');

const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
const closeSidebarBtn = document.getElementById('closeSidebarBtn');
const sidebar = document.getElementById('sidebar');
const memoCountBadge = document.getElementById('memoCountBadge');
const addRootFolderBtn = document.getElementById('addRootFolderBtn');
const filterBookmarkBtn = document.getElementById('filterBookmarkBtn');
const folderTree = document.getElementById('folderTree');

const searchTriggerBtn = document.getElementById('searchTriggerBtn');
const searchBarOverlay = document.getElementById('searchBarOverlay');
const searchInput = document.getElementById('searchInput');
const searchTarget = document.getElementById('searchTarget');
const closeSearchBtn = document.getElementById('closeSearchBtn');

const folderDeleteModal = document.getElementById('folderDeleteModal');
const deleteModalTitle = document.getElementById('deleteModalTitle');
const modalMoveToUnclassifiedBtn = document.getElementById('modalMoveToUnclassifiedBtn');
const modalDeleteAllBtn = document.getElementById('modalDeleteAllBtn');
const modalCancelBtn = document.getElementById('modalCancelBtn');

if (!memoInput || !addBtn || !sphere || !starCanvas || !sidebar || !folderTree) {
  console.error('HTMLの必須要素が見つかりません。');
} else {
  const ctx = starCanvas.getContext('2d');
  const STORAGE_KEY = 'sphere_memos_v1';
  const FOLDER_KEY = 'sphere_folders_v1';
  const MAX_MEMOS = 50;

  const memos = [];
  let folders = [];
  const stars = [];
  const STAR_COUNT = 110;
  let maxRadius = 260;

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
  let flyingElements = [];
  let inlineFolderMode = null;
  let draggedMemoIndex = null;
  let isMemoDragging = false;

  function generateId(prefix) {
    return prefix + '_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
  }

  function saveMemos() {
    try {
      const data = memos.map((m) => ({
        text: m.text,
        detail: m.detail || '',
        bookmarked: Boolean(m.bookmarked),
        folderId: m.folderId || null
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('メモ保存エラー:', err);
    }
  }

  function saveFolders() {
    try {
      localStorage.setItem(FOLDER_KEY, JSON.stringify(folders));
    } catch (err) {
      console.error('フォルダ保存エラー:', err);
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

  function clearFlyingResults() {
    for (let i = 0; i < flyingElements.length; i++) {
      flyingElements[i].remove();
    }
    flyingElements = [];
    for (let i = 0; i < memos.length; i++) {
      memos[i].el.classList.remove('extracted');
    }
  }

  function matchesSearch(memoObj) {
    if (searchQuery === '') return false;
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
    const centerX = window.innerWidth / 2;
    const rowStep = 44;
    const anchorY = window.innerHeight * 0.34;
    const startTop = Math.max(90, anchorY - ((Math.min(hits.length, 4) - 1) * rowStep) / 2);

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
      const targetTop = startTop + index * rowStep;

      setTimeout(() => {
        clone.style.left = `${targetLeft}px`;
        clone.style.top = `${targetTop}px`;
        setTimeout(() => {
          clone.style.animationDelay = `${(index % 5) * 0.35}s`;
          clone.classList.add('settled');
        }, 560);
      }, 20 + index * 35);
    });
  }

  function closeSearchOverlay() {
    searchBarOverlay.classList.remove('open');
    searchTriggerBtn.classList.remove('hidden');
    searchQuery = '';
    searchInput.value = '';
    clearFlyingResults();
  }

  searchTriggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    searchTriggerBtn.classList.add('hidden');
    searchBarOverlay.classList.add('open');
    searchInput.focus();
  });

  closeSearchBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeSearchOverlay();
  });

  searchBarOverlay.addEventListener('click', (e) => {
    e.stopPropagation();
  });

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
    input.placeholder = placeholderText || 'フォルダ名...';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'inline-folder-save';
    saveBtn.textContent = '決定';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'inline-folder-cancel';
    cancelBtn.textContent = '取消';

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

    saveBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      submit();
    });

    cancelBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      cancel();
    });

    input.addEventListener('click', (e) => e.stopPropagation());
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') submit();
      if (e.key === 'Escape') cancel();
    });

    form.appendChild(input);
    form.appendChild(saveBtn);
    form.appendChild(cancelBtn);

    setTimeout(() => {
      input.focus();
      input.select();
    }, 0);

    return form;
  }

  function attachDropTarget(headerEl, targetFolderId) {
    headerEl.addEventListener('dragover', (e) => {
      if (draggedMemoIndex === null) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      headerEl.classList.add('drag-over');
    });

    headerEl.addEventListener('dragleave', () => {
      headerEl.classList.remove('drag-over');
    });

    headerEl.addEventListener('drop', (e) => {
      e.preventDefault();
      headerEl.classList.remove('drag-over');
      if (draggedMemoIndex === null) return;
      const targetMemo = memos[draggedMemoIndex];
      draggedMemoIndex = null;
      if (!targetMemo) return;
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
      optNone.textContent = '未分類';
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
        const overs = folderTree.querySelectorAll('.drag-over');
        overs.forEach((el) => el.classList.remove('drag-over'));
        setTimeout(() => {
          isMemoDragging = false;
        }, 50);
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
        if (focusedMemo === memoObj && detailBookmarkBtn) {
          detailBookmarkBtn.textContent = memoObj.bookmarked ? '★' : '☆';
          detailBookmarkBtn.classList.toggle('bookmarked', memoObj.bookmarked);
        }
      });

      row.appendChild(textSpan);
      row.appendChild(buildMoveSelect(memoObj));
      row.appendChild(star);

      row.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isMemoDragging) return;
        setFocus(memoObj);
      });
      return row;
    }

    function renderFolderNode(folderObj, container, isRoot) {
      const block = document.createElement('div');
      block.className = 'folder-block' + (isRoot ? ' root-block' : '');

      if (inlineFolderMode && inlineFolderMode.type === 'rename' && inlineFolderMode.folderId === folderObj.id) {
        const renameForm = createInlineFolderForm(folderObj.name, 'フォルダ名...', (newName) => {
          folderObj.name = newName;
          saveFolders();
          renderFolderTree();
        });
        block.appendChild(renameForm);
      } else {
        const header = document.createElement('div');
        header.className = 'folder-header-row';
        attachDropTarget(header, folderObj.id);

        const nameSpan = document.createElement('span');
        nameSpan.className = 'folder-name';
        nameSpan.textContent = '📁 ' + folderObj.name;

        const addSubBtn = document.createElement('button');
        addSubBtn.className = 'folder-btn';
        addSubBtn.title = 'サブフォルダ作成';
        addSubBtn.textContent = '＋';
        addSubBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          inlineFolderMode = { type: 'addSub', parentId: folderObj.id, folderId: null };
          renderFolderTree();
        });

        const renameBtn = document.createElement('button');
        renameBtn.className = 'folder-btn';
        renameBtn.title = '名前変更';
        renameBtn.textContent = '✎';
        renameBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          inlineFolderMode = { type: 'rename', parentId: null, folderId: folderObj.id };
          renderFolderTree();
        });

        const delBtn = document.createElement('button');
        delBtn.className = 'folder-btn';
        delBtn.title = '削除';
        delBtn.textContent = '×';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          pendingDeleteFolderId = folderObj.id;
          deleteModalTitle.textContent = `「${folderObj.name}」を削除しますか`;
          folderDeleteModal.classList.add('open');
        });

        header.appendChild(nameSpan);
        header.appendChild(addSubBtn);
        header.appendChild(renameBtn);
        header.appendChild(delBtn);
        block.appendChild(header);
      }

      if (inlineFolderMode && inlineFolderMode.type === 'addSub' && inlineFolderMode.parentId === folderObj.id) {
        const subForm = createInlineFolderForm('', 'サブフォルダ名...', (name) => {
          folders.push({ id: generateId('fld'), name: name, parentId: folderObj.id });
          saveFolders();
          renderFolderTree();
        });
        block.appendChild(subForm);
      }

      const folderMemos = memos.filter((m) => m.folderId === folderObj.id && (!bookmarkOnly || m.bookmarked));
      folderMemos.forEach((m) => block.appendChild(createMemoRow(m)));

      const children = folders.filter((f) => f.parentId === folderObj.id);
      children.forEach((c) => renderFolderNode(c, block, false));

      container.appendChild(block);
    }

    if (inlineFolderMode && inlineFolderMode.type === 'addRoot') {
      const rootForm = createInlineFolderForm('', '新しいフォルダ名...', (name) => {
        folders.push({ id: generateId('fld'), name: name, parentId: null });
        saveFolders();
        renderFolderTree();
      });
      folderTree.appendChild(rootForm);
    }

    const roots = folders.filter((f) => !f.parentId);
    roots.forEach((r) => renderFolderNode(r, folderTree, true));

    const validIds = new Set(folders.map((f) => f.id));
    const unclassified = memos.filter((m) => (!m.folderId || !validIds.has(m.folderId)) && (!bookmarkOnly || m.bookmarked));

    const uBlock = document.createElement('div');
    uBlock.className = 'folder-block root-block';
    const uHead = document.createElement('div');
    uHead.className = 'folder-header-row';
    uHead.textContent = '未分類';
    uHead.style.color = '#94a3b8';
    attachDropTarget(uHead, null);
    uBlock.appendChild(uHead);
    unclassified.forEach((m) => uBlock.appendChild(createMemoRow(m)));
    folderTree.appendChild(uBlock);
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
    memos.forEach((m) => {
      if (m.folderId && delIds.includes(m.folderId)) m.folderId = null;
    });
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
    for (let i = memos.length - 1; i >= 0; i--) {
      if (memos[i].folderId && delIds.includes(memos[i].folderId)) {
        if (focusedMemo === memos[i]) clearFocus();
        memos[i].el.remove();
        memos.splice(i, 1);
      }
    }
    folders = folders.filter((f) => !delIds.includes(f.id));
    saveFolders();
    saveMemos();
    pendingDeleteFolderId = null;
    folderDeleteModal.classList.remove('open');
    updateUI();
  });

  toggleSidebarBtn.addEventListener('click', (e) => {
    e.stopPropagation();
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
    filterBookmarkBtn.textContent = bookmarkOnly ? '★ お気に入りのみ' : '☆ お気に入りのみ';
    renderFolderTree();
  });

  toggleDetailBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = detailPanel.classList.toggle('open');
    toggleDetailBtn.textContent = isOpen ? '詳細を閉じる' : '＋詳細を書く';
  });

  detailInput.addEventListener('input', () => {
    detailCount.textContent = String(detailInput.value.length);
  });

  editBodyInput.addEventListener('input', () => {
    editDetailCount.textContent = String(editBodyInput.value.length);
  });

  detailOverlay.addEventListener('click', (e) => e.stopPropagation());

  detailBookmarkBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!focusedMemo) return;
    focusedMemo.bookmarked = !focusedMemo.bookmarked;
    detailBookmarkBtn.textContent = focusedMemo.bookmarked ? '★' : '☆';
    detailBookmarkBtn.classList.toggle('bookmarked', focusedMemo.bookmarked);
    saveMemos();
    renderFolderTree();
  });

  function updateDetailUI(memoObj) {
    const hasDetail = Boolean(memoObj.detail && memoObj.detail.trim() !== '');
    if (hasDetail) {
      detailOverlay.classList.remove('empty-detail');
      detailBody.textContent = memoObj.detail;
      detailBody.style.display = 'block';
      editDetailBtn.textContent = '編集';
    } else {
      detailOverlay.classList.add('empty-detail');
      detailBody.textContent = '';
      detailBody.style.display = 'none';
      editDetailBtn.textContent = '詳細を追加';
    }
  }

  function showViewMode() {
    detailViewMode.style.display = 'flex';
    detailEditMode.style.display = 'none';
    if (focusedMemo) updateDetailUI(focusedMemo);
  }

  function showEditMode() {
    if (!focusedMemo) return;
    detailOverlay.classList.remove('empty-detail');
    editTitleInput.value = focusedMemo.text;
    editBodyInput.value = focusedMemo.detail || '';
    editDetailCount.textContent = String(editBodyInput.value.length);
    detailViewMode.style.display = 'none';
    detailEditMode.style.display = 'flex';
  }

  editDetailBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showEditMode();
  });

  cancelEditBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showViewMode();
  });

  saveEditBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!focusedMemo) return;
    const newTitle = editTitleInput.value.trim();
    if (newTitle === '') return;
    const newDetail = editBodyInput.value.slice(0, 1000);
    focusedMemo.text = newTitle;
    focusedMemo.detail = newDetail;
    focusedMemo.el.textContent = newTitle;
    updateDetailUI(focusedMemo);
    saveMemos();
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
    const newRadius = Math.max(120, Math.min(340, minSide * 0.38));
    const ratio = maxRadius > 0 ? newRadius / maxRadius : 1;
    maxRadius = newRadius;
    for (let i = 0; i < memos.length; i++) {
      memos[i].baseR *= ratio;
    }
    initStars();
  }

  window.addEventListener('resize', updateSphereSize);
  updateSphereSize();

  function drawStars(t) {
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
      const twinkle = 0.65 + 0.35 * Math.sin(t * s.twinkleFreq + s.phase);
      ctx.globalAlpha = s.baseAlpha * twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function updateUI() {
    emptyMessage.style.display = memos.length === 0 ? 'block' : 'none';
    memoCountBadge.textContent = String(memos.length);
    memoInput.placeholder = memos.length >= MAX_MEMOS ? '上限（50個）に達しました' : 'メモを入力...';
    renderFolderTree();
  }

  function clearFocus() {
    if (!focusedMemo) return;
    rotateX = camRx;
    rotateY = camRy;
    rotSpeedFactor = 0;
    focusedMemo.el.classList.remove('focused');
    focusedMemo = null;
    closeFocusBtn.style.display = 'none';
    showViewMode();
    detailOverlay.style.display = 'none';
    detailOverlay.scrollTop = 0;
    for (let i = 0; i < memos.length; i++) {
      memos[i].el.classList.remove('dimmed');
    }
  }

  function setFocus(memoObj) {
    if (focusedMemo === memoObj) return;
    clearFocus();
    focusedMemo = memoObj;
    memoObj.el.classList.add('focused');
    closeFocusBtn.style.display = 'block';
    showViewMode();
    updateDetailUI(memoObj);
    detailOverlay.scrollTop = 0;
    detailOverlay.style.display = 'block';
    detailBookmarkBtn.textContent = memoObj.bookmarked ? '★' : '☆';
    detailBookmarkBtn.classList.toggle('bookmarked', memoObj.bookmarked);
    for (let i = 0; i < memos.length; i++) {
      if (memos[i] !== memoObj) memos[i].el.classList.add('dimmed');
    }
  }

  function createMemo(text, detail = '', bookmarked = false, folderId = null, skipSave = false) {
    const el = document.createElement('div');
    el.className = 'memo-item';
    el.textContent = text;
    sphere.appendChild(el);

    const minR = maxRadius * 0.2;
    const memoObj = {
      text: text,
      detail: detail,
      bookmarked: Boolean(bookmarked),
      folderId: folderId || null,
      el: el,
      theta: Math.random() * Math.PI * 2,
      phi: Math.acos(2 * Math.random() - 1),
      vTheta: (Math.random() - 0.5) * 0.008,
      vPhi: (Math.random() - 0.5) * 0.008,
      baseR: minR + Math.cbrt(Math.random()) * (maxRadius - minR),
      ampR: 8 + Math.random() * 18,
      freqR: 0.0004 + Math.random() * 0.0015,
      phase: Math.random() * Math.PI * 2,
      x: 0, y: 0, z: 0,
      rx: Math.random() * 360,
      ry: Math.random() * 360,
      rz: Math.random() * 360,
      vRx: (Math.random() - 0.5) * 0.25,
      vRy: (Math.random() - 0.5) * 0.25,
      vRz: (Math.random() - 0.5) * 0.15,
      pulseAmp: Math.random() * 0.12,
      pulseFreq: 0.0005 + Math.random() * 0.0018,
      driftStrength: 0.00008 + Math.random() * 0.0002,
      currentScale: 1
    };

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!dragMoved) setFocus(memoObj);
    });

    el.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (focusedMemo === memoObj) clearFocus();
      el.remove();
      const idx = memos.indexOf(memoObj);
      if (idx > -1) memos.splice(idx, 1);
      saveMemos();
      updateUI();
    });

    memos.push(memoObj);
    if (!skipSave) saveMemos();
    updateUI();
  }

  function addMemo() {
    if (memos.length >= MAX_MEMOS) return;
    const text = memoInput.value.trim();
    if (text === '') return;
    const detail = detailInput.value.slice(0, 1000);
    createMemo(text, detail, false, null);
    memoInput.value = '';
    detailInput.value = '';
    detailCount.textContent = '0';
    detailPanel.classList.remove('open');
    toggleDetailBtn.textContent = '＋詳細を書く';
  }

  addBtn.addEventListener('click', addMemo);
  memoInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addMemo();
  });

  closeFocusBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearFocus();
  });

  folders = loadFolders();
  const savedData = loadMemos();
  if (savedData.length > 0) {
    savedData.slice(0, MAX_MEMOS).forEach((item) => {
      if (typeof item === 'string') {
        createMemo(item, '', false, null, true);
      } else if (item && typeof item.text === 'string') {
        createMemo(item.text, item.detail || '', Boolean(item.bookmarked), item.folderId || null, true);
      }
    });
  }
  updateUI();

  function lerp(current, target, speed) {
    return current + (target - current) * speed;
  }

  function animate(time) {
    const t = typeof time === 'number' ? time : performance.now();

    for (let i = 0; i < memos.length; i++) {
      const m = memos[i];
      if (m !== focusedMemo) {
        m.vTheta += (Math.random() - 0.5) * m.driftStrength;
        m.vPhi += (Math.random() - 0.5) * m.driftStrength;
        m.vTheta = Math.max(-0.01, Math.min(0.01, m.vTheta));
        m.vPhi = Math.max(-0.01, Math.min(0.01, m.vPhi));
        m.theta += m.vTheta;
        m.phi += m.vPhi;
        const r = m.baseR + Math.sin(t * m.freqR + m.phase) * m.ampR;
        m.x = r * Math.sin(m.phi) * Math.cos(m.theta);
        m.y = r * Math.cos(m.phi);
        m.z = r * Math.sin(m.phi) * Math.sin(m.theta);
        m.rx += m.vRx;
        m.ry += m.vRy;
        m.rz += m.vRz;
        m.currentScale = 1 + Math.sin(t * m.pulseFreq + m.phase) * m.pulseAmp;
      }

      m.el.style.transform = `translate3d(${m.x}px, ${m.y}px, ${m.z}px) rotateX(${m.rx}deg) rotateY(${m.ry}deg) rotateZ(${m.rz}deg) scale(${m.currentScale})`;
      m.el.style.zIndex = m === focusedMemo ? '999' : String(Math.round(m.z + maxRadius + 10));

      if (m === focusedMemo) {
        m.el.style.opacity = '1';
      } else {
        const normalizedZ = (m.z + maxRadius) / (maxRadius * 2);
        const baseOpacity = 0.25 + Math.max(0, Math.min(1, normalizedZ)) * 0.75;
        m.el.style.opacity = focusedMemo ? (baseOpacity * 0.35).toFixed(2) : baseOpacity.toFixed(2);
      }
    }

    const camSpeed = 0.035;

    if (focusedMemo) {
      camX = lerp(camX, -focusedMemo.x, camSpeed);
      camY = lerp(camY, -focusedMemo.y, camSpeed);
      camZ = lerp(camZ, -focusedMemo.z, camSpeed);
      camRx = lerp(camRx, -focusedMemo.rx, camSpeed);
      camRy = lerp(camRy, -focusedMemo.ry, camSpeed);
      camRz = lerp(camRz, -focusedMemo.rz, camSpeed);
      camScale = lerp(camScale, 1.35, camSpeed);
      const visualShift = Math.max(48, Math.min(130, window.innerHeight * 0.12));
      const perspectiveFactor = 1200 / (1200 - 360);
      camOffsetY = lerp(camOffsetY, -(visualShift / perspectiveFactor), camSpeed);
      sphere.style.transform = `translate3d(0px, ${camOffsetY}px, 360px) scale(${camScale}) rotateZ(${camRz}deg) rotateY(${camRy}deg) rotateX(${camRx}deg) translate3d(${camX}px, ${camY}px, ${camZ}px)`;
    } else {
      if (!isDragging) {
        rotSpeedFactor = lerp(rotSpeedFactor, 1, 0.02);
        rotateY += 0.08 * rotSpeedFactor;
        rotateX += 0.025 * rotSpeedFactor;
      }
      camX = lerp(camX, 0, camSpeed);
      camY = lerp(camY, 0, camSpeed);
      camZ = lerp(camZ, 0, camSpeed);
      camRx = lerp(camRx, rotateX, camSpeed);
      camRy = lerp(camRy, rotateY, camSpeed);
      camRz = lerp(camRz, 0, camSpeed);
      camScale = lerp(camScale, 1, camSpeed);
      camOffsetY = lerp(camOffsetY, 0, camSpeed);
      sphere.style.transform = `translate3d(0px, ${camOffsetY}px, 0px) scale(${camScale}) rotateZ(${camRz}deg) rotateX(${camRx}deg) rotateY(${camRy}deg) translate3d(${camX}px, ${camY}px, ${camZ}px)`;
    }

    drawStars(t);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  document.addEventListener('mousedown', (e) => {
    if (e.target.closest('.input-area') || e.target.closest('#detailOverlay') || e.target.closest('#sidebar') || e.target.closest('#searchBarOverlay') || e.target.closest('#folderDeleteModal') || e.target.tagName === 'BUTTON') return;
    if (focusedMemo) return;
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

  document.addEventListener('click', (e) => {
    if (e.target.closest('.input-area') || e.target.closest('#detailOverlay') || e.target.closest('#sidebar') || e.target.closest('#searchBarOverlay') || e.target.closest('#folderDeleteModal') || e.target.tagName === 'BUTTON') return;
    if (!dragMoved && focusedMemo) clearFocus();
  });
}