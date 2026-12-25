import React, { useEffect, useState } from 'react';
import {
  Save,
  Eye,
  RotateCcw,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Copy,
  Check,
} from 'lucide-react';
import {
  AdxConfig,
  ADX_PREVIEW_EVENT,
  getInterstitialState,
  getMsUntilNextInterstitial,
  hasBannerCreative,
  hasInterstitialCreative,
  loadAdConfig,
  resetInterstitialState,
  saveAdConfig,
} from '../config/adConfig';

function formatCountdown(ms: number): string {
  if (!Number.isFinite(ms)) return 'आज की लिमिट पूरी';
  if (ms <= 0) return 'अब तैयार (Ready)';
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function AdminAdxManager() {
  const [config, setConfig] = useState<AdxConfig>(() => loadAdConfig());
  const [savedMsg, setSavedMsg] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);
  const [freqInfo, setFreqInfo] = useState(() => ({
    state: getInterstitialState(),
    remainingMs: getMsUntilNextInterstitial(loadAdConfig()),
  }));

  useEffect(() => {
    const tick = () => {
      setFreqInfo({
        state: getInterstitialState(),
        remainingMs: getMsUntilNextInterstitial(config),
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [config]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveAdConfig(config);
    setConfig(loadAdConfig());
    setSavedMsg('AdX सेटिंग्स सेव हो गई हैं।');
    setTimeout(() => setSavedMsg(''), 3500);
  };

  const handlePreview = (type: 'banner' | 'interstitial') => {
    saveAdConfig(config);
    window.dispatchEvent(new CustomEvent(ADX_PREVIEW_EVENT, { detail: { type } }));
  };

  const handleResetCounter = () => {
    resetInterstitialState();
    setFreqInfo({
      state: getInterstitialState(),
      remainingMs: getMsUntilNextInterstitial(config),
    });
    setSavedMsg('आज का टेस्ट काउंटर रीसेट कर दिया गया।');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleCopyConfigSnippet = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {}
  };

  const bannerLive = hasBannerCreative(config);
  const interstitialLive = hasInterstitialCreative(config);

  return (
    <div className="space-y-4 max-w-3xl mx-auto text-stone-900">
      <div className="bg-white border border-gray-300 p-4 space-y-1">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-gray-800" />
            <span>AdX Ads कंट्रोल पैनल (Student-Friendly Limit)</span>
          </h3>
          <span className="text-[11px] font-semibold px-2 py-0.5 border border-gray-300 bg-gray-50 text-gray-700">
            5-min Gap • Max {config.interstitialMaxPerDay}/Day
          </span>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">
          नीचे सिर्फ एक छोटा (320×50) बैनर ऐड रहेगा ताकि पढ़ाई डिस्टर्ब न हो। बड़ा ऐड हर{' '}
          <strong>{config.interstitialIntervalMinutes} मिनट</strong> के अंतराल पर और एक दिन में एक छात्र के फोन पर अधिकतम{' '}
          <strong>{config.interstitialMaxPerDay} बार</strong> ही चलेगा। प्रिंट / A4 PDF में कोई ऐड नहीं दिखेगा।
        </p>
      </div>

      {/* Live Frequency Status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="bg-white border border-gray-300 p-3">
          <div className="text-[10px] font-bold uppercase text-gray-500">आज के बड़े ऐड (This Device)</div>
          <div className="text-lg font-black text-gray-900 mt-0.5">
            {freqInfo.state.shownCount} / {config.interstitialMaxPerDay}
          </div>
          <div className="text-[11px] text-gray-600">दिनांक: {freqInfo.state.date}</div>
        </div>

        <div className="bg-white border border-gray-300 p-3">
          <div className="text-[10px] font-bold uppercase text-gray-500 flex items-center gap-1">
            <Clock className="w-3 h-3" /> अगला बड़ा ऐड कब
          </div>
          <div className="text-lg font-black text-gray-900 mt-0.5">
            {formatCountdown(freqInfo.remainingMs)}
          </div>
          <div className="text-[11px] text-gray-600">अंतराल: {config.interstitialIntervalMinutes} मिनट</div>
        </div>

        <div className="bg-white border border-gray-300 p-3 flex flex-col justify-between gap-2">
          <div className="text-[10px] font-bold uppercase text-gray-500">क्रिएटिव स्थिति</div>
          <div className="text-[11px] font-semibold text-gray-800 space-y-0.5">
            <div>बैनर: {bannerLive ? 'कोड जुड़ा है ✓' : 'कोड खाली है'}</div>
            <div>बड़ा ऐड: {interstitialLive ? 'कोड जुड़ा है ✓' : 'कोड खाली है'}</div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-gray-300 p-4 sm:p-5 space-y-5">
        {/* ON/OFF Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pb-4 border-b border-gray-200">
          <label className="flex items-center justify-between gap-2 p-2.5 border border-gray-300 cursor-pointer text-xs font-semibold">
            <span>AdX सिस्टम चालू</span>
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
              className="w-4 h-4 accent-gray-900"
            />
          </label>
          <label className="flex items-center justify-between gap-2 p-2.5 border border-gray-300 cursor-pointer text-xs font-semibold">
            <span>छोटा बैनर ऐड (Bottom)</span>
            <input
              type="checkbox"
              checked={config.bannerEnabled}
              onChange={(e) => setConfig({ ...config, bannerEnabled: e.target.checked })}
              className="w-4 h-4 accent-gray-900"
            />
          </label>
          <label className="flex items-center justify-between gap-2 p-2.5 border border-gray-300 cursor-pointer text-xs font-semibold">
            <span>बड़ा ऐड (Timed Popup)</span>
            <input
              type="checkbox"
              checked={config.interstitialEnabled}
              onChange={(e) => setConfig({ ...config, interstitialEnabled: e.target.checked })}
              className="w-4 h-4 accent-gray-900"
            />
          </label>
        </div>

        {/* Interval & Daily Cap */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 border-b border-gray-200">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-800 block">
              बड़े ऐड के बीच का अंतराल (मिनट में)
            </label>
            <input
              type="number"
              min={5}
              max={60}
              value={config.interstitialIntervalMinutes}
              onChange={(e) =>
                setConfig({ ...config, interstitialIntervalMinutes: Number(e.target.value) || 5 })
              }
              className="w-full border border-gray-300 px-3 py-2 text-xs font-bold bg-white text-gray-900"
            />
            <span className="text-[11px] text-gray-500">न्यूनतम 5 मिनट (सुझाव: 5 या 6 मिनट)</span>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-800 block">
              एक दिन में अधिकतम बड़े ऐड (प्रति फोन)
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={config.interstitialMaxPerDay}
              onChange={(e) =>
                setConfig({ ...config, interstitialMaxPerDay: Number(e.target.value) || 5 })
              }
              className="w-full border border-gray-300 px-3 py-2 text-xs font-bold bg-white text-gray-900"
            />
            <span className="text-[11px] text-gray-500">सुझाव: 4 या 5 बार प्रति दिन</span>
          </div>
        </div>

        {/* Option A: Google AdX / GPT Ad Unit Paths */}
        <div className="space-y-3 pb-4 border-b border-gray-200">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Option A: Google AdX / Ad Manager (GPT) Slot Paths
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-800 block">
                Bottom Banner Unit Path (320×50)
              </label>
              <input
                type="text"
                value={config.gptBannerAdUnitPath}
                onChange={(e) => setConfig({ ...config, gptBannerAdUnitPath: e.target.value })}
                placeholder="/123456789/vidya_bottom_banner"
                className="w-full border border-gray-300 px-3 py-2 text-xs font-mono bg-white text-gray-900"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-800 block">
                Large / Interstitial Unit Path (300×250)
              </label>
              <input
                type="text"
                value={config.gptInterstitialAdUnitPath}
                onChange={(e) => setConfig({ ...config, gptInterstitialAdUnitPath: e.target.value })}
                placeholder="/123456789/vidya_interstitial"
                className="w-full border border-gray-300 px-3 py-2 text-xs font-mono bg-white text-gray-900"
              />
            </div>
          </div>
        </div>

        {/* Option B: Custom HTML / <script> Code */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Option B: Direct AdX / HTML / &lt;script&gt; Ad Code
          </h4>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-800 block">
              Compact Bottom Banner HTML/Script Code (max height 50px)
            </label>
            <textarea
              rows={3}
              value={config.bannerHtmlOrScript}
              onChange={(e) => setConfig({ ...config, bannerHtmlOrScript: e.target.value })}
              placeholder="अपना AdX 320×50 बैनर कोड यहाँ पेस्ट करें..."
              className="w-full border border-gray-300 px-3 py-2 text-[11px] font-mono bg-white text-gray-900"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-800 block">
              Timed Large Ad (Interstitial) HTML/Script Code (300×250 / 336×280)
            </label>
            <textarea
              rows={3}
              value={config.interstitialHtmlOrScript}
              onChange={(e) => setConfig({ ...config, interstitialHtmlOrScript: e.target.value })}
              placeholder="अपना AdX बड़ा ऐड (300×250 / 336×280) कोड यहाँ पेस्ट करें..."
              className="w-full border border-gray-300 px-3 py-2 text-[11px] font-mono bg-white text-gray-900"
            />
          </div>
        </div>

        {savedMsg && (
          <div className="p-2.5 bg-gray-50 border border-gray-300 text-xs font-semibold text-gray-900 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="submit"
            className="px-4 py-2 bg-gray-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>AdX सेटिंग्स सेव करें</span>
          </button>

          <button
            type="button"
            onClick={() => handlePreview('banner')}
            className="px-3 py-2 bg-white border border-gray-400 hover:bg-gray-100 text-gray-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>छोटा बैनर Preview</span>
          </button>

          <button
            type="button"
            onClick={() => handlePreview('interstitial')}
            className="px-3 py-2 bg-white border border-gray-400 hover:bg-gray-100 text-gray-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>बड़ा ऐड Preview</span>
          </button>

          <button
            type="button"
            onClick={handleResetCounter}
            className="px-3 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Counter Reset</span>
          </button>

          <button
            type="button"
            onClick={handleCopyConfigSnippet}
            className="px-3 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            {copiedJson ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedJson ? 'कॉपी हो गया' : 'JSON कॉपी करें'}</span>
          </button>
        </div>

        <p className="text-[11px] text-gray-600 leading-relaxed bg-gray-50 border border-gray-200 p-2.5">
          <strong>सभी छात्रों के फोन पर लाइव चलाने के लिए:</strong> अपना असली AdX कोड/Slot Path इस Admin पैनल में सेव करके टेस्ट करें, फिर{' '}
          <code>src/config/adConfig.ts</code> के <code>DEFAULT_AD_CONFIG</code> में डालकर GitHub Pages पर पुश कर दें—इसके बाद बिना सर्वर के हर छात्र के फोन में वही सीमित ऐड चलेंगे।
        </p>
      </form>
    </div>
  );
}
