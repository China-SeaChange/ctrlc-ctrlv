(() => {
    const STORAGE_CATS = 'md_panel_cats_v48';
    const STORAGE_DOCS = 'md_panel_docs_v48';
    const STORAGE_TITLE = 'md_panel_title';
    const STORAGE_SIDEBAR_WIDTH = 'md_panel_sidebar_width_v1';
    const STORAGE_THEME = 'md_panel_theme_v1';

    let history = [];
    let historyIndex = -1;
    const MAX_HISTORY = 50;

    function pushHistory() {
        history = history.slice(0, historyIndex + 1);
        history.push(JSON.stringify(documents));
        if (history.length > MAX_HISTORY) history.shift();
        else historyIndex++;
        console.log('📜 历史:', history.length, '索引:', historyIndex);
    }

    function undo() {
        if (historyIndex > 0) {
            historyIndex--;
            documents = JSON.parse(history[historyIndex]);
            saveDocuments(documents);
            renderCategories();
            renderDocList();
            updateToolbar();
            showToast('↩ 已撤销');
            playClickSound();
        } else {
            showToast('⚠️ 没有更早的记录');
        }
    }

    function redo() {
        if (historyIndex < history.length - 1) {
            historyIndex++;
            documents = JSON.parse(history[historyIndex]);
            saveDocuments(documents);
            renderCategories();
            renderDocList();
            updateToolbar();
            showToast('↪ 已重做');
            playClickSound();
        } else {
            showToast('⚠️ 没有更新的记录');
        }
    }

    const EMOJI_LIST = [
        '📁','📂','🗂️','📋','📝','💼','🏠','🎯','📚','🔬','💡','🚀','⭐','❤️','🔥','✨','📍','🎬','🛠️','📦',
        '😊','😂','🤔','👍','👎','🎉','🎈','🌟','💻','🖥️','⌨️','🖱️','🖲️','💾','📱','📶','🔔','🔕','🚩','🏁',
        '🚗','✈️','🚢','⛵','🏠','🏢','🏭','🌍','🌞','🌙','⚡','💧','🔥','❄️','🌈','☁️','⛄','🌸','🌺','🌻',
        '🍎','🍊','🍋','🍇','🍓','🍒','🥝','🍑','🥕','🌽','🍞','🧀','🍔','🍕','🍩','☕','🍺','🍷','🥂','🍸',
        '⚽','🏀','🎾','🏈','🎱','🏓','🏸','🥊','🎯','🪁','🎲','♟️','🎸','🎹','🥁','🎺','🎻','🎤','🎧','🎭',
        '🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🦆','🦅',
        '❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','💖','💗','💘','💝','💞','💟','💕','💓','💋','💯',
        '✔️','❌','❎','❓','➡️','⬅️','⬆️','⬇️','♿️','💲','💱','©️','®️','™️','🔢','🔤','🆕','🆓','🆙','🆗',
        '😀','😃','😄','😁','😅','😆','😉','😍','😘','😗','😙','😚','😛','😜','😝','😏','😒','😓','😔','😕',
        '🌍','🌎','🌏','🌐','🗺️','🏔️','⛰️','🌋','🗻','🏕️','🏖️','🏜️','🏝️','🏞️','🏟️','🏛️','🏗️','🏘️','🏙️','🏚️'
    ];

    function loadCategories() { try { return JSON.parse(localStorage.getItem(STORAGE_CATS)) || defaultCats(); } catch(e) { return defaultCats(); } }
    function saveCategories(cats) { localStorage.setItem(STORAGE_CATS, JSON.stringify(cats)); }
    function loadDocuments() { try { return JSON.parse(localStorage.getItem(STORAGE_DOCS)) || defaultDocs(); } catch(e) { return defaultDocs(); } }
    function saveDocuments(docs) { localStorage.setItem(STORAGE_DOCS, JSON.stringify(docs)); }
    function loadPanelTitle() { return localStorage.getItem(STORAGE_TITLE) || 'SeaChange碎片化知识中转库'; }
    function savePanelTitle(title) { localStorage.setItem(STORAGE_TITLE, title); }
    function loadSidebarWidth() { const w = parseInt(localStorage.getItem(STORAGE_SIDEBAR_WIDTH)); return (w>=180 && w<=500) ? w : 280; }
    function saveSidebarWidth(w) { localStorage.setItem(STORAGE_SIDEBAR_WIDTH, String(w)); }
    function applySidebarWidth(w) { const s=document.getElementById('sidebar'); if(s){ s.style.setProperty('--sidebar-width',w+'px'); s.style.width=w+'px'; s.style.minWidth=w+'px'; } }

    function loadTheme() { return localStorage.getItem(STORAGE_THEME) || 'light'; }
    function saveTheme(t) { localStorage.setItem(STORAGE_THEME, t); }
    function applyTheme(t) {
        const isDark = t === 'dark';
        document.documentElement.classList.toggle('dark-theme', isDark);
        const btn = document.getElementById('themeToggleBtn');
        if (btn) btn.textContent = isDark ? '☀️' : '🌙';
    }
    function toggleTheme() {
        const cur = loadTheme();
        const next = cur === 'dark' ? 'light' : 'dark';
        saveTheme(next);
        applyTheme(next);
        showToast(next === 'dark' ? '🌙 暗黑模式' : '☀️ 亮色模式', 'success');
        playClickSound();
    }

    function defaultCats() {
        return [
            { id: 'cat_1', name: '工作笔记', emoji: '💼', createdAt: Date.now() },
            { id: 'cat_2', name: '学习资料', emoji: '📚', createdAt: Date.now() },
            { id: 'cat_3', name: '项目文档', emoji: '📋', createdAt: Date.now() },
            { id: 'cat_4', name: '个人随笔', emoji: '✍️', createdAt: Date.now() }
        ];
    }
    function defaultDocs() {
        const now = Date.now();
        return [{
            id: 'doc_about',
            title: '📌 关于SeaChange · 开发思路',
            content: `### 灵感来源\n\n我每天在AI时代的海量信息中穿梭，主要是通过与AI对话获取知识，很多有价值的内容都是零散地产生在聊天窗口、网页片段里。我常常需要**随时复制保存**这些内容，有些哪怕暂时用不上，但我知道以后一定会需要。\n\n于是，我萌生了做一个**无后端、纯前端**的Markdown知识归档面板的想法。\n\n---\n\n### 它能做什么？\n\n- 📋 **快速粘贴**：按 \`Ctrl+V\` 或点击右下角 + 按钮，立即将剪贴板内容保存为新文档，自动提取标题。\n- 📁 **分类归档**：创建文件夹并自定义emoji图标，拖拽分类排序，文档可以拖拽移动位置。**支持将卡片直接拖入左侧分类进行快速归类！**\n- ⭐ **置顶与评分**：重要卡片可置顶，并用1-5星标记优先级。\n- 🖼️ **HTML预览**：不仅支持Markdown，还能渲染预览HTML效果（但还不能完整运行，后面再完善）。\n- 📝 **富文本复制**：点击卡片自动复制渲染后的富文本，可直接粘贴到Word等应用中。\n- 💾 **离线存储**：所有数据保存在浏览器本地，无需服务器，刷新不丢失。\n- 📤 **导入导出**：支持导出全部数据为JSON备份，也支持导入Markdown或HTML文件。\n\n---\n\n### 设计理念\n\n我希望这是一个**简单、直观、顺手**的工具。没有复杂的设置，打开就能用。界面响应式设计，电脑和手机都能流畅操作。所有功能都围绕一个核心场景：**捕捉、整理、复用碎片化知识**。\n\n这个项目由我独立开发，如果你有任何建议或反馈，欢迎访问 seachange.chat 与我交流。`,
            categoryId: 'cat_1',
            createdAt: now,
            updatedAt: now,
            pinned: true,
            rating: 5
        }];
    }

    let categories = loadCategories().map(c => ({ ...c, emoji: c.emoji || '📁' }));
    let documents = loadDocuments().map(d => ({ pinned: false, rating: 0, ...d }));
    let selectedCategoryId = null;
    let currentDocId = null;
    let detailMode = 'preview';
    let editingCategoryId = null;
    let selectedEmoji = '📁';
    let draggedDocId = null;

    pushHistory();

    function initResizer() {
        const resizer = document.getElementById('resizer');
        const sidebar = document.getElementById('sidebar');
        if (!resizer || !sidebar) return;
        let isResizing = false, startX = 0, startWidth = 0;
        const MIN_WIDTH = 180, MAX_WIDTH = 500;
        const savedWidth = loadSidebarWidth();
        applySidebarWidth(savedWidth);
        function onResizeStart(e) {
            const ev = e.touches ? e.touches[0] : e;
            isResizing = true;
            startX = ev.clientX;
            startWidth = sidebar.getBoundingClientRect().width;
            resizer.classList.add('active');
            sidebar.classList.add('resizing');
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
            e.preventDefault();
        }
        function onResizeMove(e) {
            if (!isResizing) return;
            const ev = e.touches ? e.touches[0] : e;
            const delta = ev.clientX - startX;
            let newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidth + delta));
            newWidth = Math.round(newWidth);
            applySidebarWidth(newWidth);
            e.preventDefault();
        }
        function onResizeEnd(e) {
            if (!isResizing) return;
            isResizing = false;
            resizer.classList.remove('active');
            sidebar.classList.remove('resizing');
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
            const currentWidth = sidebar.getBoundingClientRect().width;
            saveSidebarWidth(Math.round(currentWidth));
            renderDocList();
        }
        resizer.addEventListener('mousedown', onResizeStart);
        document.addEventListener('mousemove', onResizeMove);
        document.addEventListener('mouseup', onResizeEnd);
        resizer.addEventListener('touchstart', onResizeStart, { passive: false });
        document.addEventListener('touchmove', onResizeMove, { passive: false });
        document.addEventListener('touchend', onResizeEnd);
        window.addEventListener('resize', () => {
            if (window.innerWidth <= 768) return;
            const sidebarRect = sidebar.getBoundingClientRect();
            const maxAllowed = window.innerWidth - 100;
            if (sidebarRect.width > maxAllowed) {
                const newW = Math.max(MIN_WIDTH, maxAllowed);
                applySidebarWidth(newW);
                saveSidebarWidth(Math.round(newW));
            }
        });
    }

    function resetToDefault() {
        closeDetailPanel();
        closeQuickPaste();
        closeCategoryModal();
        if (confirmDialog.classList.contains('active')) confirmDialog.classList.remove('active');
        localStorage.removeItem(STORAGE_CATS);
        localStorage.removeItem(STORAGE_DOCS);
        localStorage.removeItem(STORAGE_TITLE);
        localStorage.removeItem(STORAGE_SIDEBAR_WIDTH);
        categories = defaultCats();
        documents = defaultDocs();
        selectedCategoryId = null;
        const defaultTitle = 'SeaChange碎片化知识中转库';
        sidebarTitleDisplay.textContent = defaultTitle;
        savePanelTitle(defaultTitle);
        applySidebarWidth(280);
        saveSidebarWidth(280);
        history = [];
        historyIndex = -1;
        pushHistory();
        searchInput.value = '';
        searchClear.style.display = 'none';
        saveCategories(categories);
        saveDocuments(documents);
        renderCategories();
        renderDocList();
        updateToolbar();
        showToast('🔄 已恢复默认状态', 'success');
        playSaveSound();
    }

    const $ = (s) => document.querySelector(s);
    const categoryList = $('#categoryList');
    const currentCategoryName = $('#currentCategoryName');
    const docCount = $('#docCount');
    const docListContainer = $('#docListContainer');
    const cardsGrid = $('#cardsGrid');
    const detailOverlay = $('#detailOverlay');
    const detailPanel = $('#detailPanel');
    const detailTitleInput = $('#detailTitleInput');
    const detailCategorySelect = $('#detailCategorySelect');
    const renderedContent = $('#renderedContent');
    const editTextarea = $('#editTextarea');
    const previewToggle = $('#previewToggle');
    const deleteDocBtn = $('#deleteDocBtn');
    const toastEl = $('#toast');
    const categoryModal = $('#categoryModal');
    const modalTitle = $('#modalTitle');
    const modalCategoryName = $('#modalCategoryName');
    const emojiGrid = $('#emojiGrid');
    const importFileInput = $('#importFileInput');
    const confirmDialog = $('#confirmDialog');
    const confirmMessage = $('#confirmMessage');
    const confirmOk = $('#confirmOk');
    const confirmCancel = $('#confirmCancel');
    const searchInput = $('#searchInput');
    const searchClear = $('#searchClear');
    const sidebarTitleDisplay = $('#sidebarTitleDisplay');
    const sidebarTitleInput = $('#sidebarTitleInput');
    const sidebar = $('#sidebar');
    const mobileMenuBtn = $('#mobileMenuBtn');
    const quickPasteOverlay = $('#quickPasteOverlay');
    const quickPastePanel = $('#quickPastePanel');
    const quickPasteTitleInput = $('#quickPasteTitleInput');
    const quickPasteCategorySelect = $('#quickPasteCategorySelect');
    const quickPasteTextarea = $('#quickPasteTextarea');
    const closeQuickPasteBtn = $('#closeQuickPasteBtn');
    const quickPasteCancelBtn = $('#quickPasteCancelBtn');
    const quickPasteSaveBtn = $('#quickPasteSaveBtn');
    const fabBtn = $('#fabBtn');
    const backToTopBtn = $('#backToTopBtn');
    const clearAllDocsBtn = $('#clearAllDocsBtn');
    const clearAllFoldersBtn = $('#clearAllFoldersBtn');
    const fullscreenBtn = $('#fullscreenBtn');
    const resetDefaultBtn = $('#resetDefaultBtn');
    const themeToggleBtn = $('#themeToggleBtn');

    themeToggleBtn.addEventListener('click', toggleTheme);
    resetDefaultBtn.addEventListener('click', () => {
        showConfirm('⚠️ 此操作将清除所有数据并恢复出厂默认状态！\n\n包括：所有文档、所有分类、标题、侧边栏宽度等。\n\n确定要继续吗？', () => { resetToDefault(); });
    });

    let audioCtx = null;
    function initAudio() { if (audioCtx) return; try { audioCtx = new(window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch(e) {} }
    function playSound(freq, duration = 0.08, type = 'sine', vol = 0.3) {
        if (!audioCtx) initAudio();
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    }
    function playClickSound() { playSound(800, 0.08); }
    function playCategorySound() { playSound(600, 0.1); }
    function playSaveSound() { playSound(1000, 0.12); }
    function playDeleteSound() { playSound(300, 0.15, 'triangle'); }
    function playPinSound() { playSound(1200, 0.08, 'sine', 0.2); }
    function playStarSound() { playSound(900, 0.06, 'sine', 0.2); }
    function playNewDocSound() { playSound(700, 0.1); }
    function playExportSound() { playSound(500, 0.1, 'triangle'); }
    function playImportSound() { playSound(500, 0.1, 'sine'); }

    let toastTimer;
    function showToast(msg, type = '') { clearTimeout(toastTimer); toastEl.textContent = msg; toastEl.className = 'toast ' + type + ' show'; toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800); }

    function showConfirm(message, onConfirm) {
        confirmMessage.textContent = message;
        confirmDialog.classList.add('active');
        confirmOk.focus();
        const handler = () => { confirmDialog.classList.remove('active'); confirmOk.removeEventListener('click', handler); confirmCancel.removeEventListener('click', cancelHandler); document.removeEventListener('keydown', keyHandler); playDeleteSound(); };
        const cancelHandler = () => { confirmDialog.classList.remove('active'); confirmOk.removeEventListener('click', handler); confirmCancel.removeEventListener('click', cancelHandler); document.removeEventListener('keydown', keyHandler); playClickSound(); };
        const keyHandler = (e) => { if (e.key === 'Enter') { e.preventDefault(); handler(); onConfirm(); } else if (e.key === 'Escape') { e.preventDefault(); cancelHandler(); } };
        confirmOk.addEventListener('click', () => { handler(); onConfirm(); });
        confirmCancel.addEventListener('click', cancelHandler);
        document.addEventListener('keydown', keyHandler);
    }

    function escapeHtml(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
    function isHtmlContent(text) { return /<(html|body|div|table|p|h[1-6]|ul|ol|li|span|a|img|br|hr|head|style|script|meta|title|link|form|input|button|select|textarea|iframe|section|article|header|footer|nav|aside|main|figure|figcaption|details|summary|dialog)/i.test(text) || /<!DOCTYPE html>/i.test(text); }
    function extractTitle(content) {
        if (isHtmlContent(content)) {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = content;
            const h1 = tempDiv.querySelector('h1');
            if (h1) return h1.textContent.trim() || 'HTML文档';
            return 'HTML文档';
        }
        const m = content.match(/^#{1,3}\s+(.+)/m);
        if (m) return m[1].trim();
        const first = content.split('\n').find(l => l.trim());
        return first ? first.trim().substring(0, 60) : '未命名文档';
    }
    function getPreview(c) {
        if (isHtmlContent(c)) return c.replace(/<[^>]+>/g,'').substring(0,180) || '(HTML内容)';
        return c.split('\n').filter(l => !l.trim().startsWith('#')).join(' ').replace(/[#*`>\[\]()!\-|]/g,'').substring(0,180) || '(空文档)';
    }
    function getCatName(id) { return (categories.find(c => c.id === id) || {}).name || '未分类'; }
    function formatDate(ts) { const diff = Date.now() - ts; if (diff < 3600000) return '刚刚'; if (diff < 86400000) return Math.floor(diff/3600000)+'小时前'; if (diff < 604800000) return Math.floor(diff/86400000)+'天前'; return new Date(ts).toISOString().slice(0,10); }

    function renderContent(md) {
        if (!md || !md.trim()) return '<p style="color:var(--text-muted);">（空内容）</p>';
        let html;
        if (isHtmlContent(md)) {
            const cleanHTML = md.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<script[\s\S]*?\/>/gi, '');
            const blob = new Blob([cleanHTML], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            html = `<iframe src="${url}" style="width:100%;height:500px;border:1px solid var(--border);border-radius:8px;" sandbox="allow-scripts allow-same-origin"></iframe>`;
        } else {
            try { html = marked.parse(md); } catch { html = md; }
        }
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        tempDiv.querySelectorAll('a').forEach(a => {
            if (!a.target) a.target = '_blank';
            a.rel = 'noopener noreferrer';
        });
        return tempDiv.innerHTML;
    }

    async function copyRichText(md) {
        if (isHtmlContent(md)) {
            const cleanHTML = md.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<script[\s\S]*?\/>/gi, '');
            try {
                const blob = new Blob([cleanHTML], { type: 'text/html' });
                const clipboardItem = new ClipboardItem({ 'text/html': blob, 'text/plain': new Blob([cleanHTML.replace(/<[^>]+>/g,'')], { type: 'text/plain' }) });
                await navigator.clipboard.write([clipboardItem]);
                showToast('✅ 富文本已复制', 'success');
            } catch(err) { showToast('⚠️ 复制失败', ''); }
            return;
        }
        const rawHTML = renderContent(md);
        const hardenedHTML = (() => {
            const div = document.createElement('div');
            div.innerHTML = rawHTML;
            div.querySelectorAll('strong, b').forEach(el => el.style.fontWeight = 'bold');
            div.querySelectorAll('em, i').forEach(el => el.style.fontStyle = 'italic');
            div.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(el => { el.style.fontWeight = 'bold'; el.style.margin = '1em 0 0.5em'; if (el.tagName === 'H1') el.style.fontSize = '1.8em'; else if (el.tagName === 'H2') el.style.fontSize = '1.5em'; else if (el.tagName === 'H3') el.style.fontSize = '1.25em'; });
            div.querySelectorAll('code').forEach(el => { el.style.backgroundColor = 'var(--code-bg)'; el.style.padding = '2px 6px'; el.style.borderRadius = '4px'; el.style.color = 'var(--code-color)'; });
            div.querySelectorAll('pre').forEach(el => { el.style.backgroundColor = 'var(--pre-bg)'; el.style.color = 'var(--pre-color)'; el.style.padding = '16px 20px'; el.style.borderRadius = '8px'; el.style.overflowX = 'auto'; });
            div.querySelectorAll('pre code').forEach(el => { el.style.backgroundColor = 'transparent'; el.style.color = 'inherit'; el.style.padding = '0'; });
            div.querySelectorAll('blockquote').forEach(el => { el.style.borderLeft = '4px solid var(--accent)'; el.style.padding = '8px 16px'; el.style.margin = '0.8em 0'; el.style.backgroundColor = 'var(--blockquote-bg)'; el.style.color = 'var(--blockquote-color)'; });
            div.querySelectorAll('table').forEach(el => { el.setAttribute('border','1'); el.setAttribute('cellpadding','5'); el.setAttribute('cellspacing','0'); el.style.borderCollapse = 'collapse'; el.style.width = '100%'; el.style.margin = '1em 0'; el.style.border = '1px solid var(--table-border)'; });
            div.querySelectorAll('th, td').forEach(el => { el.style.border = '1px solid var(--table-border)'; el.style.padding = '6px 10px'; el.style.textAlign = 'left'; });
            div.querySelectorAll('th').forEach(el => { el.style.backgroundColor = 'var(--table-th-bg)'; el.style.fontWeight = 'bold'; });
            return div.innerHTML;
        })();
        const plainText = (() => { const div = document.createElement('div'); div.innerHTML = hardenedHTML; return div.textContent || ''; })();
        try {
            const blob = new Blob([hardenedHTML], { type: 'text/html' });
            const clipboardItem = new ClipboardItem({ 'text/html': blob, 'text/plain': new Blob([plainText], { type: 'text/plain' }) });
            await navigator.clipboard.write([clipboardItem]);
            showToast('✅ 富文本已复制', 'success');
        } catch(err) { showToast('⚠️ 复制失败', ''); }
    }

    async function copyMarkdownSource(text) { try { await navigator.clipboard.writeText(text); showToast('✅ 源码已复制', 'success'); } catch { showToast('⚠️ 复制失败', ''); } }

    function togglePin(docId) {
        const doc = documents.find(d => d.id === docId);
        if (!doc) return;
        doc.pinned = !doc.pinned;
        saveDocuments(documents);
        pushHistory();
        renderDocList();
        showToast(doc.pinned ? '📌 已置顶' : '📌 已取消置顶');
        playPinSound();
    }
    function setRating(docId, rating) {
        const doc = documents.find(d => d.id === docId);
        if (!doc) return;
        doc.rating = rating;
        saveDocuments(documents);
        pushHistory();
        renderDocList();
        playStarSound();
    }

    function renderStars(doc, container) {
        const starDiv = document.createElement('div');
        starDiv.className = 'star-rating';
        for (let i=1; i<=5; i++) {
            const star = document.createElement('span');
            star.className = 'star' + (i <= doc.rating ? ' filled' : '');
            star.textContent = '★';
            star.addEventListener('click', (e) => { e.stopPropagation(); setRating(doc.id, i); });
            starDiv.appendChild(star);
        }
        container.appendChild(starDiv);
    }

    function handleCardDragStart(e) {
        draggedDocId = this.dataset.docId;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        const clone = this.cloneNode(true);
        clone.style.position = 'absolute';
        clone.style.top = '-9999px';
        clone.style.left = '-9999px';
        clone.style.width = this.offsetWidth + 'px';
        clone.style.height = this.offsetHeight + 'px';
        clone.style.transform = 'scale(0.85) rotate(2deg)';
        clone.style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)';
        clone.style.opacity = '0.9';
        document.body.appendChild(clone);
        e.dataTransfer.setDragImage(clone, 0, 0);
        setTimeout(() => { if (clone.parentNode) document.body.removeChild(clone); }, 0);
    }
    function handleCardDragOver(e) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; this.classList.add('drag-over'); }
    function handleCardDragLeave(e) { this.classList.remove('drag-over'); }
    function handleCardDrop(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        const targetId = this.dataset.docId;
        if (draggedDocId && targetId !== draggedDocId) {
            const fromIdx = documents.findIndex(d => d.id === draggedDocId);
            const toIdx = documents.findIndex(d => d.id === targetId);
            if (fromIdx !== -1 && toIdx !== -1) {
                const moved = documents.splice(fromIdx, 1)[0];
                documents.splice(toIdx, 0, moved);
                saveDocuments(documents);
                pushHistory();
                renderDocList();
                showToast('✅ 卡片已移动', 'success');
            }
        }
        draggedDocId = null;
    }
    function handleCardDragEnd(e) { this.classList.remove('dragging'); cardsGrid.querySelectorAll('.doc-card').forEach(c => c.classList.remove('drag-over','dragging')); }

    function setupDragAndDrop() {
        const items = categoryList.querySelectorAll('.category-item[draggable]');
        items.forEach(item => {
            item.addEventListener('dragstart', handleCatDragStart);
            item.addEventListener('dragover', handleCatDragOver);
            item.addEventListener('drop', handleCatDrop);
            item.addEventListener('dragleave', handleCatDragLeave);
            item.addEventListener('dragend', handleCatDragEnd);
        });
    }
    let dragSrcIndex = null;
    function handleCatDragStart(e) { dragSrcIndex = [...categoryList.querySelectorAll('.category-item[draggable]')].indexOf(this); this.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; }
    function handleCatDragOver(e) { e.preventDefault(); this.classList.add('drag-over'); return false; }
    function handleCatDragLeave(e) { this.classList.remove('drag-over'); }
    function handleCatDrop(e) {
        e.stopPropagation();
        this.classList.remove('drag-over');
        if (draggedDocId) {
            const catId = this.dataset.categoryId;
            if (catId) {
                const doc = documents.find(d => d.id === draggedDocId);
                if (doc) { doc.categoryId = catId; saveDocuments(documents); pushHistory(); renderDocList(); renderCategories(); updateToolbar(); showToast('✅ 已归类', 'success'); }
            }
            draggedDocId = null;
            return false;
        }
        const targetIndex = [...categoryList.querySelectorAll('.category-item[draggable]')].indexOf(this);
        if (dragSrcIndex !== null && dragSrcIndex !== targetIndex) {
            const moved = categories.splice(dragSrcIndex, 1)[0];
            categories.splice(targetIndex, 0, moved);
            saveCategories(categories);
            renderCategories();
            updateToolbar();
            showToast('✅ 分类顺序已更新', 'success');
            playCategorySound();
        }
        dragSrcIndex = null;
        return false;
    }
    function handleCatDragEnd(e) { this.classList.remove('dragging'); categoryList.querySelectorAll('.category-item').forEach(i => i.classList.remove('drag-over')); }

    function bindCategoryDropTargets() {
        categoryList.querySelectorAll('.category-item').forEach(item => {
            const catId = item.dataset.categoryId;
            if (!catId) return;
            item.addEventListener('dragover', (e) => {
                if (draggedDocId) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; item.classList.add('card-drag-over'); }
            });
            item.addEventListener('dragleave', () => item.classList.remove('card-drag-over'));
            item.addEventListener('drop', (e) => {
                item.classList.remove('card-drag-over');
                if (draggedDocId) {
                    e.stopPropagation();
                    const doc = documents.find(d => d.id === draggedDocId);
                    if (doc) { doc.categoryId = catId; saveDocuments(documents); pushHistory(); renderDocList(); renderCategories(); updateToolbar(); showToast('✅ 已归类', 'success'); }
                    draggedDocId = null;
                }
            });
        });
    }

    function bindCategoryEvents() {
        categoryList.querySelectorAll('.category-item').forEach(item => {
            const catId = item.dataset.categoryId;
            item.onclick = (e) => {
                if (e.target.closest('.cat-action-btn')) return;
                playCategorySound();
                selectedCategoryId = catId || null;
                renderCategories();
                renderDocList();
                updateToolbar();
                closeDetailPanel();
                if (window.innerWidth <= 768) sidebar.classList.remove('mobile-open');
            };
            item.ondblclick = (e) => {
                if (catId) { playClickSound(); openCategoryModal(catId); }
            };
        });
        categoryList.querySelectorAll('.clear-btn').forEach(b => {
            b.onclick = (e) => {
                e.stopPropagation();
                playClickSound();
                clearCategoryById(b.dataset.clearCat);
            };
        });
        categoryList.querySelectorAll('.delete-btn').forEach(b => {
            b.onclick = (e) => {
                e.stopPropagation();
                playDeleteSound();
                deleteCategory(b.dataset.deleteCat);
            };
        });
    }

    let activeParticles = [];
    function clearParticles() { activeParticles.forEach(p => { if (p.parentNode) p.parentNode.removeChild(p); }); activeParticles = []; }
    function createDustParticles(button) {
        clearParticles();
        const rect = button.getBoundingClientRect();
        const cx = rect.left + rect.width/2;
        const cy = rect.top + rect.height/2;
        const count = 14 + Math.floor(Math.random()*10);
        const isDark = document.documentElement.classList.contains('dark-theme');
        const colors = isDark ? ['var(--dust-color-1)','var(--dust-color-2)','var(--dust-color-3)','var(--dust-color-4)','var(--dust-color-5)','var(--dust-color-6)','var(--dust-color-7)','var(--dust-color-8)','var(--dust-color-9)','var(--dust-color-10)'] : ['#b45309','#d97706','#92400e','#78716c','#a8a29e','#fcd34d','#f59e0b','#6b7280','#9ca3af','#d4a373'];
        for (let i=0; i<count; i++) {
            const particle = document.createElement('div');
            const size = 4 + Math.random()*10;
            const angle = Math.random()*Math.PI*2;
            const distance = 50 + Math.random()*130;
            const duration = 0.9 + Math.random()*1.0;
            const delay = Math.random()*0.25;
            const color = colors[Math.floor(Math.random()*colors.length)];
            const isOval = Math.random()>0.6;
            const rx = isOval ? size*(0.6+Math.random()*0.8) : size;
            const ry = isOval ? size*(0.6+Math.random()*0.8) : size;
            particle.className = 'dust-particle';
            const dx = Math.cos(angle)*distance;
            const dy = Math.sin(angle)*distance - 20 - Math.random()*30;
            particle.style.cssText = `position:fixed; left:${cx-size/2}px; top:${cy-size/2}px; width:${rx}px; height:${ry}px; background:${color}; border-radius:${isOval?'60% 40% 50% 50%':'50%'}; pointer-events:none; z-index:999; opacity:0.95; will-change:transform,opacity; transition:transform ${duration}s cubic-bezier(0.22,0.68,0.35,1), opacity ${duration}s ease-out; transition-delay:${delay}s; box-shadow:0 0 6px rgba(0,0,0,0.05);`;
            document.body.appendChild(particle);
            activeParticles.push(particle);
            requestAnimationFrame(() => {
                const rotate = (Math.random()-0.5)*720;
                particle.style.transform = `translate(${dx}px, ${dy}px) rotate(${rotate}deg) scale(${0.1+Math.random()*0.3})`;
                particle.style.opacity = '0';
            });
        }
        setTimeout(() => { clearParticles(); }, 2200);
    }
    function bindClearButtonDust() {
        document.querySelectorAll('.cat-action-btn.clear-btn').forEach(btn => {
            btn.removeEventListener('mouseenter', dustHandler);
            btn.addEventListener('mouseenter', dustHandler);
        });
    }
    function dustHandler(e) { createDustParticles(this); }

    function clearCategoryById(catId) {
        const cat = categories.find(c => c.id === catId);
        if (!cat) return;
        const count = documents.filter(d => d.categoryId === catId).length;
        if (count === 0) { showToast('该分类下暂无文档'); return; }
        showConfirm(`确定要清空分类「${cat.name}」下的全部 ${count} 篇文档吗？`, () => {
            documents = documents.filter(d => d.categoryId !== catId);
            saveDocuments(documents);
            pushHistory();
            renderCategories();
            renderDocList();
            updateToolbar();
            showToast('🧹 分类已清空');
        });
    }

    function clearAllDocuments() {
        if (documents.length === 0) { showToast('没有文档可清空'); return; }
        showConfirm(`确定要清空全部 ${documents.length} 篇文档吗？`, () => {
            documents = [];
            saveDocuments(documents);
            pushHistory();
            renderCategories();
            renderDocList();
            updateToolbar();
            showToast('🧹 所有文档已清空');
        });
    }

    function clearAllFoldersAndDocuments() {
        showConfirm(`确定要删除所有分类及全部 ${documents.length} 篇文档吗？`, () => {
            categories = [];
            documents = [];
            selectedCategoryId = null;
            saveCategories(categories);
            saveDocuments(documents);
            pushHistory();
            renderCategories();
            renderDocList();
            updateToolbar();
            showToast('🗑 所有文件夹及文档已清空');
        });
    }

    function renderCategories() {
        const allCount = documents.length;
        let children = categoryList.children;
        const expectedCount = 1 + categories.length;
        if (children.length !== expectedCount) {
            let html = `<div class="category-item${selectedCategoryId===null?' active':''}" data-category-id=""><span class="category-emoji">📋</span><span class="category-name">全部文档</span><span class="category-count">${allCount}</span></div>`;
            categories.forEach(cat => {
                const count = documents.filter(d => d.categoryId === cat.id).length;
                html += `<div class="category-item${selectedCategoryId===cat.id?' active':''}" data-category-id="${cat.id}" draggable="true"><span class="category-emoji">${cat.emoji||'📁'}</span><span class="category-name">${escapeHtml(cat.name)}</span><span class="category-count">${count}</span><span class="category-actions"><button class="cat-action-btn clear-btn" data-clear-cat="${cat.id}" title="清空分类文档">🧹</button><button class="cat-action-btn delete-btn" data-delete-cat="${cat.id}" title="删除分类">✕</button></span></div>`;
            });
            categoryList.innerHTML = html;
        } else {
            const first = children[0];
            first.className = 'category-item' + (selectedCategoryId===null ? ' active' : '');
            first.querySelector('.category-count').textContent = allCount;
            categories.forEach((cat, index) => {
                const el = children[index + 1];
                if (!el) return;
                const count = documents.filter(d => d.categoryId === cat.id).length;
                el.className = 'category-item' + (selectedCategoryId===cat.id ? ' active' : '');
                el.dataset.categoryId = cat.id;
                el.querySelector('.category-emoji').textContent = cat.emoji || '📁';
                el.querySelector('.category-name').textContent = cat.name;
                el.querySelector('.category-count').textContent = count;
                const clearBtn = el.querySelector('.clear-btn');
                if (clearBtn) clearBtn.dataset.clearCat = cat.id;
                const deleteBtn = el.querySelector('.delete-btn');
                if (deleteBtn) deleteBtn.dataset.deleteCat = cat.id;
            });
        }
        setupDragAndDrop();
        bindCategoryDropTargets();
        bindCategoryEvents();
        bindClearButtonDust();
        updateDetailCategorySelect();
        updateQuickPasteCategorySelect();
    }

    function updateDetailCategorySelect() {
        const val = detailCategorySelect.value;
        detailCategorySelect.innerHTML = '<option value="">📁 选择分类</option>' + categories.map(c => `<option value="${c.id}"${c.id===val?' selected':''}>${c.emoji||'📁'} ${escapeHtml(c.name)}</option>`).join('');
    }
    function updateQuickPasteCategorySelect() {
        quickPasteCategorySelect.innerHTML = '<option value="">📁 选择分类</option>' + categories.map(c => `<option value="${c.id}">${c.emoji||'📁'} ${escapeHtml(c.name)}</option>`).join('');
    }

    function updateToolbar() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        if (searchTerm) {
            currentCategoryName.textContent = '搜索结果';
            docCount.textContent = `${getFilteredDocs().length} 篇匹配`;
        } else {
            currentCategoryName.textContent = selectedCategoryId ? (categories.find(c => c.id === selectedCategoryId)?.name || '全部文档') : '全部文档';
            docCount.textContent = `${getFilteredDocs().length} 篇文档`;
        }
    }

    function getFilteredDocs() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        let base = selectedCategoryId ? documents.filter(d => d.categoryId === selectedCategoryId) : documents;
        if (searchTerm) {
            return base.filter(d => d.title.toLowerCase().includes(searchTerm) || d.content.toLowerCase().includes(searchTerm));
        }
        return base;
    }

    function renderDocList() {
        let filtered = [...getFilteredDocs()];
        filtered.sort((a,b) => {
            if (a.pinned && !b.pinned) return -1;
            if (!a.pinned && b.pinned) return 1;
            return 0;
        });
        cardsGrid.innerHTML = '';
        if (!filtered.length) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'empty-state';
            emptyDiv.style.gridColumn = '1/-1';
            emptyDiv.innerHTML = searchInput.value.trim() ? '🔍 未找到匹配文档' : '📭 暂无文档<br><small>点击右下角 ＋ 快速粘贴</small>';
            cardsGrid.appendChild(emptyDiv);
        } else {
            filtered.forEach(doc => {
                const card = document.createElement('div');
                card.className = 'doc-card' + (doc.pinned ? ' pinned' : '');
                card.dataset.docId = doc.id;
                card.draggable = true;
                card.innerHTML = `<div class="card-actions"><button class="card-action-btn pin-btn${doc.pinned?' active':''}" data-pin-doc="${doc.id}" title="置顶">📌</button><button class="card-action-btn copy-btn" data-copy-doc="${doc.id}" title="复制源码">📋</button><button class="delete-card-btn" data-delete-doc="${doc.id}" title="删除">✕</button></div><div class="card-title">${escapeHtml(doc.title || extractTitle(doc.content))}</div><div class="card-preview">${escapeHtml(getPreview(doc.content))}</div><div class="card-meta"><span>🕒 ${formatDate(doc.updatedAt)}</span><span>📁 ${getCatName(doc.categoryId)}</span></div>`;
                renderStars(doc, card.querySelector('.card-meta'));
                cardsGrid.appendChild(card);
            });
        }
        cardsGrid.querySelectorAll('.doc-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.card-action-btn') || e.target.closest('.delete-card-btn') || e.target.closest('.star')) return;
                const docId = card.dataset.docId;
                const doc = documents.find(d => d.id === docId);
                if (doc) { copyRichText(doc.content); playClickSound(); }
                openDetailPanel(docId);
            });
            card.addEventListener('dragstart', handleCardDragStart);
            card.addEventListener('dragover', handleCardDragOver);
            card.addEventListener('dragleave', handleCardDragLeave);
            card.addEventListener('drop', handleCardDrop);
            card.addEventListener('dragend', handleCardDragEnd);
        });
        cardsGrid.querySelectorAll('.pin-btn').forEach(b => { b.addEventListener('click', (e) => { e.stopPropagation(); togglePin(b.dataset.pinDoc); }); });
        cardsGrid.querySelectorAll('.copy-btn').forEach(b => { b.addEventListener('click', (e) => { e.stopPropagation(); const doc = documents.find(d => d.id === b.dataset.copyDoc); if (doc) copyMarkdownSource(doc.content); }); });
        cardsGrid.querySelectorAll('.delete-card-btn').forEach(b => { b.addEventListener('click', (e) => { e.stopPropagation(); deleteDocument(b.dataset.deleteDoc); }); });
    }

    function deleteDocument(id) {
        const doc = documents.find(d => d.id === id);
        if (!doc) { showToast('文档不存在'); return; }
        playDeleteSound();
        showConfirm(`确定要删除文档「${doc.title || '未命名'}」吗？`, () => {
            const idx = documents.findIndex(d => d.id === id);
            if (idx !== -1) {
                documents.splice(idx, 1);
                saveDocuments(documents);
                pushHistory();
                if (currentDocId === id) {
                    closeDetailPanel();
                    currentDocId = null;
                }
                renderCategories();
                renderDocList();
                updateToolbar();
                showToast('🗑 文档已删除');
            }
        });
    }

    function openDetailPanel(docId) {
        playClickSound();
        currentDocId = docId;
        const doc = documents.find(d => d.id === docId);
        if (doc) {
            detailTitleInput.value = doc.title || extractTitle(doc.content);
            detailCategorySelect.value = doc.categoryId || '';
            editTextarea.value = doc.content;
            renderedContent.innerHTML = renderContent(doc.content);
            deleteDocBtn.style.display = 'flex';
        } else {
            detailTitleInput.value = '';
            detailCategorySelect.value = selectedCategoryId || '';
            editTextarea.value = '';
            renderedContent.innerHTML = '<p style="color:var(--text-muted);">按 Ctrl+V 粘贴内容，或手动输入</p>';
            deleteDocBtn.style.display = 'none';
        }
        setDetailMode('preview');
        updateDetailCategorySelect();
        detailPanel.classList.add('open');
        detailOverlay.classList.add('visible');
        document.body.style.overflow = 'hidden';
    }

    function closeDetailPanel() {
        detailPanel.classList.remove('open');
        detailOverlay.classList.remove('visible');
        document.body.style.overflow = '';
        currentDocId = null;
    }

    function setDetailMode(mode) {
        detailMode = mode;
        const btns = previewToggle.querySelectorAll('button');
        btns.forEach(b => b.classList.remove('active'));
        if (mode === 'preview') {
            btns[0].classList.add('active');
            renderedContent.style.display = 'block';
            editTextarea.style.display = 'none';
            renderedContent.innerHTML = renderContent(editTextarea.value);
        } else {
            btns[1].classList.add('active');
            renderedContent.style.display = 'none';
            editTextarea.style.display = 'block';
            editTextarea.focus();
        }
        playClickSound();
    }

    function saveCurrentDoc() {
        if (!currentDocId) return;
        const title = detailTitleInput.value.trim() || extractTitle(editTextarea.value) || '未命名文档';
        const content = editTextarea.value;
        if (!content.trim()) return;
        const catId = detailCategorySelect.value || null;
        const idx = documents.findIndex(d => d.id === currentDocId);
        if (idx >= 0) documents[idx] = { ...documents[idx], title, content, categoryId: catId, updatedAt: Date.now() };
        saveDocuments(documents);
        pushHistory();
        detailTitleInput.value = title;
        renderedContent.innerHTML = renderContent(content);
        setDetailMode('preview');
        updateDetailCategorySelect();
        detailCategorySelect.value = catId || '';
        deleteDocBtn.style.display = 'flex';
        renderCategories();
        renderDocList();
        updateToolbar();
        playSaveSound();
    }

    function deleteCategory(id) {
        const cat = categories.find(c => c.id === id);
        if (!cat) return;
        const count = documents.filter(d => d.categoryId === id).length;
        showConfirm(`确定删除分类「${cat.name}」？${count ? `其下 ${count} 篇文档将移入未分类。` : ''}`, () => {
            documents.forEach(d => { if (d.categoryId === id) d.categoryId = null; });
            categories = categories.filter(c => c.id !== id);
            if (selectedCategoryId === id) selectedCategoryId = null;
            saveCategories(categories);
            saveDocuments(documents);
            pushHistory();
            renderCategories();
            renderDocList();
            updateToolbar();
            showToast('📁 分类已删除');
        });
    }

    function openCategoryModal(catId = null) {
        playClickSound();
        editingCategoryId = catId;
        if (catId) {
            const cat = categories.find(c => c.id === catId);
            modalTitle.textContent = '编辑分类';
            modalCategoryName.value = cat.name;
            setSelectedEmoji(cat.emoji || '📁');
        } else {
            modalTitle.textContent = '新建分类';
            modalCategoryName.value = '';
            setSelectedEmoji(EMOJI_LIST[Math.floor(Math.random()*EMOJI_LIST.length)]);
        }
        categoryModal.classList.add('active');
        modalCategoryName.focus();
    }

    function closeCategoryModal() {
        categoryModal.classList.remove('active');
        editingCategoryId = null;
        playClickSound();
    }

    function setSelectedEmoji(emoji) {
        selectedEmoji = emoji;
        emojiGrid.querySelectorAll('.emoji-option').forEach(el => el.classList.toggle('selected', el.dataset.emoji === emoji));
    }

    function buildEmojiGrid() {
        emojiGrid.innerHTML = EMOJI_LIST.map(e => `<span class="emoji-option" data-emoji="${e}">${e}</span>`).join('');
        emojiGrid.addEventListener('click', e => { const opt = e.target.closest('.emoji-option'); if (opt) { setSelectedEmoji(opt.dataset.emoji); playClickSound(); } });
    }

    function saveCategoryFromModal() {
        const name = modalCategoryName.value.trim();
        if (!name) { showToast('请输入分类名称'); return; }
        if (editingCategoryId) {
            const cat = categories.find(c => c.id === editingCategoryId);
            if (cat) { cat.name = name; cat.emoji = selectedEmoji; }
        } else {
            categories.push({ id: 'cat_' + Date.now(), name, emoji: selectedEmoji, createdAt: Date.now() });
        }
        saveCategories(categories);
        renderCategories();
        updateToolbar();
        closeCategoryModal();
        showToast(editingCategoryId ? '✅ 分类已更新' : '✅ 分类已创建', 'success');
        playSaveSound();
    }

    function exportCurrentDoc() {
        const content = editTextarea.value;
        if (!content.trim()) { showToast('⚠️ 文档为空'); return; }
        const title = detailTitleInput.value.trim() || extractTitle(content) || '文档';
        const blob = new Blob([content], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = title.replace(/[\\/:*?"<>|]/g,'_') + '.md';
        a.click();
        URL.revokeObjectURL(url);
        showToast('⬇️ 导出 MD 成功', 'success');
        playExportSound();
    }

    function exportAllData() {
        const data = { categories, documents };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `seachange-backup-${new Date().toISOString().slice(0,10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('📤 全部数据已导出', 'success');
        playExportSound();
    }

    function importFiles(files) {
        if (!files.length) return;
        playImportSound();
        Array.from(files).forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target.result;
                if (file.name.endsWith('.json')) {
                    try {
                        const data = JSON.parse(text);
                        if (data.documents) data.documents.forEach(doc => { if (!documents.some(d => d.id === doc.id)) documents.push(doc); });
                        if (data.categories) data.categories.forEach(cat => { if (!categories.some(c => c.id === cat.id)) categories.push(cat); });
                        saveDocuments(documents);
                        pushHistory();
                        saveCategories(categories);
                        renderCategories();
                        renderDocList();
                        updateToolbar();
                        showToast('✅ 备份已导入', 'success');
                    } catch { showToast('⚠️ JSON 格式错误', ''); }
                } else {
                    const title = file.name.replace(/\.(md|txt)$/i, '') || '导入文档';
                    documents.unshift({ id: 'doc_' + Date.now() + '_' + Math.random().toString(36).substr(2,6), title, content: text, categoryId: selectedCategoryId || null, createdAt: Date.now(), updatedAt: Date.now(), pinned: false, rating: 0 });
                    saveDocuments(documents);
                    pushHistory();
                    renderCategories();
                    renderDocList();
                    updateToolbar();
                    showToast('📥 文档已导入', 'success');
                }
            };
            reader.readAsText(file);
        });
    }

    function handleSearch() { renderDocList(); updateToolbar(); }

    function openQuickPaste() {
        playClickSound();
        quickPasteTitleInput.value = '';
        quickPasteCategorySelect.value = selectedCategoryId || '';
        quickPasteTextarea.value = '';
        quickPastePanel.classList.add('open');
        quickPasteOverlay.classList.add('visible');
        document.body.style.overflow = 'hidden';
        quickPasteTextarea.focus();
        updateQuickPasteCategorySelect();
    }

    function closeQuickPaste() {
        quickPastePanel.classList.remove('open');
        quickPasteOverlay.classList.remove('visible');
        document.body.style.overflow = '';
    }

    function saveQuickPaste() {
        const content = quickPasteTextarea.value.trim();
        if (!content) { showToast('⚠️ 内容为空'); return; }
        const title = quickPasteTitleInput.value.trim() || extractTitle(content) || '粘贴文档';
        const catId = quickPasteCategorySelect.value || null;
        documents.unshift({ id: 'doc_' + Date.now() + '_' + Math.random().toString(36).substr(2,6), title, content, categoryId: catId, createdAt: Date.now(), updatedAt: Date.now(), pinned: false, rating: 0 });
        saveDocuments(documents);
        pushHistory();
        renderCategories();
        renderDocList();
        updateToolbar();
        closeQuickPaste();
        showToast('📋 快速粘贴已保存', 'success');
        playSaveSound();
    }

    function startEditTitle() {
        sidebarTitleDisplay.style.display = 'none';
        sidebarTitleInput.style.display = 'block';
        sidebarTitleInput.value = sidebarTitleDisplay.textContent;
        sidebarTitleInput.focus();
        sidebarTitleInput.select();
    }
    function finishEditTitle() {
        const newTitle = sidebarTitleInput.value.trim();
        if (newTitle && newTitle !== sidebarTitleDisplay.textContent) {
            sidebarTitleDisplay.textContent = newTitle;
            savePanelTitle(newTitle);
            showToast('标题已更新', 'success');
        }
        sidebarTitleDisplay.style.display = 'block';
        sidebarTitleInput.style.display = 'none';
    }
    sidebarTitleDisplay.addEventListener('dblclick', startEditTitle);
    sidebarTitleInput.addEventListener('blur', finishEditTitle);
    sidebarTitleInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); finishEditTitle(); } if (e.key === 'Escape') { sidebarTitleInput.value = sidebarTitleDisplay.textContent; finishEditTitle(); } });
    sidebarTitleDisplay.textContent = loadPanelTitle();

    mobileMenuBtn.addEventListener('click', () => { sidebar.classList.toggle('mobile-open'); playClickSound(); });
    document.getElementById('mainArea').addEventListener('click', (e) => { if (window.innerWidth <= 768 && sidebar.classList.contains('mobile-open') && !e.target.closest('.mobile-menu-btn')) { sidebar.classList.remove('mobile-open'); } });
    detailOverlay.addEventListener('click', () => { if (detailPanel.classList.contains('open') && currentDocId) { saveCurrentDoc(); } closeDetailPanel(); if (window.innerWidth <= 768) sidebar.classList.remove('mobile-open'); });

    searchInput.addEventListener('input', handleSearch);
    searchClear.addEventListener('click', () => { searchInput.value = ''; handleSearch(); searchInput.focus(); });

    document.addEventListener('paste', e => {
        if (quickPastePanel.classList.contains('open') && document.activeElement === quickPasteTextarea) return;
        if (detailPanel.classList.contains('open') && document.activeElement === editTextarea) return;
        const tag = document.activeElement?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable) return;
        e.preventDefault();
        const text = (e.clipboardData || window.clipboardData)?.getData('text/plain') || '';
        if (!text.trim()) return;
        playNewDocSound();
        documents.unshift({ id: 'doc_' + Date.now() + '_' + Math.random().toString(36).substr(2,6), title: extractTitle(text) !== '未命名文档' ? extractTitle(text) : '粘贴文档', content: text, categoryId: selectedCategoryId || null, createdAt: Date.now(), updatedAt: Date.now(), pinned: false, rating: 0 });
        saveDocuments(documents);
        pushHistory();
        renderCategories();
        renderDocList();
        updateToolbar();
        showToast('📋 已粘贴为新文档', 'success');
    });

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            const tag = document.activeElement?.tagName?.toLowerCase();
            if (tag !== 'input' && tag !== 'textarea') {
                e.preventDefault();
                undo();
            }
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'Z'))) {
            const tag = document.activeElement?.tagName?.toLowerCase();
            if (tag !== 'input' && tag !== 'textarea') {
                e.preventDefault();
                redo();
            }
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            if (detailPanel.classList.contains('open')) {
                e.preventDefault();
                saveCurrentDoc();
            }
        }
        if (e.key === 'Escape') {
            if (detailPanel.classList.contains('open')) { closeDetailPanel(); playClickSound(); }
            else if (quickPastePanel.classList.contains('open')) { closeQuickPaste(); playClickSound(); }
            else if (categoryModal.classList.contains('active')) { closeCategoryModal(); }
            else if (confirmDialog.classList.contains('active')) { confirmDialog.classList.remove('active'); playClickSound(); }
        }
    });

    $('#addCategoryBtn').addEventListener('click', () => openCategoryModal());
    $('#modalCancel').addEventListener('click', closeCategoryModal);
    $('#modalConfirm').addEventListener('click', saveCategoryFromModal);
    categoryModal.addEventListener('click', e => { if (e.target === categoryModal) closeCategoryModal(); });
    $('#newDocBtn').addEventListener('click', () => { playNewDocSound(); openDetailPanel(null); });
    $('#closeDetailBtn').addEventListener('click', () => { closeDetailPanel(); playClickSound(); });
    detailOverlay.addEventListener('click', () => { closeDetailPanel(); playClickSound(); });
    previewToggle.addEventListener('click', e => { const btn = e.target.closest('button'); if (btn) setDetailMode(btn.dataset.mode); });
    $('#copyMarkdownBtn').addEventListener('click', () => { if (!editTextarea.value.trim()) showToast('⚠️ 内容为空'); else { copyMarkdownSource(editTextarea.value); playClickSound(); } });
    $('#copyRichBtn').addEventListener('click', () => { if (!editTextarea.value.trim()) showToast('⚠️ 内容为空'); else { copyRichText(editTextarea.value); playClickSound(); } });
    $('#exportDocBtn').addEventListener('click', exportCurrentDoc);
    $('#saveDocBtn').addEventListener('click', saveCurrentDoc);
    $('#deleteDocBtn').addEventListener('click', () => { if (currentDocId) deleteDocument(currentDocId); });
    $('#exportAllBtn').addEventListener('click', exportAllData);
    $('#importBtn').addEventListener('click', () => { importFileInput.click(); playImportSound(); });
    importFileInput.addEventListener('change', () => { importFiles(importFileInput.files); importFileInput.value = ''; });
    editTextarea.addEventListener('input', () => { if (detailMode === 'preview') renderedContent.innerHTML = renderContent(editTextarea.value); if (!detailTitleInput.value.trim()) detailTitleInput.placeholder = '自动提取：' + extractTitle(editTextarea.value); });
    renderedContent.addEventListener('dblclick', () => { if (detailMode === 'preview') { setDetailMode('edit'); playClickSound(); } });
    editTextarea.addEventListener('blur', () => { if (detailPanel.classList.contains('open') && currentDocId) { saveCurrentDoc(); } });
    detailTitleInput.addEventListener('dblclick', () => { detailTitleInput.select(); });

    fabBtn.addEventListener('click', openQuickPaste);
    closeQuickPasteBtn.addEventListener('click', () => { closeQuickPaste(); playClickSound(); });
    quickPasteCancelBtn.addEventListener('click', () => { closeQuickPaste(); playClickSound(); });
    quickPasteSaveBtn.addEventListener('click', saveQuickPaste);
    quickPasteOverlay.addEventListener('click', () => { closeQuickPaste(); playClickSound(); });
    quickPasteTextarea.addEventListener('input', () => { if (!quickPasteTitleInput.value.trim()) { quickPasteTitleInput.placeholder = '自动提取：' + extractTitle(quickPasteTextarea.value); } });

    clearAllDocsBtn.addEventListener('click', clearAllDocuments);
    clearAllFoldersBtn.addEventListener('click', clearAllFoldersAndDocuments);

    docListContainer.addEventListener('scroll', () => {
        if (docListContainer.scrollTop > 300) { backToTopBtn.classList.add('visible'); fabBtn.classList.add('shifted'); } else { backToTopBtn.classList.remove('visible'); fabBtn.classList.remove('shifted'); }
    });
    backToTopBtn.addEventListener('click', () => { docListContainer.scrollTo({ top: 0, behavior: 'smooth' }); });

    fullscreenBtn.addEventListener('click', () => { detailPanel.classList.toggle('fullscreen'); playClickSound(); });

    document.addEventListener('click', initAudio, { once: true });
    document.addEventListener('keydown', initAudio, { once: true });

    buildEmojiGrid();
    const savedTheme = loadTheme();
    applyTheme(savedTheme);
    renderCategories();
    renderDocList();
    updateToolbar();
    initResizer();

    const resizeObserver = new ResizeObserver(() => {
        if (window._resizeTimer) clearTimeout(window._resizeTimer);
        window._resizeTimer = setTimeout(() => { renderDocList(); }, 200);
    });
    if (window.innerWidth > 768) {
        const sidebarEl = document.getElementById('sidebar');
        if (sidebarEl) resizeObserver.observe(sidebarEl);
    }
    window.addEventListener('resize', () => {
        if (window.innerWidth <= 768) {
            resizeObserver.disconnect();
        } else {
            const sidebarEl = document.getElementById('sidebar');
            if (sidebarEl) {
                try { resizeObserver.observe(sidebarEl); } catch(e) {}
            }
        }
    });
})();