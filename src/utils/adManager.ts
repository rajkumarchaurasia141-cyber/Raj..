/**
 * Ads have been completely disabled across the application.
 * Safe no-op exports kept for backward compatibility.
 */

export function setStudyOrTestMode(_active: boolean, _reason?: string) {}

export function isStudyOrTestMode(): boolean {
  return true;
}

export function isAdModalOpen(): boolean {
  return false;
}

export function setAdModalOpen(_open: boolean) {}

export function canShowPopupAd(): boolean {
  return false;
}

export function requestPopupAd(_source: string = 'safe_transition'): boolean {
  return false;
}

export const triggerAd = (_source: string = 'user_click'): boolean => {
  return false;
};

export const clearAdNetworkFrequencyCaps = () => {};
