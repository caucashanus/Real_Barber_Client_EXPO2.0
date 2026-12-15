import {
  GIFT_STUDIO_ALLOWED_PATH_PREFIX,
  GIFT_STUDIO_COMPLETE_PATH_SNIPPETS,
  GIFT_STUDIO_WEB_LOGIN_PATH_PREFIX,
} from '@/constants/giftStudioWebView';

import { APP_DEEP_LINK_HOST } from '@/constants/deepLinkConfig';

export type GiftStudioNavDecision = 'allow' | 'complete' | 'block';

function normalizeHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\./, '');
}

function normalizePath(pathname: string): string {
  const p = pathname.split('?')[0]?.split('#')[0] ?? '/';
  return p.replace(/\/+$/, '') || '/';
}

export function classifyGiftStudioWebUrl(rawUrl: string): GiftStudioNavDecision {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return 'block';
  }

  if (normalizeHost(url.hostname) !== APP_DEEP_LINK_HOST) {
    return 'block';
  }

  const path = normalizePath(url.pathname);

  for (const snippet of GIFT_STUDIO_COMPLETE_PATH_SNIPPETS) {
    if (path.includes(snippet) || path.toLowerCase().includes(snippet.toLowerCase())) {
      return 'complete';
    }
  }

  if (path === GIFT_STUDIO_ALLOWED_PATH_PREFIX || path.startsWith(`${GIFT_STUDIO_ALLOWED_PATH_PREFIX}/`)) {
    return 'allow';
  }

  if (path === GIFT_STUDIO_WEB_LOGIN_PATH_PREFIX || path.startsWith(`${GIFT_STUDIO_WEB_LOGIN_PATH_PREFIX}/`)) {
    return 'allow';
  }

  return 'block';
}