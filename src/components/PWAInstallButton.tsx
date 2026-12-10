import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'full' }> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg font-medium transition-colors cursor-pointer ${
          variant === 'full'
            ? 'px-4 py-2.5 text-sm bg-[#581D32] text-[#FFF9F0] hover:bg-[#431425]'
            : 'px-3 py-1.5 text-xs border border-[#C9A35C] text-[#581D32] hover:bg-[#F4EBDD]'
        }`}
      >
        <Download className="w-3.5 h-3.5" />
        Install App
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg font-medium transition-colors cursor-pointer ${
          variant === 'full'
            ? 'px-4 py-2.5 text-sm border border-[#581D32] text-[#581D32] hover:bg-[#F4EBDD]'
            : 'px-3 py-1.5 text-xs border border-[#C9A35C]/70 text-[#292323] hover:bg-[#F4EBDD]'
        }`}
      >
        <Smartphone className="w-3.5 h-3.5 text-[#581D32]" />
        {isIOS ? 'Install on iPhone' : 'Install App'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Install MISS DAILY KAY App"
        >
          <div className="w-full max-w-md bg-[#FFF9F0] border border-[#C9A35C] rounded-xl p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h3 className="font-serif text-xl font-bold text-[#581D32]">
                Install MISS DAILY KAY App
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg text-[#292323]/70 hover:bg-[#F4EBDD]"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="space-y-2 text-sm text-[#292323]/85 list-decimal pl-5">
                <li>Open this website in Safari on your iPhone or iPad.</li>
                <li>Tap the <strong>Share</strong> icon in the Safari toolbar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch MISS DAILY KAY like a native app.</li>
              </ol>
            ) : (
              <div className="space-y-2 text-sm text-[#292323]/85">
                <p>
                  You can install MISS DAILY KAY directly on Android Chrome, Windows Edge/Chrome, or macOS Safari/Chrome:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Android Chrome:</strong> Open the browser menu (⋮) and tap <strong>Add to Home screen / Install app</strong>.</li>
                  <li><strong>Desktop Chrome / Edge:</strong> Click the <strong>Install</strong> icon in the address bar.</li>
                </ul>
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full py-2.5 bg-[#581D32] text-[#FFF9F0] rounded-lg text-sm font-medium hover:bg-[#431425]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
