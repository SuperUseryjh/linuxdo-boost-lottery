import {
    POST_SELECTOR,
    POST_ARTICLE_SELECTOR,
    BOOST_LIST_SELECTOR,
    BOOST_BUBBLE_SELECTOR,
    BOOST_COOKED_SELECTOR,
    BOOST_USER_SELECTOR,
} from './constants';
import { PostInfo, Booster } from './types';

function extractAuthorUsername(article: HTMLElement): string {
    const names = article.querySelector('.names');
    if (!names) return '';
    const usernameLink = names.querySelector('a[data-user-card]');
    return usernameLink?.getAttribute('data-user-card') || '';
}

function extractBoostMessage(bubble: Element): string {
    const cooked = bubble.querySelector(BOOST_COOKED_SELECTOR) as HTMLElement | null;
    return cooked?.innerText?.trim() || '';
}

function extractBoosters(article: HTMLElement): Booster[] {
    const boostList = article.querySelector(BOOST_LIST_SELECTOR);
    if (!boostList) return [];

    const boosters: Booster[] = [];
    const bubbles = boostList.querySelectorAll(BOOST_BUBBLE_SELECTOR);
    bubbles.forEach((bubble) => {
        const userLink = bubble.querySelector(BOOST_USER_SELECTOR) as HTMLElement | null;
        if (!userLink) return;
        const username = userLink.getAttribute('data-user-card') || '';
        if (!username) return;
        const img = userLink.querySelector('img.avatar') as HTMLImageElement | null;
        const avatarUrl = img?.src || '';
        const message = extractBoostMessage(bubble);
        boosters.push({ username, avatarUrl, message });
    });

    return boosters;
}

export function extractPosts(): PostInfo[] {
    const posts: PostInfo[] = [];
    const postElements = document.querySelectorAll(POST_SELECTOR);

    postElements.forEach((postEl) => {
        const postNumberAttr = postEl.getAttribute('data-post-number');
        if (!postNumberAttr) return;
        const postNumber = parseInt(postNumberAttr, 10);
        if (Number.isNaN(postNumber)) return;

        const article = postEl.querySelector(POST_ARTICLE_SELECTOR) as HTMLElement | null;
        if (!article) return;

        const postId = article.getAttribute('data-post-id') || '';
        const authorUsername = extractAuthorUsername(article);
        const boosters = extractBoosters(article);

        posts.push({ postNumber, postId, authorUsername, boosters });
    });

    return posts.sort((a, b) => a.postNumber - b.postNumber);
}

export function getTopicOwnerUsername(): string {
    const ownerPost = document.querySelector('.topic-post.topic-owner article.onscreen-post');
    if (!ownerPost) return '';
    const usernameLink = ownerPost.querySelector('a[data-user-card]');
    return usernameLink?.getAttribute('data-user-card') || '';
}

const HIGHLIGHT_CLASS = 'boost-lottery-highlight';

export function clearBoostHighlights(): void {
    document.querySelectorAll(`.${HIGHLIGHT_CLASS}`).forEach((el) => {
        el.classList.remove(HIGHLIGHT_CLASS);
    });
}

export function highlightWinnerBoosts(winners: Booster[], postNumbers: number[]): void {
    clearBoostHighlights();
    if (winners.length === 0 || postNumbers.length === 0) return;

    const winnerUsernames = new Set(winners.map((w) => w.username));
    const posts = document.querySelectorAll(POST_SELECTOR);
    let firstHighlighted: Element | null = null;

    posts.forEach((postEl) => {
        const postNumberAttr = postEl.getAttribute('data-post-number');
        if (!postNumberAttr) return;
        const postNumber = parseInt(postNumberAttr, 10);
        if (Number.isNaN(postNumber) || !postNumbers.includes(postNumber)) return;

        const boostList = postEl.querySelector(BOOST_LIST_SELECTOR);
        if (!boostList) return;

        const bubbles = boostList.querySelectorAll(BOOST_BUBBLE_SELECTOR);
        bubbles.forEach((bubble) => {
            const userLink = bubble.querySelector(BOOST_USER_SELECTOR);
            const username = userLink?.getAttribute('data-user-card') || '';
            if (winnerUsernames.has(username)) {
                bubble.classList.add(HIGHLIGHT_CLASS);
                if (!firstHighlighted) {
                    firstHighlighted = bubble;
                }
            }
        });
    });

    if (firstHighlighted) {
        (firstHighlighted as Element).scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}
