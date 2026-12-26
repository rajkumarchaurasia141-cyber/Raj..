import React, { useEffect, useId, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  AdxConfig,
  ADX_CONFIG_UPDATED_EVENT,
  ADX_PREVIEW_EVENT,
  detectAdDimensions,
  ensureGptScriptLoaded,
  hasBannerCreative,
  loadAdConfig,
} from '../config/adConfig';
import { AdxCodeFrame } from './AdxCodeFrame';

interface AdxBottomBannerProps {
  activeTab: string;
  mode?: 'fixed' | 'inline';
}

export function AdxBottomBanner({ activeTab, mode = 'fixed' }: AdxBottomBannerProps) {
  const [config, setConfig] = useState<AdxConfig>(() => loadAdConfig());
  const [dismissed, setDismissed] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const reactId = useId().replace(/:/g, '');
  const slotDomId = `vidya-adx-banner-${reactId}`;

  useEffect(() => {
    const onConfigUpdate = (e: Event) => {
      const detail = (e as CustomEvent<AdxConfig>).detail;
      setConfig(detail || loadAdConfig());
      setDismissed(false);
    };
    const onPreview = (e: Event) => {
      const detail = (e as CustomEvent<{ type?: string }>).detail;
      if (detail?.type === 'banner') {
        setDismissed(false);
        setIsPreview(true);
      }
    };
    window.addEventListener(ADX_CONFIG_UPDATED_EVENT, onConfigUpdate);
    window.addEventListener(ADX_PREVIEW_EVENT, onPreview);
    return () => {
      window.removeEventListener(ADX_CONFIG_UPDATED_EVENT, onConfigUpdate);
      window.removeEventListener(ADX_PREVIEW_EVENT, onPreview);
    };
  }, []);

  const hasLiveCreative = hasBannerCreative(config);
  const isAdminScreen = activeTab === 'admin' || activeTab === 'admin_daily_test';
  const detectedDims = useMemo(
    () => detectAdDimensions(config.bannerHtmlOrScript),
    [config.bannerHtmlOrScript]
  );
  const isTallBanner = Boolean(config.bannerHtmlOrScript && detectedDims && detectedDims.height > 90);

  // Route tall creatives (e.g. 300x250) to inline footer mode so they never clip or cover mobile content;
  // route compact banners (e.g. 320x50) and GPT slots to the fixed bottom strip.
  const modeMatches = mode === 'inline' ? isTallBanner : !isTallBanner;

  const shouldRender =
    !dismissed &&
    (isPreview
      ? modeMatches || (!isTallBanner && mode === 'fixed')
      : !isAdminScreen && modeMatches && config.enabled && config.bannerEnabled && hasLiveCreative);

  // Initialize Google AdX GPT 320x50 compact banner slot if configured
  useEffect(() => {
    if (mode !== 'fixed' || !shouldRender || !config.gptBannerAdUnitPath || config.bannerHtmlOrScript) {
      return;
    }
    ensureGptScriptLoaded();

    const w = window as unknown as { googletag?: any };
    const gt = w.googletag;
    if (!gt || !gt.cmd) return;

    let slotRef: any = null;
    gt.cmd.push(() => {
      try {
        slotRef = gt
          .defineSlot(config.gptBannerAdUnitPath, [[320, 50], [300, 50]], slotDomId)
          ?.addService(gt.pubads());
        gt.pubads().enableSingleRequest();
        gt.enableServices();
        gt.display(slotDomId);
      } catch {
        // Ignore duplicate slot errors in dev mode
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
  }, [mode, shouldRender, config.gptBannerAdUnitPath, config.bannerHtmlOrScript, slotDomId]);

  if (!shouldRender) return null;

  if (mode === 'inline') {
    const adWidth = detectedDims?.width ?? 300;
    const adHeight = detectedDims?.height ?? 250;

    return (
      <div className="print:hidden w-full flex justify-center px-3 py-4">
        <div
          className="relative bg-white/95 border border-stone-200 rounded-xl shadow-xs flex flex-col items-center justify-center overflow-hidden max-w-full"
          style={{ width: `${Math.max(adWidth + 16, 316)}px` }}
        >
          <div className="w-full flex items-center justify-between px-2.5 py-1 bg-stone-50 border-b border-stone-200">
            <span className="text-[9px] font-bold uppercase tracking-wider text-stone-500">
              Advertisement
            </span>
            <button
              type="button"
              onClick={() => {
                setDismissed(true);
                setIsPreview(false);
              }}
              aria-label="Close ad"
              title="बंद करें"
              className="w-4 h-4 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-600 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          </div>
          <div
            className="flex items-center justify-center p-2 w-full overflow-hidden"
            style={{ minHeight: `${adHeight + 16}px` }}
          >
            <AdxCodeFrame
              htmlCode={config.bannerHtmlOrScript}
              width={adWidth}
              height={adHeight}
              title="Vidya Banner Advertisement"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`print:hidden fixed left-0 right-0 z-30 flex items-center justify-center px-2 pointer-events-none ${
        isAdminScreen ? 'bottom-2' : 'bottom-[52px]'
      }`}
    >
      <div className="pointer-events-auto relative w-full max-w-[360px] h-[50px] bg-white border border-gray-300 shadow-sm flex items-center justify-center overflow-hidden">
        {/* Tiny unobtrusive Ad label */}
        <span className="absolute top-0 left-0 bg-gray-100 text-gray-500 text-[8px] font-bold px-1 leading-tight uppercase z-10 border-r border-b border-gray-200">
          Ad
        </span>

        {/* Small non-disturbing Close button */}
        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            setIsPreview(false);
          }}
          aria-label="Close ad"
          title="बंद करें"
          className="absolute top-0.5 right-0.5 z-20 w-4 h-4 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center cursor-pointer border border-gray-300"
        >
          <X className="w-2.5 h-2.5" />
        </button>

        {/* Ad Content */}
        {config.bannerHtmlOrScript ? (
          <AdxCodeFrame
            htmlCode={config.bannerHtmlOrScript}
            height={48}
            title="AdX Bottom Banner"
          />
        ) : config.gptBannerAdUnitPath ? (
          <div id={slotDomId} className="w-[320px] h-[50px] flex items-center justify-center" />
        ) : (
          <div className="text-[11px] font-semibold text-gray-500 px-6 text-center truncate">
            AdX Compact Bottom Banner (320×50) — Preview Mode
          </div>
        )}
      </div>
    </div>
  );
}
