interface MittiMartLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  showTagline?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'h-9 w-9', title: 'text-base', tag: 'text-[10px]' },
  md: { box: 'h-11 w-11', title: 'text-lg', tag: 'text-[11px]' },
  lg: { box: 'h-16 w-16', title: 'text-2xl', tag: 'text-xs' },
};

export default function MittiMartLogo({
  size = 'md',
  showText = true,
  showTagline = false,
  className = '',
}: MittiMartLogoProps) {
  const styles = SIZE_MAP[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${styles.box} shrink-0 drop-shadow-sm`}
        aria-label="MITTI MART Logo"
      >
        <defs>
          <linearGradient id="mmBgGrad" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="mmGoldGrad" x1="24" y1="14" x2="40" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="mmPotGrad" x1="20" y1="30" x2="44" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>
        </defs>

        {/* Rounded Emblem Badge */}
        <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#mmBgGrad)" />
        <rect x="4" y="4" width="56" height="56" rx="14" stroke="#5eead4" strokeOpacity="0.35" strokeWidth="1.2" />

        {/* Upper Hand (Giving Coin Downward) */}
        <path
          d="M10 13.5C14.5 11.5 20.5 11.5 25.5 13.2L30.5 15C32 15.6 32.2 17.5 30.8 18.2L26.2 19.6C24.8 20 23.3 19.8 22 19.2L18 17.4L10 19.5V13.5Z"
          fill="#f8fafc"
        />
        <path
          d="M24.2 14.4L31.4 12.6C32.7 12.3 33.7 13.5 33.2 14.7C32.8 15.5 31.8 16 30.8 16.2"
          stroke="#f8fafc"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Falling / Offered Rupee Coin */}
        <circle cx="34.5" cy="23" r="6.5" fill="url(#mmGoldGrad)" stroke="#fffbeb" strokeWidth="1.2" />
        {/* Crisp Vector Rupee Symbol */}
        <path
          d="M32 20.4H37M32 22.3H36.8M33.2 20.4C35 20.4 35.6 21.4 35.6 22.2C35.6 23.2 34.8 24 33 24H32.2L35.8 26.5"
          stroke="#0f172a"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Artisan Matka (Pot) in Lower Hand */}
        {/* Pot Rim & Neck */}
        <ellipse cx="32" cy="33.8" rx="6.2" ry="1.8" fill="#fef3c7" />
        <path d="M27.5 34.4C27.5 36.2 26.4 37.2 25.2 38.2H38.8C37.6 37.2 36.5 36.2 36.5 34.4H27.5Z" fill="#f59e0b" />
        {/* Pot Belly */}
        <path
          d="M25 38C21.6 40.4 21.4 45.6 24.8 48.2C26.8 49.7 29.3 50.3 32 50.3C34.7 50.3 37.2 49.7 39.2 48.2C42.6 45.6 42.4 40.4 39 38H25Z"
          fill="url(#mmPotGrad)"
          stroke="#ccfbf1"
          strokeWidth="1"
        />
        {/* Decorative Gold Band on Matka */}
        <path
          d="M23.5 43.2C26.4 44.3 37.6 44.3 40.5 43.2"
          stroke="#fde047"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="2 2.2"
        />

        {/* Lower Hand (Cradling the Matka & Receiving) */}
        <path
          d="M14 48.5C17.2 46.8 20.2 47.4 23.6 49.4C26.7 51.2 30.8 51.8 35.2 51.2L44.2 49.6C45.8 49.3 47.2 50.3 47.3 51.8C47.4 53.1 46.5 54.3 45.1 54.7L34.4 57C29.4 58.1 24.1 57.4 19.6 55L14 52V48.5Z"
          fill="#f8fafc"
        />
        {/* Lower Hand Thumb cradling right side of matka */}
        <path
          d="M39.5 49.4L44.5 45.8C45.5 45.1 46.9 45.6 47.2 46.8C47.5 47.8 47 48.8 46 49.3L42.2 51.2"
          fill="#f8fafc"
        />
      </svg>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`${styles.title} font-extrabold tracking-tight text-ink-900`}>
            MITTI <span className="text-brand-600">MART</span>
          </span>
          {showTagline && (
            <span className={`${styles.tag} mt-0.5 font-medium text-gold-600`}>
              मिट्टी से बाज़ार तक
            </span>
          )}
        </div>
      )}
    </div>
  );
}