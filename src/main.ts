import { createToggleButton, setupToggleButton } from './ui';
import { initializeLottery } from './eventHandlers';
import { waitForDomReady } from './utils';
import { checkUpdate } from './checkUpdate';

(function () {
    'use strict';

    // 仅在非 iframe 中运行
    if (window.self !== window.top) return;

    console.log('LINUX DO Boost 抽奖: 脚本已加载。');

    waitForDomReady().then(() => {
        const toggleBtn = createToggleButton();
        const panel = initializeLottery();
        setupToggleButton(toggleBtn, panel);
        checkUpdate();
    });
})();
