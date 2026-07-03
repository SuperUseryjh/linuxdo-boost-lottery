import {
    TOGGLE_BTN_ID,
    PANEL_ID,
    RESULT_ID,
    POST_LIST_ID,
} from './constants';
import { PostInfo, Booster, LotteryOptions } from './types';
import { makeDraggable, loadPosition, savePosition } from './utils';

const CSS = `
    .boost-lottery-scope {
        --bl-primary: #f15d22;
        --bl-primary-dark: #d64d18;
        --bl-primary-light: #fff3ed;
        --bl-bg: #ffffff;
        --bl-surface: #f8f9fa;
        --bl-border: #e9ecef;
        --bl-text: #212529;
        --bl-text-secondary: #6c757d;
        --bl-error: #dc3545;
        --bl-error-bg: #f8d7da;
        --bl-info: #0d6efd;
        --bl-info-bg: #e7f1ff;
        --bl-success: #198754;
        --bl-radius: 12px;
        --bl-radius-sm: 8px;
        --bl-shadow: 0 10px 30px rgba(0,0,0,0.15);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        font-size: 14px;
        color: var(--bl-text);
        line-height: 1.5;
    }
    .boost-lottery-scope * {
        box-sizing: border-box;
    }
    .boost-lottery-toggle {
        position: fixed;
        top: 10px;
        right: 10px;
        background: linear-gradient(135deg, var(--bl-primary) 0%, var(--bl-primary-dark) 100%);
        color: #fff;
        border: none;
        padding: 10px 16px;
        border-radius: 999px;
        z-index: 10001;
        cursor: grab;
        font-size: 14px;
        font-weight: 700;
        box-shadow: 0 4px 12px rgba(241, 93, 34, 0.35);
        transition: transform 0.15s ease, box-shadow 0.15s ease;
        user-select: none;
    }
    .boost-lottery-toggle:hover {
        transform: translateY(-1px);
        box-shadow: 0 6px 16px rgba(241, 93, 34, 0.45);
    }
    .boost-lottery-toggle:active {
        cursor: grabbing;
    }
    .boost-lottery-panel {
        position: fixed;
        top: 60px;
        right: 10px;
        width: 360px;
        max-height: 85vh;
        overflow: hidden;
        background: var(--bl-bg);
        border-radius: var(--bl-radius);
        box-shadow: var(--bl-shadow);
        z-index: 10000;
        display: none;
        flex-direction: column;
    }
    .boost-lottery-header {
        background: linear-gradient(135deg, var(--bl-primary) 0%, var(--bl-primary-dark) 100%);
        color: #fff;
        padding: 14px 16px;
        border-top-left-radius: var(--bl-radius);
        border-top-right-radius: var(--bl-radius);
        cursor: move;
        display: flex;
        justify-content: space-between;
        align-items: center;
        user-select: none;
    }
    .boost-lottery-header h4 {
        margin: 0;
        font-size: 16px;
        font-weight: 700;
    }
    .boost-lottery-close {
        background: rgba(255,255,255,0.2);
        border: none;
        color: #fff;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        font-size: 20px;
        cursor: pointer;
        line-height: 1;
        padding: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s ease;
    }
    .boost-lottery-close:hover {
        background: rgba(255,255,255,0.35);
    }
    .boost-lottery-body {
        padding: 16px;
        overflow-y: auto;
    }
    .boost-lottery-desc {
        margin-bottom: 14px;
        color: var(--bl-text-secondary);
        font-size: 13px;
    }
    .boost-lottery-actions {
        margin-bottom: 14px;
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
    }
    .boost-lottery-btn-sm {
        padding: 6px 12px;
        border: 1px solid var(--bl-border);
        background: var(--bl-surface);
        border-radius: var(--bl-radius-sm);
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        color: var(--bl-text);
        transition: all 0.15s ease;
    }
    .boost-lottery-btn-sm:hover {
        background: var(--bl-primary-light);
        border-color: var(--bl-primary);
        color: var(--bl-primary);
    }
    .boost-lottery-options {
        margin-bottom: 14px;
        padding: 12px;
        background: var(--bl-surface);
        border-radius: var(--bl-radius-sm);
        border: 1px solid var(--bl-border);
    }
    .boost-lottery-option {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        cursor: pointer;
        font-size: 13px;
        color: var(--bl-text);
    }
    .boost-lottery-option:last-child {
        margin-bottom: 0;
    }
    .boost-lottery-option input[type="checkbox"] {
        width: 16px;
        height: 16px;
        accent-color: var(--bl-primary);
        cursor: pointer;
    }
    .boost-lottery-winner-count {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 10px;
        font-size: 13px;
    }
    .boost-lottery-winner-count input {
        width: 60px;
        padding: 6px 8px;
        border: 1px solid var(--bl-border);
        border-radius: var(--bl-radius-sm);
        font-size: 13px;
        text-align: center;
    }
    .boost-lottery-required-string {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 10px;
        font-size: 13px;
    }
    .boost-lottery-required-string input {
        flex: 1;
        padding: 6px 8px;
        border: 1px solid var(--bl-border);
        border-radius: var(--bl-radius-sm);
        font-size: 13px;
    }
    .boost-lottery-list {
        max-height: 260px;
        overflow-y: auto;
        border: 1px solid var(--bl-border);
        border-radius: var(--bl-radius-sm);
        margin-bottom: 14px;
        background: var(--bl-bg);
    }
    .boost-lottery-list-empty,
    .boost-lottery-list-loading {
        color: var(--bl-text-secondary);
        text-align: center;
        padding: 28px 16px;
        font-size: 13px;
    }
    .boost-lottery-list-loading::before {
        content: "";
        display: block;
        width: 28px;
        height: 28px;
        margin: 0 auto 10px;
        border: 3px solid var(--bl-border);
        border-top-color: var(--bl-primary);
        border-radius: 50%;
        animation: boost-lottery-spin 0.8s linear infinite;
    }
    @keyframes boost-lottery-spin {
        to { transform: rotate(360deg); }
    }
    .boost-lottery-post {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-bottom: 1px solid var(--bl-border);
        cursor: pointer;
        transition: background 0.12s ease;
    }
    .boost-lottery-post:last-child {
        border-bottom: none;
    }
    .boost-lottery-post:hover {
        background: var(--bl-primary-light);
    }
    .boost-lottery-post.disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }
    .boost-lottery-post input[type="checkbox"] {
        width: 16px;
        height: 16px;
        accent-color: var(--bl-primary);
        cursor: pointer;
        flex-shrink: 0;
    }
    .boost-lottery-post.disabled input {
        cursor: not-allowed;
    }
    .boost-lottery-post-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
        overflow: hidden;
    }
    .boost-lottery-post-number {
        font-weight: 700;
        color: var(--bl-text);
        font-size: 13px;
    }
    .boost-lottery-post-author {
        font-size: 12px;
        color: var(--bl-text-secondary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .boost-lottery-post-boosts {
        color: var(--bl-primary);
        font-size: 12px;
        font-weight: 700;
        flex-shrink: 0;
    }
    .boost-lottery-start {
        width: 100%;
        padding: 12px;
        background: linear-gradient(135deg, var(--bl-primary) 0%, var(--bl-primary-dark) 100%);
        color: #fff;
        border: none;
        border-radius: var(--bl-radius-sm);
        cursor: pointer;
        font-size: 15px;
        font-weight: 700;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .boost-lottery-start:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(241, 93, 34, 0.35);
    }
    .boost-lottery-result {
        margin-top: 14px;
    }
    .boost-lottery-result-title {
        font-weight: 700;
        margin-bottom: 10px;
        color: var(--bl-primary);
        font-size: 14px;
    }
    .boost-lottery-winner {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 12px;
        background: var(--bl-primary-light);
        border-radius: var(--bl-radius-sm);
        margin-bottom: 8px;
        border: 1px solid rgba(241, 93, 34, 0.15);
    }
    .boost-lottery-winner img {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        object-fit: cover;
        background: var(--bl-surface);
    }
    .boost-lottery-winner-name {
        font-weight: 700;
        color: var(--bl-primary-dark);
    }
    .boost-lottery-status {
        padding: 12px;
        border-radius: var(--bl-radius-sm);
        font-size: 13px;
    }
    .boost-lottery-status.info {
        background: var(--bl-info-bg);
        color: var(--bl-info);
    }
    .boost-lottery-status.error {
        background: var(--bl-error-bg);
        color: var(--bl-error);
    }
    .boost-lottery-highlight {
        animation: boost-lottery-pulse 1.5s ease-in-out infinite;
    }
    @keyframes boost-lottery-pulse {
        0%, 100% { box-shadow: 0 0 0 3px var(--bl-primary), 0 0 0 6px rgba(241, 93, 34, 0.3); }
        50% { box-shadow: 0 0 0 4px #ff8a50, 0 0 0 10px rgba(241, 93, 34, 0); }
    }
`;

