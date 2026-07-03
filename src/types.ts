export interface Booster {
    username: string;
    avatarUrl: string;
    message: string;
}

export interface PostInfo {
    postNumber: number;
    postId: string;
    authorUsername: string;
    boosters: Booster[];
}

export interface LotteryOptions {
    excludeDuplicates: boolean;
    excludeTopicOwner: boolean;
    excludeAuthor: boolean;
    winnerCount: number;
    requiredString: string;
}

export interface GM_xmlhttpRequestDetails {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'HEAD';
    url: string;
    headers?: { [key: string]: string };
    data?: string;
    onload?: (response: GM_xmlhttpRequestResponse) => void;
    onerror?: (response: GM_xmlhttpRequestResponse) => void;
    onabort?: () => void;
    ontimeout?: () => void;
}

export interface GM_xmlhttpRequestResponse {
    status: number;
    statusText: string;
    responseText: string;
    responseHeaders: string;
    finalUrl: string;
    readyState: number;
    response: any;
    type: 'load' | 'error' | 'abort' | 'timeout';
}

export interface GM_info_interface {
    script: {
        name: string;
        namespace: string;
        version: string;
        description: string;
        author: string;
        match?: string[];
        grant?: string[];
        connect?: string[];
        downloadURL?: string;
        updateURL?: string;
    };
    scriptMetaStr: string;
    scriptWillUpdate: boolean;
    version: string;
}

declare global {
    interface Window {
        GM_xmlhttpRequest: (details: GM_xmlhttpRequestDetails) => void;
        GM_openInTab: (url: string, open_in_background?: boolean) => Window | null;
        GM_info: GM_info_interface;
        GM_setValue: (name: string, value: any) => Promise<void>;
        GM_getValue: (name: string, defaultValue?: any) => Promise<any>;
    }
}
