import { useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onFinish?: () => void;
}

const LOGO_SRC = '/images/mitti-mart-logo.png';
const TAGLINE = 'Mitti Se Bazaar Tak, Hunar Ki Pehchaan';

/* Timeline (ms) – logo load hone ke baad se count hota hai */
const EXIT_AFTER = 3200;
const DONE_AFTER = 3850;
const MAX_WAIT_FOR_IMAGE = 1500;

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  /* 1. Logo preload – animation tabhi start hogi jab image ready ho */
  useEffect(() => {
    let done = false;
    const markReady = (failed = false) => {
      if (done) return;
      done = true;
      if (failed) setImgFailed(true);
      setReady(true);
    };

    const img = new Image();
    img.onload = () => markReady();
    img.onerror = () => markReady(true);
    img.src = LOGO_SRC;

    const fallback = window.setTimeout(() => markReady(), MAX_WAIT_FOR_IMAGE);
    return () => window.clearTimeout(fallback);
  }, []);

  /* 2. Timeline + scroll lock */
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (!ready) {
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }

    const exitTimer = window.setTimeout(() => setExiting(true), EXIT_AFTER);
    const doneTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      setVisible(false);
      onFinishRef.current?.();
    }, DONE_AFTER);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [ready]);

  if (!visible) return null;

  return (
    <div
      aria-label="MITTI MART Loading"
      role="status"
      className={`fixed inset-0 z-[100] overflow-hidden transition-opacity duration-[650ms] ease-out ${
        ready ? 'mm-run' : ''
      } ${exiting ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
      style={{ background: 'linear-gradient(135deg, #032421 0%, #0a4a43 55%, #06352f 100%)' }}
    >
      <style>{`
        /* Background: dark green -> white (circle expand) */
        .mm-bg {
          position: absolute; inset: 0; background: #ffffff;
          clip-path: circle(0% at 50% 50%);
        }
        .mm-run .mm-bg { animation: mmBg 1.1s cubic-bezier(.77,0,.18,1) .1s forwards; }
        @keyframes mmBg {
          to { clip-path: circle(75% at 50% 50%); }
        }

        /* Icon part of logo */
        .mm-icon { opacity: 0; transform-origin: 16% 55%; }
        .mm-run .mm-icon { animation: mmIcon .8s cubic-bezier(.2,.9,.3,1.15) .65s forwards; }
        @keyframes mmIcon {
          0%   { opacity: 0; transform: translateY(18px) scale(.7); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        /* "Mitti Mart" text part – left to right wipe */
        .mm-word { opacity: 0; clip-path: inset(0 100% 0 31.6%); }
        .mm-run .mm-word { animation: mmWord .85s cubic-bezier(.65,0,.2,1) 1.05s forwards; }
        @keyframes mmWord {
          0%   { opacity: 1; clip-path: inset(0 100% 0 31.6%); transform: translateX(-16px); }
          100% { opacity: 1; clip-path: inset(0 0 0 31.6%);    transform: translateX(0); }
        }

        /* Tagline */
        .mm-tag { opacity: 0; }
        .mm-run .mm-tag { animation: mmTag 1s cubic-bezier(.22,1,.36,1) 1.85s forwards; }
        @keyframes mmTag {
          0%   { opacity: 0; letter-spacing: .32em; filter: blur(4px); transform: translateY(8px); }
          100% { opacity: 1; letter-spacing: .16em; filter: blur(0);   transform: translateY(0); }
        }
        .mm-rule { width: 0; }
        .mm-run .mm-rule { animation: mmRule .8s cubic-bezier(.65,0,.2,1) 2.05s forwards; }
        @keyframes mmRule { to { width: 44px; } }

        /* Bottom progress line */
        .mm-bar { width: 0; }
        .mm-run .mm-bar { animation: mmBar ${(EXIT_AFTER - 500) / 1000}s cubic-bezier(.4,0,.2,1) .5s forwards; }
        @keyframes mmBar { to { width: 100%; } }

        /* Fallback text logo (agar image na mile) */
        .mm-fb { opacity: 0; }
        .mm-run .mm-fb { animation: mmFb .8s ease-out .7s forwards; }
        @keyframes mmFb {
          0% { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        @media (prefers-reduced-motion: reduce) {
          .mm-bg, .mm-icon, .mm-word, .mm-tag, .mm-rule, .mm-bar, .mm-fb {
            animation-duration: .01s !important; animation-delay: 0s !important;
          }
        }
      `}</style>

      {/* White background reveal */}
      <div className="mm-bg" />

      {/* Content */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center px-6 transition-transform duration-[650ms] ease-out ${
          exiting ? 'scale-[1.03]' : 'scale-100'
        }`}
      >
        {!imgFailed ? (
          <div className="relative w-[min(90vw,760px)] select-none">
            {/* Layer 1 – icon (bag + matka + leaf) */}
            <img
              src={LOGO_SRC}
              alt="Mitti Mart"
              draggable={false}
              onError={() => setImgFailed(true)}
              className="mm-icon block h-auto w-full"
              style={{ clipPath: 'inset(0 67.8% 0 0)' }}
            />
            {/* Layer 2 – "Mitti Mart" text */}
            <img
              src={LOGO_SRC}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="mm-word absolute inset-0 block h-auto w-full"
            />
          </div>
        ) : (
          <div className="mm-fb flex items-center gap-3">
            <span className="text-5xl">🏺</span>
            <span className="text-5xl font-black tracking-tight text-[#064e3b]">
              Mitti <span className="text-[#0f9b7f]">Mart</span>
            </span>
          </div>
        )}

        {/* Tagline */}
        <div className="-mt-4 flex items-center justify-center gap-4 sm:-mt-8">
          <span className="mm-rule hidden h-px bg-[#b8562f] sm:block" />
          <p className="mm-tag text-center text-[11px] font-semibold uppercase text-[#0b4f47] sm:text-[13px]">
            {TAGLINE}
          </p>
          <span className="mm-rule hidden h-px bg-[#b8562f] sm:block" />
        </div>
      </div>

      {/* Bottom progress line */}
      <div className="absolute bottom-0 left-0 h-[3px] w-full bg-transparent">
        <div className="mm-bar h-full bg-gradient-to-r from-[#0f9b7f] via-[#0b4f47] to-[#b8562f]" />
      </div>
    </div>
  );
}