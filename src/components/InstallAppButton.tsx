import React, { useEffect, useState } from 'react';
import { Download, Share2, Smartphone, X } from 'lucide-react';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface Props {
  theme: 'dark' | 'light';
  compact?: boolean;
}

let pendingInstallPrompt: InstallPromptEvent | null = null;
const promptListeners = new Set<(event: InstallPromptEvent | null) => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event: Event) => {
    event.preventDefault();
    pendingInstallPrompt = event as InstallPromptEvent;
    promptListeners.forEach((listener) => listener(pendingInstallPrompt));
  });
  window.addEventListener('appinstalled', () => {
    pendingInstallPrompt = null;
    promptListeners.forEach((listener) => listener(null));
  });
}

export const InstallAppButton: React.FC<Props> = ({ theme, compact = false }) => {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(pendingInstallPrompt);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone || Boolean(window.electronAPI));

    const handlePromptChange = (event: InstallPromptEvent | null) => {
      setInstallPrompt(event);
      if (!event) setIsInstalled(true);
    };
    promptListeners.add(handlePromptChange);
    return () => {
      promptListeners.delete(handlePromptChange);
    };
  }, []);

  if (isInstalled) return null;

  const handleInstall = async () => {
    if (!installPrompt) {
      setShowInstructions(true);
      return;
    }

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') setInstallPrompt(null);
  };

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  return (
    <>
      <button
        type="button"
        onClick={handleInstall}
        aria-label="نصب اپلیکیشن هدف تو"
        title="نصب اپلیکیشن هدف تو"
        className={`flex items-center justify-center gap-2 rounded-xl border border-purple-500/25 bg-purple-500/10 text-purple-300 transition-colors hover:bg-purple-500/20 hover:text-purple-200 cursor-pointer ${
          compact ? 'w-9 h-9 shrink-0' : 'px-3 py-2 text-xs font-bold'
        } ${theme === 'light' ? 'text-purple-700 hover:text-purple-800' : ''}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        {!compact && <span>نصب اپلیکیشن</span>}
      </button>

      {showInstructions && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowInstructions(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-app-title"
            className={`w-full max-w-sm rounded-3xl border p-5 shadow-2xl ${
              theme === 'dark'
                ? 'border-white/10 bg-slate-900 text-slate-100'
                : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400">
                  <Smartphone className="h-5 w-5" />
                </span>
                <div>
                  <h2 id="install-app-title" className="font-bold">نصب هدف تو</h2>
                  <p className="mt-1 text-xs text-slate-400">افزودن برنامه به صفحه اصلی یا دسکتاپ</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                aria-label="بستن"
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-sm leading-6 text-slate-300">
                <li className={`flex gap-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}><span className="font-bold text-purple-400">۱.</span><span>در مرورگر Safari دکمه اشتراک‌گذاری <Share2 className="inline h-4 w-4 align-text-bottom" /> را بزنید.</span></li>
                <li className={`flex gap-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}><span className="font-bold text-purple-400">۲.</span><span>گزینه «افزودن به صفحه اصلی» را انتخاب کنید.</span></li>
                <li className={`flex gap-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}><span className="font-bold text-purple-400">۳.</span><span>روی «افزودن» بزنید.</span></li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm leading-6 text-slate-300">
                <li className={`flex gap-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}><span className="font-bold text-purple-400">۱.</span><span>منوی مرورگر Chrome یا Edge را باز کنید.</span></li>
                <li className={`flex gap-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}><span className="font-bold text-purple-400">۲.</span><span>«نصب برنامه» یا «افزودن به صفحه اصلی» را انتخاب کنید.</span></li>
                <li className={`flex gap-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}><span className="font-bold text-purple-400">۳.</span><span>نصب را تأیید کنید. این گزینه در اتصال امن HTTPS در دسترس است.</span></li>
              </ol>
            )}
          </section>
        </div>
      )}
    </>
  );
};
