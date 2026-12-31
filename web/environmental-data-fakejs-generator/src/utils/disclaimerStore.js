const STORAGE_KEY = 'env-data-generator:disclaimer-accepted:v1';

export function hasAcceptedDisclaimer() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function acceptDisclaimer() {
  try {
    window.localStorage.setItem(STORAGE_KEY, 'true');
  } catch {
    // 本地存储不可用时仅在当前会话内生效
  }
}

export function clearDisclaimer() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 忽略本地存储异常
  }
}
