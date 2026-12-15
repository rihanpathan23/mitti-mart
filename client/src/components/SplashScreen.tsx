import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish?: () => void;
}

const SPLASH_SESSION_KEY = 'mitti_mart_splash_shown';

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem(SPLASH_SESSION_KEY);
    } catch {
      return true;
    }
  });
  const [exiting, setExiting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!visible) {
      onFinish?.();
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 1650);

    const doneTimer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
      } catch {
        // ignore storage errors
      }
      setVisible(false);
      onFinish?.();
    }, 2100);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [visible, onFinish]);

  if (!visible) return null;

  return (
    <div
      aria-label="MITTI MART Loading"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#042f2e] via-[#0f766e] to-[#064e3b] px-6 transition-all duration-500 ${
        exiting ? 'pointer-events-none scale-105 opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      <style>{`
        @keyframes mittiLogoReveal {
          0% {
            opacity: 0;
            transform: scale(0.72) translateY(18px);
          }
          55% {
            opacity: 1;
            transform: scale(1.04) translateY(-3px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes mittiGlowPulse {
          0%, 100% {
            transform: scale(0.95);
            opacity: 0.45;
          }
          50% {
            transform: scale(1.12);
            opacity: 0.8;
          }
        }
        @keyframes mittiShimmerSweep {
          0% {
            transform: translateX(-140%) skewX(-20deg);
          }
          100% {
            transform: translateX(220%) skewX(-20deg);
          }
        }
        @keyframes mittiTaglineUp {
          0% {
            opacity: 0;
            transform: translateY(14px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes mittiProgressFill {
          0% {
            width: 0%;
          }
          100% {
            width: 100%;
          }
        }
      `}</style>

      {/* Ambient radial gold/teal glow */}
      <div
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-gold-500/25 blur-3xl"
        style={{ animation: 'mittiGlowPulse 2.2s ease-in-out infinite' }}
      />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-500/15 blur-3xl" />

      {/* Center Logo Card with Shimmer */}
      <div
        className="relative flex flex-col items-center"
        style={{ animation: 'mittiLogoReveal 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
      >
        <div className="relative overflow-hidden rounded-3xl border border-white/25 bg-white/95 px-8 py-6 shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-md sm:px-10 sm:py-7">
          {/* Glossy shimmer sweep */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/75 to-transparent"
            style={{ animation: 'mittiShimmerSweep 1.3s ease-in-out 0.45s 1 forwards' }}
          />

          {!imgFailed ? (
            <img
              src="/mitti-mart-logo.png"
              alt="MITTI MART"
              onError={() => setImgFailed(true)}
              className="relative z-10 h-16 w-auto object-contain sm:h-20"
            />
          ) : (
            <div className="relative z-10 flex items-center gap-3">
              <span className="text-4xl">🏺</span>
              <span className="text-3xl font-black tracking-tight text-[#064e3b]">
                Mitti <span className="text-[#0f766e]">Mart</span>
              </span>
            </div>
          )}
        </div>

        {/* Tagline */}
        <p
          className="mt-5 text-center text-sm font-bold tracking-wide text-gold-100 opacity-0 sm:text-base"
          style={{ animation: 'mittiTaglineUp 0.6s ease-out 0.45s forwards' }}
        >
          Mitti Se Bazaar Tak, Hunar Ki Pehchaan!
        </p>

        <p
          className="mt-1 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-100/80 opacity-0"
          style={{ animation: 'mittiTaglineUp 0.6s ease-out 0.65s forwards' }}
        >
          Vocal for Local • All-India Artisan Marketplace
        </p>

        {/* Sleek Animated Progress Line */}
        <div className="mt-6 h-1 w-44 overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-400 via-amber-300 to-emerald-300"
            style={{ animation: 'mittiProgressFill 1.55s cubic-bezier(0.4, 0, 0.2, 1) forwards' }}
          />
        </div>
      </div>
    </div>
  );
}