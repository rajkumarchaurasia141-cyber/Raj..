// Centralized AdX / Google Ad Manager configuration & student-friendly frequency capping.
// Paste your real AdX / GPT slot paths or HTML snippets here to serve live ads to ALL students on GitHub Pages.

export interface AdxConfig {
  enabled: boolean;
  bannerEnabled: boolean;
  interstitialEnabled: boolean;
  /** Minimum gap between two large (interstitial) ads in minutes (default: 5 min). */
  interstitialIntervalMinutes: number;
  /** Maximum number of large (interstitial) ads per student device per calendar day (default: 5). */
  interstitialMaxPerDay: number;
  /** Optional Google Ad Manager / AdX GPT ad unit path for bottom 320x50 banner, e.g. "/123456789/vidya_bottom_banner". */
  gptBannerAdUnitPath: string;
  /** Optional Google Ad Manager / AdX GPT ad unit path for interstitial / large ad, e.g. "/123456789/vidya_interstitial". */
  gptInterstitialAdUnitPath: string;
  /** Optional raw HTML / <script> snippet for compact bottom banner ad. */
  bannerHtmlOrScript: string;
  /** Optional raw HTML / <script> snippet for large timed interstitial ad. */
  interstitialHtmlOrScript: string;
}

export const DEFAULT_BANNER_AD_SNIPPET = `<script>
  atOptions = {
    'key' : '6a071dfd189b1d061f27fcb5f2cb1ea3',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org/22/6a071dfd189b1d061f27fcb5f2cb1ea3"></script>`;

export const DEFAULT_AD_CONFIG: AdxConfig = {
  enabled: true,
  bannerEnabled: true,
  interstitialEnabled: true,
  interstitialIntervalMinutes: 5,
  interstitialMaxPerDay: 5,
  gptBannerAdUnitPath: '',
  gptInterstitialAdUnitPath: '',
  bannerHtmlOrScript: DEFAULT_BANNER_AD_SNIPPET,
  interstitialHtmlOrScript: '',
};

export const ADX_CONFIG_STORAGE_KEY = 'vidya_adx_config_v1';
export const ADX_FREQ_STORAGE_KEY = 'vidya_adx_freq_v1';
export const ADX_CONFIG_UPDATED_EVENT = 'vidya-adx-config-updated';
export const ADX_PREVIEW_EVENT = 'vidya-adx-preview';

