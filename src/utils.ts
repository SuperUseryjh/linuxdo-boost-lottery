import { LOCAL_STORAGE_POS_X, LOCAL_STORAGE_POS_Y } from './constants';

export function makeDraggable(element: HTMLElement, handle: HTMLElement): { getIsMoved: () => boolean } {
    let isDragging = false;
    let isMoved = false;
    let startX = 0;
    let startY = 0;
    let initialMouseX = 0;
    let initialMouseY = 0;
    let initialElementRight = 0;
    let initialElementTop = 0;

    handle.addEventListener('mousedown', (e: MouseEvent) => {
        isDragging = true;
        isMoved = false;
        startX = e.clientX;
        startY = e.clientY;
        initialMouseX = e.clientX;
        initialMouseY = e.clientY;
        initialElementRight = parseFloat(element.style.right) || 0;
        initialElementTop = parseFloat(element.style.top) || 0;
        element.style.cursor = 'grabbing';
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        element.style.cursor = 'grab';
    });

    document.addEventListener('mousemove', (e: MouseEvent) => {
        if (!isDragging) return;
        e.preventDefault();
        const dx = e.clientX - initialMouseX;
        const dy = e.clientY - initialMouseY;
        const newRight = initialElementRight - dx;
        const newTop = initialElementTop + dy;

        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const elementWidth = element.offsetWidth;
        const elementHeight = element.offsetHeight;

        let clampedRight = Math.max(0, Math.min(newRight, viewportWidth - elementWidth));
        let clampedTop = Math.max(0, Math.min(newTop, viewportHeight - elementHeight));

        element.style.right = `${clampedRight}px`;
        element.style.top = `${clampedTop}px`;

        if (Math.abs(e.clientX - startX) > 5 || Math.abs(e.clientY - startY) > 5) {
            isMoved = true;
        }
    });

    return { getIsMoved: () => isMoved };
}

export function getRandomItems<T>(array: T[], count: number): T[] {
    if (count >= array.length) {
        return [...array];
    }
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
}

export function savePosition(right: number, top: number): void {
    localStorage.setItem(LOCAL_STORAGE_POS_X, right.toString());
    localStorage.setItem(LOCAL_STORAGE_POS_Y, top.toString());
}

export function loadPosition(): { right: number; top: number } | null {
    const savedRight = localStorage.getItem(LOCAL_STORAGE_POS_X);
    const savedTop = localStorage.getItem(LOCAL_STORAGE_POS_Y);
    if (savedRight !== null && savedTop !== null) {
        return { right: parseFloat(savedRight), top: parseFloat(savedTop) };
    }
    return null;
}

export function waitForDomReady(): Promise<void> {
    return new Promise((resolve) => {
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            resolve();
            return;
        }
        document.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
    });
}

export function waitForElement(selector: string, timeout = 15000): Promise<Element | null> {
    return new Promise((resolve) => {
        const existing = document.querySelector(selector);
        if (existing) {
            resolve(existing);
            return;
        }

        const observer = new MutationObserver(() => {
            const element = document.querySelector(selector);
            if (element) {
                observer.disconnect();
                resolve(element);
            }
        });

        observer.observe(document.body, { childList: true, subtree: true });

        setTimeout(() => {
            observer.disconnect();
            resolve(null);
        }, timeout);
    });
}