function injectStyles(): void {
    if (document.getElementById('boostLotteryStyles')) return;
    const style = document.createElement('style');
    style.id = 'boostLotteryStyles';
    style.textContent = CSS;
    document.head.appendChild(style);
}

export function createToggleButton(): HTMLButtonElement {
    injectStyles();
    const btn = document.createElement('button');
    btn.id = TOGGLE_BTN_ID;
    btn.className = 'boost-lottery-toggle';
    btn.textContent = 'Boost 抽奖';
    btn.title = '打开 Boost 抽奖面板';
    document.body.appendChild(btn);
    return btn;
}

export function createPanel(): HTMLElement {
    let panel = document.getElementById(PANEL_ID);
    if (panel) return panel;

    panel = document.createElement('div');
    panel.id = PANEL_ID;
    panel.className = 'boost-lottery-panel boost-lottery-scope';

    panel.innerHTML = `
        <div id="${PANEL_ID}Header" class="boost-lottery-header">
            <h4>Boost 抽奖</h4>
            <button id="${PANEL_ID}CloseBtn" class="boost-lottery-close">&times;</button>
        </div>
        <div class="boost-lottery-body">
            <div class="boost-lottery-desc">
                选择要参与抽奖的楼层，将从这些楼的 Boost 用户中随机抽取。
            </div>
            <div class="boost-lottery-actions">
                <button id="boostLotterySelectAll" class="boost-lottery-btn-sm">全选</button>
                <button id="boostLotteryInvert" class="boost-lottery-btn-sm">反选</button>
                <button id="boostLotterySelectWithBoost" class="boost-lottery-btn-sm">仅选有 Boost</button>
            </div>
            <div class="boost-lottery-options">
                <label class="boost-lottery-option">
                    <input type="checkbox" id="boostLotteryExcludeDuplicates" checked>
                    <span>去重（同一用户只算一次）</span>
                </label>
                <label class="boost-lottery-option">
                    <input type="checkbox" id="boostLotteryExcludeAuthor" checked>
                    <span>排除楼层作者</span>
                </label>
                <label class="boost-lottery-option">
                    <input type="checkbox" id="boostLotteryExcludeTopicOwner">
                    <span>排除楼主</span>
                </label>
                <div class="boost-lottery-winner-count">
                    <span>抽取人数：</span>
                    <input type="number" id="boostLotteryWinnerCount" value="1" min="1" max="100">
                </div>
                <div class="boost-lottery-required-string">
                    <span>必须包含：</span>
                    <input type="text" id="boostLotteryRequiredString" placeholder="楼层正文需包含的字符串（留空不限制）">
                </div>
            </div>
            <div id="${POST_LIST_ID}" class="boost-lottery-list">
                <div class="boost-lottery-list-empty">未找到任何楼层</div>
            </div>
            <button id="boostLotteryStartBtn" class="boost-lottery-start">开始抽取</button>
            <div id="${RESULT_ID}" class="boost-lottery-result" style="display: none;"></div>
        </div>
    `;

    document.body.appendChild(panel);
    return panel;
}