export interface InterstitialFreqState {
  date: string; // Local YYYY-MM-DD
  shownCount: number;
  lastShownAt: number; // Epoch ms of last displayed large ad
  sessionStartedAt: number; // Epoch ms of first app load when no ad shown yet
}

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadAdConfig(): AdxConfig {
  try {
    const raw = localStorage.getItem(ADX_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AD_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AdxConfig>;
    return {
      ...DEFAULT_AD_CONFIG,
      ...parsed,
      bannerHtmlOrScript:
        typeof parsed.bannerHtmlOrScript === 'string' && parsed.bannerHtmlOrScript.trim()
          ? parsed.bannerHtmlOrScript
          : DEFAULT_AD_CONFIG.bannerHtmlOrScript,
      interstitialIntervalMinutes: Math.max(
        5,
        Math.min(60, Number(parsed.interstitialIntervalMinutes) || DEFAULT_AD_CONFIG.interstitialIntervalMinutes)
      ),
      interstitialMaxPerDay: Math.max(
        1,
        Math.min(10, Number(parsed.interstitialMaxPerDay) || DEFAULT_AD_CONFIG.interstitialMaxPerDay)
      ),
    };
  } catch {
    return { ...DEFAULT_AD_CONFIG };
  }
}

export function saveAdConfig(next: AdxConfig): void {
  const sanitized: AdxConfig = {
    ...next,
    interstitialIntervalMinutes: Math.max(5, Math.min(60, Math.round(Number(next.interstitialIntervalMinutes) || 5))),
    interstitialMaxPerDay: Math.max(1, Math.min(10, Math.round(Number(next.interstitialMaxPerDay) || 5))),
    gptBannerAdUnitPath: (next.gptBannerAdUnitPath || '').trim(),
    gptInterstitialAdUnitPath: (next.gptInterstitialAdUnitPath || '').trim(),
    bannerHtmlOrScript: (next.bannerHtmlOrScript || '').trim(),
    interstitialHtmlOrScript: (next.interstitialHtmlOrScript || '').trim(),
  };

  try {
    localStorage.setItem(ADX_CONFIG_STORAGE_KEY, JSON.stringify(sanitized));
    window.dispatchEvent(new CustomEvent(ADX_CONFIG_UPDATED_EVENT, { detail: sanitized }));
  } catch {}
}

export function hasBannerCreative(config: AdxConfig): boolean {
  return Boolean(config.gptBannerAdUnitPath.trim() || config.bannerHtmlOrScript.trim());
}

export function hasInterstitialCreative(config: AdxConfig): boolean {
  return Boolean(config.gptInterstitialAdUnitPath.trim() || config.interstitialHtmlOrScript.trim());
}

/**
 * Extracts explicit width/height dimensions from an ad snippet (e.g. atOptions height: 250, width: 300).
 */
export function detectAdDimensions(htmlCode: string): { width: number; height: number } | null {
  if (!htmlCode) return null;
  const widthMatch = htmlCode.match(/['"]?width['"]?\s*[:=]\s*['"]?(\d{2,4})['"]?/i);
  const heightMatch = htmlCode.match(/['"]?height['"]?\s*[:=]\s*['"]?(\d{2,4})['"]?/i);
  if (!widthMatch || !heightMatch) return null;
  const width = Number(widthMatch[1]);
  const height = Number(heightMatch[1]);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }
  return { width, height };
}

export function getInterstitialState(now = Date.now()): InterstitialFreqState {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(ADX_FREQ_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<InterstitialFreqState>;
      const sameDay = parsed.date === today;
      const state: InterstitialFreqState = {
        date: today,
        shownCount: sameDay ? Math.max(0, Number(parsed.shownCount) || 0) : 0,
        lastShownAt: Math.max(0, Number(parsed.lastShownAt) || 0),
        sessionStartedAt: Math.max(0, Number(parsed.sessionStartedAt) || now),
      };
      if (!sameDay) {
        localStorage.setItem(ADX_FREQ_STORAGE_KEY, JSON.stringify(state));
      }
      return state;
    }
  } catch {}

  const initial: InterstitialFreqState = {
    date: today,
    shownCount: 0,
    lastShownAt: 0,
    sessionStartedAt: now,
  };
  try {
    localStorage.setItem(ADX_FREQ_STORAGE_KEY, JSON.stringify(initial));
  } catch {}
  return initial;
}

export function getMsUntilNextInterstitial(config: AdxConfig, now = Date.now()): number {
  const state = getInterstitialState(now);
  if (state.shownCount >= config.interstitialMaxPerDay) {
    return Infinity;
  }
  const intervalMs = Math.max(5, config.interstitialIntervalMinutes) * 60 * 1000;
  const baseline = state.lastShownAt > 0 ? state.lastShownAt : state.sessionStartedAt;
  const remaining = baseline + intervalMs - now;
  return Math.max(0, remaining);
}

export function canShowInterstitialNow(config: AdxConfig, now = Date.now()): boolean {
  if (!config.enabled || !config.interstitialEnabled) return false;
  if (!hasInterstitialCreative(config)) return false;
  const state = getInterstitialState(now);
  if (state.shownCount >= config.interstitialMaxPerDay) return false;
  return getMsUntilNextInterstitial(config, now) <= 0;
}

export function recordInterstitialShown(now = Date.now()): InterstitialFreqState {
  const current = getInterstitialState(now);
  const updated: InterstitialFreqState = {
    date: getTodayKey(),
    shownCount: current.shownCount + 1,
    lastShownAt: now,
    sessionStartedAt: current.sessionStartedAt || now,
  };
  try {
    localStorage.setItem(ADX_FREQ_STORAGE_KEY, JSON.stringify(updated));
  } catch {}
  return updated;
}

export function resetInterstitialState(): void {
  const fresh: InterstitialFreqState = {
    date: getTodayKey(),
    shownCount: 0,
    lastShownAt: 0,
    sessionStartedAt: Date.now(),
  };
  try {
    localStorage.setItem(ADX_FREQ_STORAGE_KEY, JSON.stringify(fresh));
  } catch {}
}

/**
 * Ensures the Google Publisher Tag (GPT) script for AdX is loaded at most once.
 */
export function ensureGptScriptLoaded(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const existing = document.querySelector('script[data-vidya-gpt="true"]');
  if (existing) return;

  const w = window as unknown as { googletag?: { cmd: Array<() => void> } };
  w.googletag = w.googletag || { cmd: [] };

  const script = document.createElement('script');
  script.src = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js';
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-vidya-gpt', 'true');
  document.head.appendChild(script);
}
