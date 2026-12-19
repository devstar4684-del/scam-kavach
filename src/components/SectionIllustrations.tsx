export function HowToIllustration() {
  return (
    <div className="shrink-0 select-none" aria-hidden="true">
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-16 h-16 sm:w-[68px] sm:h-[68px]"
      >
        <defs>
          <linearGradient id="howToBg" x1="10" y1="8" x2="86" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DBEAFE" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
          <linearGradient id="howToShield" x1="50" y1="42" x2="80" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>

        <rect x="6" y="6" width="84" height="84" rx="22" fill="url(#howToBg)" />

        {/* Stylized phone card */}
        <rect x="22" y="16" width="38" height="62" rx="8" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="2" />
        <rect x="35" y="21" width="12" height="2.5" rx="1.25" fill="#CBD5E1" />

        {/* Message lines */}
        <rect x="28" y="30" width="26" height="11" rx="4" fill="#EFF6FF" />
        <rect x="31" y="34" width="14" height="2.5" rx="1.25" fill="#93C5FD" />
        <rect x="28" y="45" width="22" height="9" rx="4" fill="#F1F5F9" />
        <rect x="31" y="48.5" width="12" height="2.2" rx="1.1" fill="#CBD5E1" />
        <rect x="28" y="59" width="26" height="9" rx="4.5" fill="#2563EB" />

        {/* Floating verification shield */}
        <path
          d="M64 40C64 40 72.5 44 80.5 45.2C82 45.4 83 46.7 83 48.2V60C83 70.5 74.8 78.2 65.2 81.6C64.4 81.9 63.6 81.9 62.8 81.6C53.2 78.2 45 70.5 45 60V48.2C45 46.7 46 45.4 47.5 45.2C55.5 44 64 40 64 40Z"
          fill="url(#howToShield)"
          stroke="#FFFFFF"
          strokeWidth="3"
        />
        <path
          d="M56.5 60.5L61.5 65.5L71.5 54.5"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function HelplineIllustration() {
  return (
    <div className="shrink-0 select-none" aria-hidden="true">
      <svg
        viewBox="0 0 88 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-12 h-12 sm:w-14 sm:h-14"
      >
        <defs>
          <linearGradient id="helpBg" x1="8" y1="8" x2="80" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE4E6" />
            <stop offset="100%" stopColor="#FECDD3" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="76" height="76" rx="20" fill="url(#helpBg)" />
        {/* Protective headset support emblem */}
        <path
          d="M27 46V43C27 33.6112 34.6112 26 44 26C53.3888 26 61 33.6112 61 43V46"
          stroke="#E11D48"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <rect x="22" y="42" width="11" height="17" rx="5.5" fill="#E11D48" />
        <rect x="55" y="42" width="11" height="17" rx="5.5" fill="#E11D48" />
        <path
          d="M60.5 57C59.5 63 54.5 66 47 66H44"
          stroke="#BE123C"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="43.5" cy="66" r="3.5" fill="#BE123C" />
        {/* Calm inner alert dot */}
        <path d="M44 37V45" stroke="#BE123C" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="44" cy="51.5" r="2.2" fill="#BE123C" />
      </svg>
    </div>
  );
}
