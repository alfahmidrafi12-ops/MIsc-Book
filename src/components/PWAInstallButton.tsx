import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, MoreVertical, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { CAMPUS_LOGO_PATH } from '../types/campus';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'pill' | 'card';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'pill',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuide(false);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'card' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          className={`w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#E7F3FF] via-white to-[#E7F3FF] border border-[#1877F2]/25 hover:border-[#1877F2]/50 flex items-center justify-between gap-3 text-left transition-all shadow-2xs group ${className}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#1877F2] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <Smartphone className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[#050505] truncate">
                Install MISC Book App
              </p>
              <p className="text-[11px] text-[#65676B] truncate">
                {isInstallable
                  ? 'Tap to install for instant home-screen launch'
                  : 'Launch full-screen on Android, iPhone, or Desktop'}
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-lg bg-[#1877F2] text-white text-xs font-semibold shrink-0 whitespace-nowrap">
            Install
          </span>
        </button>
      ) : variant === 'compact' ? (
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => void handleClick()}
          aria-label="Install MISC Book App"
          title="Install App"
          className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#E7F3FF] text-[#1877F2] hover:bg-[#1877F2] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${className}`}
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Install App</span>
          <span className="sm:hidden">App</span>
        </motion.button>
      ) : (
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => void handleClick()}
          className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#1877F2]/30 bg-[#E7F3FF]/75 hover:bg-[#E7F3FF] text-[#1877F2] text-sm font-semibold transition-colors whitespace-nowrap min-h-[48px] ${className}`}
        >
          <Download className="w-4 h-4" />
          <span>Install App</span>
        </motion.button>
      )}

      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
            onClick={() => setShowGuide(false)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E6EB] shadow-2xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl overflow-hidden bg-[#003DFF] shrink-0 flex items-center justify-center shadow-xs">
                    <img
                      src={CAMPUS_LOGO_PATH}
                      alt="MISC Students Book"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover scale-[1.14]"
                    />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#050505]">
                      Install MISC Students Book
                    </h3>
                    <p className="text-xs text-[#65676B]">
                      Launch directly from your home screen in full-screen mode
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close install guide"
                  className="w-9 h-9 rounded-full hover:bg-[#F0F2F5] flex items-center justify-center text-[#65676B]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isIOS ? (
                <div className="p-4 rounded-2xl bg-[#F0F2F5] space-y-2.5 text-xs sm:text-sm text-[#050505]">
                  <p className="font-semibold flex items-center gap-2">
                    <Share className="w-4 h-4 text-[#1877F2]" />
                    Install on iPhone or iPad (Safari):
                  </p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-[#65676B]">
                    <li>
                      Tap the <strong className="text-[#050505]">Share</strong> button at the
                      bottom of Safari.
                    </li>
                    <li>
                      Scroll down and tap{' '}
                      <strong className="text-[#050505]">Add to Home Screen</strong>.
                    </li>
                    <li>
                      Tap <strong className="text-[#050505]">Add</strong> to launch MISC Book like
                      a native app.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#F0F2F5] space-y-2.5 text-xs sm:text-sm text-[#050505]">
                  <p className="font-semibold flex items-center gap-2">
                    <MoreVertical className="w-4 h-4 text-[#1877F2]" />
                    Install in Chrome / Edge / Android:
                  </p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-[#65676B]">
                    <li>
                      Open this link directly in a full browser tab (outside embedded previews).
                    </li>
                    <li>
                      Tap the browser menu (<strong className="text-[#050505]">⋮</strong>) or
                      address bar install icon.
                    </li>
                    <li>
                      Choose <strong className="text-[#050505]">Install app</strong> or{' '}
                      <strong className="text-[#050505]">Add to Home screen</strong>.
                    </li>
                  </ol>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full h-11 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold transition-colors"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-[74px] md:bottom-5 left-2.5 right-16 sm:right-auto sm:left-5 z-40 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xl">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span className="truncate">Offline Mode — Cached shell</span>
    </div>
  );
};
