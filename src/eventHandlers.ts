import { PANEL_ID } from './constants';
import { PostInfo, Booster, LotteryOptions } from './types';
import { extractPosts, getTopicOwnerUsername, highlightWinnerBoosts, clearBoostHighlights } from './domSelectors';
import {
    createPanel,
    renderPostList,
    getSelectedPostNumbers,
    getLotteryOptions,
    renderWinners,
    showStatus,
    setupPanelDrag,
    setPostListLoading,
} from './ui';
import { getRandomItems, waitForElement } from './utils';

let cachedPosts: PostInfo[] = [];

function refreshPostList(): void {
    cachedPosts = extractPosts();
    renderPostList(cachedPosts);
}

function collectCandidates(selectedPostNumbers: number[], options: LotteryOptions): Booster[] {
    const topicOwner = getTopicOwnerUsername();
    const selectedPosts = cachedPosts.filter(p => selectedPostNumbers.includes(p.postNumber));

    const requiredString = options.requiredString;

    let candidates: Booster[] = [];
    selectedPosts.forEach((post) => {
        post.boosters.forEach((booster) => {
            if (requiredString && !booster.message.includes(requiredString)) return;
            if (options.excludeAuthor && booster.username === post.authorUsername) return;
            if (options.excludeTopicOwner && booster.username === topicOwner) return;
            candidates.push(booster);
        });
    });

    if (options.excludeDuplicates) {
        const seen = new Set<string>();
        candidates = candidates.filter((booster) => {
            if (seen.has(booster.username)) return false;
            seen.add(booster.username);
            return true;
        });
    }

    return candidates;
}

function handleStartLottery(): void {
    const selectedPostNumbers = getSelectedPostNumbers();
    clearBoostHighlights();

    if (selectedPostNumbers.length === 0) {
        showStatus('请至少选择一个楼层。', 'error');
        return;
    }

    const options = getLotteryOptions();
    const candidates = collectCandidates(selectedPostNumbers, options);

    if (candidates.length === 0) {
        showStatus('所选楼层没有符合过滤条件的 Boost 用户。', 'error');
        return;
    }

    const winners = getRandomItems(candidates, options.winnerCount);
    renderWinners(winners);
    highlightWinnerBoosts(winners, selectedPostNumbers);
}

function handleSelectAll(checked: boolean): void {
    const checkboxes = document.querySelectorAll('.boost-lottery-post-checkbox') as NodeListOf<HTMLInputElement>;
    checkboxes.forEach((cb) => {
        if (!cb.disabled) cb.checked = checked;
    });
}

function handleInvertSelection(): void {
    const checkboxes = document.querySelectorAll('.boost-lottery-post-checkbox') as NodeListOf<HTMLInputElement>;
    checkboxes.forEach((cb) => {
        if (!cb.disabled) cb.checked = !cb.checked;
    });
}

function handleSelectWithBoost(): void {
    const checkboxes = document.querySelectorAll('.boost-lottery-post-checkbox') as NodeListOf<HTMLInputElement>;
    checkboxes.forEach((cb) => {
        if (!cb.disabled) cb.checked = true;
    });
}

export function bindPanelEvents(panel: HTMLElement): void {
    setupPanelDrag(panel);

    const closeBtn = document.getElementById(`${PANEL_ID}CloseBtn`);
    closeBtn?.addEventListener('click', () => {
        panel.style.display = 'none';
    });

    document.getElementById('boostLotterySelectAll')?.addEventListener('click', () => handleSelectAll(true));
    document.getElementById('boostLotteryInvert')?.addEventListener('click', handleInvertSelection);
    document.getElementById('boostLotterySelectWithBoost')?.addEventListener('click', handleSelectWithBoost);
    document.getElementById('boostLotteryStartBtn')?.addEventListener('click', handleStartLottery);

    // 监听动态加载更多帖子后刷新列表
    const postStream = document.querySelector('.post-stream');
    if (postStream) {
        const observer = new MutationObserver(() => {
            refreshPostList();
        });
        observer.observe(postStream, { childList: true, subtree: true });
    }
}

export function initializeLottery(): HTMLElement {
    const panel = createPanel();
    bindPanelEvents(panel);

    setPostListLoading(true);
    waitForElement('.topic-post').then((postElement) => {
        setPostListLoading(false);
        if (!postElement) {
            showStatus('未找到楼层，请确认页面已加载完成。', 'error');
            return;
        }
        refreshPostList();
    });

    return panel;
}
