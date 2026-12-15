import { useState } from 'react';

interface MittiMartLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  showTagline?: boolean;
}

function BrandMarkSvg({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Shopping Bag Handle */}
      <path
        d="M22 20V15C22 10.5817 25.5817 7 30 7H34C38.4183 7 42 10.5817 42 15V20"
        stroke="#0F766E"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Shopping Bag Body */}
      <path
        d="M14 20H50L47.5 47C47.2 50.2 44.5 52.5 41.3 52.5H22.7C19.5 52.5 16.8 50.2 16.5 47L14 20Z"
        stroke="#0F766E"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Traditional Matka (Pot) Inside Bag */}
      <path
        d="M28 27H36L35 30.5C38.5 32 40.5 35 40.5 38.8C40.5 43.8 36.8 47.5 32 47.5C27.2 47.5 23.5 43.8 23.5 38.8C23.5 35 25.5 32 29 30.5L28 27Z"
        fill="#0F766E"
      />
      {/* Pot Pattern Lines */}
      <path
        d="M26 37.5C29.5 36.2 34.5 36.2 38 37.5"
        stroke="#F59E0B"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Leaf Accent */}
      <path
        d="M43 23C49 21 54 25 54 31C48.5 32.5 43.5 29 43 23Z"
        fill="#16A34A"
      />
      {/* Bottom Base Swoosh */}
      <path
        d="M11 49C17.5 56.5 33 58.5 48 51"
        stroke="#0F766E"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function MittiMartLogo({
  size = 'md',
  showText = true,
  showTagline = false,
}: MittiMartLogoProps) {
  const [imgError, setImgError] = useState(false);

  const imgClass =
    size === 'sm' ? 'h-9 w-auto max-w-[110px]' : size === 'lg' ? 'h-20 w-auto max-w-[220px]' : 'h-12 w-auto max-w-[150px]';
  const svgClass =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-16 w-16' : 'h-10 w-10';
  const titleClass =
    size === 'sm' ? 'text-base sm:text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2 select-none">
      {!imgError ? (
        <img
          src="/images/mitti-mart-logo.png"
          alt="Mitti Mart Logo"
          onError={() => setImgError(true)}
          className={`${imgClass} shrink-0 object-contain`}
        />
      ) : (
        <BrandMarkSvg className={`${svgClass} shrink-0`} />
      )}

      {showText && imgError && (
        <div className="flex flex-col leading-none">
          <span className={`${titleClass} font-extrabold tracking-tight text-ink-900`}>
            Mitti <span className="text-brand-600">Mart</span>
          </span>
          {showTagline && (
            <span className="mt-1 hidden text-[10px] font-semibold text-ink-600 sm:block">
              Mitti Se Bazaar Tak, Hunar Ki Pehchaan!
            </span>
          )}
        </div>
      )}
    </div>
  );
}