export function setPostListLoading(loading: boolean): void {
    const listContainer = document.getElementById(POST_LIST_ID);
    if (!listContainer) return;
    listContainer.innerHTML = loading
        ? '<div class="boost-lottery-list-loading">正在加载楼层...</div>'
        : '<div class="boost-lottery-list-empty">未找到任何楼层</div>';
}

export function renderPostList(posts: PostInfo[]): void {
    const listContainer = document.getElementById(POST_LIST_ID);
    if (!listContainer) return;

    if (posts.length === 0) {
        listContainer.innerHTML = '<div class="boost-lottery-list-empty">未找到任何楼层</div>';
        return;
    }

    const html = posts.map((post) => {
        const boostCount = post.boosters.length;
        const disabled = boostCount === 0;
        const disabledClass = disabled ? 'disabled' : '';
        const checkedAttr = boostCount > 0 ? 'checked' : '';
        const disabledAttr = disabled ? 'disabled' : '';
        return `
            <label class="boost-lottery-post ${disabledClass}">
                <input type="checkbox" class="boost-lottery-post-checkbox" value="${post.postNumber}" ${checkedAttr} ${disabledAttr}>
                <div class="boost-lottery-post-info">
                    <span class="boost-lottery-post-number">#${post.postNumber}</span>
                    <span class="boost-lottery-post-author">@${post.authorUsername || '未知用户'}</span>
                </div>
                <span class="boost-lottery-post-boosts">${boostCount} 个 Boost</span>
            </label>
        `;
    }).join('');

    listContainer.innerHTML = html;
}

