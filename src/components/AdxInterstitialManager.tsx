import React, { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';
import {
  AdxConfig,
  ADX_CONFIG_UPDATED_EVENT,
  ADX_PREVIEW_EVENT,
  canShowInterstitialNow,
  ensureGptScriptLoaded,
  getInterstitialState,
  hasInterstitialCreative,
  loadAdConfig,
  recordInterstitialShown,
} from '../config/adConfig';
import { AdxCodeFrame } from './AdxCodeFrame';

interface AdxInterstitialManagerProps {
  activeTab: string;
}

export function AdxInterstitialManager({ activeTab }: AdxInterstitialManagerProps) {
  const [config, setConfig] = useState<AdxConfig>(() => loadAdConfig());
  const [isOpen, setIsOpen] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [shownToday, setShownToday] = useState<number>(() => getInterstitialState().shownCount);

  const reactId = useId().replace(/:/g, '');
  const slotDomId = `vidya-adx-interstitial-${reactId}`;

  useEffect(() => {
    const onConfigUpdate = (e: Event) => {
      setConfig((e as CustomEvent<AdxConfig>).detail || loadAdConfig());
      setShownToday(getInterstitialState().shownCount);
    };
    const onPreview = (e: Event) => {
      const detail = (e as CustomEvent<{ type?: string }>).detail;
      if (detail?.type === 'interstitial') {
        setIsPreview(true);
        setIsOpen(true);
        setShownToday(getInterstitialState().shownCount);
      }
    };
    window.addEventListener(ADX_CONFIG_UPDATED_EVENT, onConfigUpdate);
    window.addEventListener(ADX_PREVIEW_EVENT, onPreview);
    return () => {
      window.removeEventListener(ADX_CONFIG_UPDATED_EVENT, onConfigUpdate);
      window.removeEventListener(ADX_PREVIEW_EVENT, onPreview);
    };
  }, []);

  // Poll every 15 seconds to check the strict 5-minute interval + daily cap (4–5/day).
  useEffect(() => {
    const isAdminScreen = activeTab === 'admin' || activeTab === 'admin_daily_test';
    if (isAdminScreen || isOpen || !config.enabled || !config.interstitialEnabled) return;
    if (!hasInterstitialCreative(config)) return;

    // Ensure session start baseline is recorded immediately on first visit
    getInterstitialState();

    const check = () => {
      if (document.visibilityState !== 'visible') return;
      if (canShowInterstitialNow(config)) {
        const updated = recordInterstitialShown();
        setShownToday(updated.shownCount);
        setIsPreview(false);
        setIsOpen(true);
      }
    };

    const timer = window.setInterval(check, 15000);
    return () => window.clearInterval(timer);
  }, [activeTab, isOpen, config]);

  // Load Google AdX GPT interstitial/rectangle creative when open
  useEffect(() => {
    if (!isOpen || !config.gptInterstitialAdUnitPath || config.interstitialHtmlOrScript) return;
    ensureGptScriptLoaded();

    const w = window as unknown as { googletag?: any };
    const gt = w.googletag;
    if (!gt || !gt.cmd) return;

    let slotRef: any = null;
    gt.cmd.push(() => {
      try {
        slotRef = gt
          .defineSlot(config.gptInterstitialAdUnitPath, [[300, 250], [336, 280]], slotDomId)
          ?.addService(gt.pubads());
        gt.pubads().enableSingleRequest();
        gt.enableServices();
        gt.display(slotDomId);
      } catch {
        // Ignore duplicate slot errors
      }
    });

    return () => {
      if (slotRef && gt.destroySlots) {
        gt.cmd.push(() => {
          try {
            gt.destroySlots([slotRef]);
          } catch {}
        });
      }
    };
  }, [isOpen, config.gptInterstitialAdUnitPath, config.interstitialHtmlOrScript, slotDomId]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsOpen(false);
    setIsPreview(false);
  };

  return (
    <div
      className="print:hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Advertisement"
    >
      <div className="w-full max-w-[360px] bg-white border border-gray-300 shadow-xl overflow-hidden">
        {/* Clean header with immediate Close button */}
        <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
            <span className="border border-gray-400 px-1 text-[9px] font-bold uppercase text-gray-700">
              Ad
            </span>
            <span>
              {isPreview
                ? `AdX Preview (${config.interstitialIntervalMinutes}m gap • ${config.interstitialMaxPerDay}/day)`
                : `विज्ञापन (${shownToday}/${config.interstitialMaxPerDay} आज)`}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-1 px-2 py-0.5 border border-gray-400 bg-white hover:bg-gray-900 hover:text-white text-gray-800 text-[11px] font-bold cursor-pointer transition-colors"
            aria-label="Close advertisement"
          >
            <span>बंद करें</span>
            <X className="w-3 h-3" />
          </button>
        </div>

        {/* Ad Content Area */}
        <div className="p-2 flex items-center justify-center min-h-[260px] bg-white">
          {config.interstitialHtmlOrScript ? (
            <AdxCodeFrame
              htmlCode={config.interstitialHtmlOrScript}
              height={280}
              title="AdX Interstitial Ad"
            />
          ) : config.gptInterstitialAdUnitPath ? (
            <div id={slotDomId} className="w-[336px] min-h-[250px] flex items-center justify-center" />
          ) : (
            <div className="p-6 text-center space-y-2 border border-dashed border-gray-300 w-full">
              <p className="text-xs font-bold text-gray-800">
                AdX Large Ad (300×250 / 336×280) — Preview
              </p>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                यह बड़ा ऐड हर <strong>{config.interstitialIntervalMinutes} मिनट</strong> के अंतराल पर और एक दिन में अधिकतम{' '}
                <strong>{config.interstitialMaxPerDay} बार</strong> चलेगा।
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
