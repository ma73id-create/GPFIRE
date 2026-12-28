import { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md brand-tint-bg brand-text border brand-soft-border">
          Installed on this device
        </span>
      );
    }
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
      return;
    }
    setShowIOSGuide(true);
  };

  const label = isInstallable ? 'Install App' : isIOS ? 'Add to iPhone' : 'iPhone / App';

  return (
    <>
      {variant === 'card' ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md brand-bg brand-bg-hover transition-colors cursor-pointer whitespace-nowrap"
        >
          {isInstallable ? (
            <Download className="w-3.5 h-3.5" />
          ) : (
            <Smartphone className="w-3.5 h-3.5" />
          )}
          {label}
        </button>
      ) : (isInstallable || isIOS) ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label={label}
          title={isInstallable ? 'Install GPFIRE as an app' : 'Install GPFIRE on iPhone or iPad'}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold app-text app-surface-subtle border app-border-strong rounded-md app-row-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isInstallable ? (
            <Download className="w-3.5 h-3.5 brand-text" />
          ) : (
            <Smartphone className="w-3.5 h-3.5 brand-text" />
          )}
          <span className="hidden sm:inline">{label}</span>
        </button>
      ) : null}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div className="w-full max-w-sm rounded-xl app-surface border app-border p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/apple-touch-icon.png"
                  alt="GPFIRE icon"
                  className="w-10 h-10 rounded-lg border app-border shrink-0"
                />
                <div>
                  <h3 id="ios-install-title" className="text-sm font-bold app-text">
                    Install GPFIRE on iPhone / iPad
                  </h3>
                  <p className="text-[11px] app-text-muted">Works in Safari with offline access</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close installation guide"
                className="p-1 rounded-md app-text-muted hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-3 text-xs app-text-secondary">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full brand-tint-bg brand-text font-semibold flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  Open this page in <strong>Safari</strong> on your iPhone or iPad.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full brand-tint-bg brand-text font-semibold flex items-center justify-center shrink-0">
                  2
                </span>
                <span className="flex flex-wrap items-center gap-1">
                  Tap the <Share className="w-3.5 h-3.5 inline brand-text" /> <strong>Share</strong>{' '}
                  button in the Safari toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full brand-tint-bg brand-text font-semibold flex items-center justify-center shrink-0">
                  3
                </span>
                <span className="flex flex-wrap items-center gap-1">
                  Scroll down and tap <PlusSquare className="w-3.5 h-3.5 inline brand-text" />{' '}
                  <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2 text-xs font-semibold rounded-md brand-bg brand-bg-hover transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
