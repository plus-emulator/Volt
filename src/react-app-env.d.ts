/// <reference types="react-scripts" />
declare module '*.png' {
    const src: string;
    export default src;
}

declare module '*.gif' {
    const src: string;
    export default src;
}

declare module '*.jpg' {
    const src: string;
    export default src;
}

declare module '*.jpeg' {
    const src: string;
    export default src;
}

declare module '*.svg' {
    const src: string;
    export default src;
}

declare module '*.webp' {
    const src: string;
    export default src;
}

declare module '*.css';
declare module '*.scss';
declare module '*.sass';
declare module 'pixi.js/browser';

interface Window {
    VoltConfig?: Record<string, unknown>;
    VoltSecureApiUrl?: string;
    __voltLaunchCredentials?: { ssoTicket: string };
}

interface ImportMeta {
    glob: (pattern: string, options?: { eager?: boolean; import?: string; query?: string }) => Record<string, string>;
}

// Built by the volt-open-access plugin in vite.config.mjs.
declare module 'volt-open-access:*';