export function getSelectedPostNumbers(): number[] {
    const checkboxes = document.querySelectorAll('.boost-lottery-post-checkbox:checked') as NodeListOf<HTMLInputElement>;
    return Array.from(checkboxes).map(cb => parseInt(cb.value, 10));
}

export function getLotteryOptions(): LotteryOptions {
    const excludeDuplicates = (document.getElementById('boostLotteryExcludeDuplicates') as HTMLInputElement | null)?.checked ?? true;
    const excludeTopicOwner = (document.getElementById('boostLotteryExcludeTopicOwner') as HTMLInputElement | null)?.checked ?? false;
    const excludeAuthor = (document.getElementById('boostLotteryExcludeAuthor') as HTMLInputElement | null)?.checked ?? true;
    const winnerCountInput = document.getElementById('boostLotteryWinnerCount') as HTMLInputElement | null;
    const winnerCount = Math.max(1, parseInt(winnerCountInput?.value || '1', 10));
    const requiredString = (document.getElementById('boostLotteryRequiredString') as HTMLInputElement | null)?.value?.trim() || '';

    return { excludeDuplicates, excludeTopicOwner, excludeAuthor, winnerCount, requiredString };
}

export function renderWinners(winners: Booster[]): void {
    const resultContainer = document.getElementById(RESULT_ID);
    if (!resultContainer) return;

    if (winners.length === 0) {
        resultContainer.innerHTML = '<div class="boost-lottery-status error">没有符合条件的用户。</div>';
        resultContainer.style.display = 'block';
        return;
    }

    const winnerHtml = winners.map((winner) => `
        <div class="boost-lottery-winner">
            <img src="${winner.avatarUrl}" alt="${winner.username}" onerror="this.style.display='none'">
            <div class="boost-lottery-winner-name">@${winner.username}</div>
        </div>
    `).join('');

    resultContainer.innerHTML = `
        <div class="boost-lottery-result-title">抽奖结果</div>
        ${winnerHtml}
    `;
    resultContainer.style.display = 'block';
}

export function showStatus(message: string, type: 'info' | 'error' = 'info'): void {
    const resultContainer = document.getElementById(RESULT_ID);
    if (!resultContainer) return;
    resultContainer.innerHTML = `<div class="boost-lottery-status ${type}">${message}</div>`;
    resultContainer.style.display = 'block';
}

export function setupToggleButton(toggleBtn: HTMLButtonElement, panel: HTMLElement): void {
    const savedPos = loadPosition();
    if (savedPos) {
        toggleBtn.style.right = `${savedPos.right}px`;
        toggleBtn.style.top = `${savedPos.top}px`;
    }

    const draggable = makeDraggable(toggleBtn, toggleBtn);

    toggleBtn.addEventListener('click', (e) => {
        if (draggable.getIsMoved()) return;
        const isVisible = panel.style.display === 'flex';
        panel.style.display = isVisible ? 'none' : 'flex';
    });

    toggleBtn.addEventListener('mouseup', () => {
        const right = parseFloat(toggleBtn.style.right) || 0;
        const top = parseFloat(toggleBtn.style.top) || 0;
        savePosition(right, top);
    });
}

export function setupPanelDrag(panel: HTMLElement): void {
    const header = document.getElementById(`${PANEL_ID}Header`);
    if (!header) return;

    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let initialRight = 0;
    let initialTop = 0;

    header.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        initialRight = parseFloat(panel.style.right) || 0;
        initialTop = parseFloat(panel.style.top) || (panel.offsetTop);
        header.style.cursor = 'grabbing';
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        header.style.cursor = 'move';
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const newRight = initialRight - dx;
        const newTop = initialTop + dy;
        panel.style.right = `${Math.max(0, newRight)}px`;
        panel.style.top = `${Math.max(0, newTop)}px`;
    });
}
