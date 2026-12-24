"use client";
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// 支持的语言映射
const SUPPORTED_LANGS: Record<string, string> = {
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-TW',
  'zh-Hant': 'zh-TW',
  'ja': 'ja',
  'pt': 'pt',
  'fr': 'fr',
  'de': 'de',
  'es': 'es',
  'it': 'it',
  'ar': 'ar',
  'th': 'th',
};

const getLang = () => {
  const lang = navigator.language || 'zh-CN';
  if (lang.startsWith('zh')) {
    if (lang.includes('Hant') || lang.includes('TW') || lang.includes('HK') || lang.includes('MO')) return 'zh-TW';
    return 'zh-CN';
  }
  return SUPPORTED_LANGS[lang] || 'en';
};

const getDeviceId = () => {
  if (typeof window === 'undefined') return '';
  let deviceId = localStorage.getItem('deviceId');
  if (!deviceId) {
    deviceId = uuidv4();
    localStorage.setItem('deviceId', deviceId);
  }
  return deviceId;
};

const getDeviceName = () => {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua)) return 'iPad';
  if (/Android/.test(ua)) {
    const m = ua.match(/;\s*([^;)]+)\s*Build\//);
    return m ? m[1].trim() : 'Android';
  }
  if (/Macintosh/.test(ua)) return 'Mac';
  if (/Windows/.test(ua)) return 'Windows';
  return 'Web';
};


export const generateTraceId = () => uuidv4()

export const ACCESS_KEY = '6sp5ASLlTO';
const accesskey = ACCESS_KEY;
const buildVersion = '1';

const getBaseUrl = () => {
  if (typeof window !== 'undefined') return '/api/proxy';
  return process.env.NEXT_PUBLIC_API_BASE_URL;
};

export const getCommonParams = () => {
  if (typeof window === 'undefined') {
    return {
      accesskey,
      buildVersion,
      deviceId: '',
      lang: 'zh-TW',
      deviceName: '',
      platform: 'web',
    };
  }
  return {
    accesskey,
    buildVersion,
    deviceId: getDeviceId(),
    lang: getLang(),
    deviceName: getDeviceName(),
    platform: 'web',
  };
};

export const apiClient = axios.create({
  baseURL: `${getBaseUrl()}/${accesskey}`,
  headers: {
    'Content-Type': 'application/json',
    'YY-Basic-Params': JSON.stringify(getCommonParams()),
  },
});

const TOKEN_KEY = 'dl_token';

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
};

const setToken = (token: string) => {
  localStorage.setItem(TOKEN_KEY, token);
};

// 设备登录，获取匿名 token
const deviceLogin = async (): Promise<string> => {
  const res = await apiClient.post('/user/device-Login', getCommonParams());
  const token: string = res.data?.data?.token ?? res.data?.token ?? '';
  if (token) setToken(token);
  return token;
};

// 进入需要鉴权的页面前调用：有 token 直接用，没有则登录
export const ensureAuth = async (): Promise<string> => {
  const existing = getToken();
  if (existing) return existing;
  return deviceLogin();
};

// ---------------------------------------------------------------------------
// 兼容两种来源的登录信息
//  1. App（Flutter WebView）打开：App 在 onLoadStop 后调用 window.setUserInfo 注入用户 token，
//     页面把它存进 localStorage（dl_token）
//  2. 浏览器直接访问：没有注入，本地没有 token 时走网页自己的设备登录（ensureAuth）
// 页面统一用 `await getAuth()` 拿 { token, basicParams }，不用关心来源。
// ---------------------------------------------------------------------------
export interface AuthInfo {
  token: string;
  basicParams: string; // YY-Basic-Params 的 JSON 字符串
}

interface AppUserInfo {
  userId?: string | number;
  token?: string;
  basicParams?: string;
}

declare global {
  interface Window {
    setUserInfo?: (info: AppUserInfo) => void;
  }
}

const BASIC_PARAMS_KEY = 'dl_basic_params';

let injected: AuthInfo | null = null;
const injectListeners = new Set<(info: AuthInfo) => void>();

// 模块加载时就注册，早于页面组件挂载，尽量不错过 App 的注入
if (typeof window !== 'undefined') {
  window.setUserInfo = (info) => {
    if (!info?.token) return;
    injected = {
      token: info.token,
      basicParams: info.basicParams || JSON.stringify(getCommonParams()),
    };
    setToken(injected.token); // 与其它页面共用 dl_token
    localStorage.setItem(BASIC_PARAMS_KEY, injected.basicParams);
    injectListeners.forEach((cb) => cb(injected as AuthInfo));
  };
}

// 订阅注入事件（例如注入晚于页面首次请求时，用于重新拉取数据）。返回取消订阅函数
export const onUserInfo = (cb: (info: AuthInfo) => void) => {
  injectListeners.add(cb);
  return () => {
    injectListeners.delete(cb);
  };
};

// 本地有 token 就直接用（App 注入过，或网页之前登录过）；没有才自己登录。
// App 之后注入的 token 会覆盖本地 token，并通过 onUserInfo 通知页面重新拉取。
export const getAuth = async (): Promise<AuthInfo> => {
  if (injected) return injected;
  if (!getToken()) await ensureAuth();
  return {
    token: getToken() ?? '',
    basicParams:
      localStorage.getItem(BASIC_PARAMS_KEY) || JSON.stringify(getCommonParams()),
  };
};

// 请求拦截器：自动附带 token
apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  if (injected) {
    config.headers['YY-Basic-Params'] = injected.basicParams;
  }
  config.headers['traceId'] = uuidv4();
  return config;
});
