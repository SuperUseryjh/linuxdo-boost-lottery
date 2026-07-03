import {
    STATIC_BASE_URL,
    LOCAL_STORAGE_LAST_CHECK_TIME,
    UPDATE_CHECK_INTERVAL,
    PREVIEW_UPDATE_CHECK_INTERVAL,
} from './constants';

export async function checkUpdate(): Promise<void> {
    const currentScriptVersion = window.GM_info.script.version;
    const lastCheckTime = parseInt(localStorage.getItem(LOCAL_STORAGE_LAST_CHECK_TIME) || '0', 10);
    const now = Date.now();

    const isStandardVersion = /^[0-9]+\.[0-9]+\.[0-9]+$/.test(currentScriptVersion);
    const currentCheckInterval = isStandardVersion ? UPDATE_CHECK_INTERVAL : PREVIEW_UPDATE_CHECK_INTERVAL;

    if (now - lastCheckTime < currentCheckInterval) {
        console.log('LINUX DO Boost 抽奖: 距离上次检查更新时间不足，跳过检查。');
        return;
    }

    console.log('LINUX DO Boost 抽奖: 正在检查更新...');
    localStorage.setItem(LOCAL_STORAGE_LAST_CHECK_TIME, now.toString());

    const versionPath = isStandardVersion ? 'pub' : 'perv';
    const updateUrl = `${STATIC_BASE_URL}/${versionPath}/version.json`;

    window.GM_xmlhttpRequest({
        method: 'GET',
        url: updateUrl,
        onload: (response) => {
            try {
                const remotePackageJson = JSON.parse(response.responseText);
                const remoteVersion = remotePackageJson.version;

                if (remoteVersion && remoteVersion !== currentScriptVersion) {
                    console.log(`LINUX DO Boost 抽奖: 发现新版本！当前版本: ${currentScriptVersion}, 最新版本: ${remoteVersion}`);
                    const userScriptFileName = 'boostLottery.user.js';
                    const userScriptUrl = `${STATIC_BASE_URL}/${versionPath}/${userScriptFileName}`;
                    if (window.confirm(`LINUX DO Boost 抽奖: 发现新版本 ${remoteVersion}！是否在新标签页打开更新？`)) {
                        window.GM_openInTab(userScriptUrl, false);
                    }
                } else {
                    console.log('LINUX DO Boost 抽奖: 当前已是最新版本。');
                }
            } catch (error) {
                console.error('LINUX DO Boost 抽奖: 解析更新信息失败:', error);
            }
        },
        onerror: (response) => {
            console.error('LINUX DO Boost 抽奖: 检查更新失败:', response.status, response.statusText);
        },
    });
}
