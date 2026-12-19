interface ShieldIllustrationProps {
  className?: string;
}

export function ShieldIllustration({ className = '' }: ShieldIllustrationProps) {
  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 360 250"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full max-w-[235px] h-auto drop-shadow-[0_18px_28px_rgba(37,99,235,0.16)]"
      >
        <defs>
          <radialGradient id="refAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#2563EB" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="refWave" x1="16" y1="60" x2="344" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="refShieldRim" x1="118" y1="26" x2="242" y2="206" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="45%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="refShieldFace" x1="130" y1="38" x2="232" y2="196" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="42%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#172554" />
          </linearGradient>
          <linearGradient id="refShieldSheen" x1="126" y1="36" x2="205" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="refLockBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="55%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id="refLockShackle" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BFDBFE" />
            <stop offset="100%" stopColor="#60A5FA" />
          </linearGradient>
        </defs>

        {/* Soft radiant glow & flowing wave ribbons */}
        <ellipse cx="180" cy="126" rx="158" ry="102" fill="url(#refAura)" />
        <path
          d="M14 148C78 96 138 112 182 96C232 78 282 88 346 140C302 182 232 206 180 202C122 198 62 178 14 148Z"
          fill="url(#refWave)"
          opacity="0.7"
        />

        {/* Delicate circuit traces & nodes */}
        <g stroke="#2563EB" strokeOpacity="0.22" strokeWidth="1.5" strokeLinecap="round">
          <path d="M40 94H86L104 112" />
          <path d="M320 98H278L258 118" />
          <path d="M62 178H102L116 164" />
          <path d="M298 176H260L246 162" />
        </g>
        <g fill="#38BDF8" fillOpacity="0.7">
          <circle cx="40" cy="94" r="3" />
          <circle cx="320" cy="98" r="3" />
          <circle cx="62" cy="178" r="2.8" />
          <circle cx="298" cy="176" r="2.8" />
        </g>
        <g fill="#2563EB" fillOpacity="0.35">
          <circle cx="86" cy="94" r="2.5" />
          <circle cx="278" cy="98" r="2.5" />
        </g>

        {/* Subtle circular orbit ring */}
        <ellipse
          cx="180"
          cy="128"
          rx="116"
          ry="84"
          stroke="#2563EB"
          strokeOpacity="0.12"
          strokeWidth="1.4"
          strokeDasharray="5 7"
        />

        {/* Ground reflection shadow */}
        <ellipse cx="180" cy="222" rx="64" ry="10" fill="#172554" fillOpacity="0.13" />

        {/* Left floating security padlock */}
        <g transform="translate(60, 108) rotate(-14)">
          <path
            d="M14 20V14C14 8 18.5 3 24.5 3C30.5 3 35 8 35 14V20"
            stroke="url(#refLockShackle)"
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
          />
          <rect
            x="6"
            y="18"
            width="37"
            height="32"
            rx="9"
            fill="url(#refLockBody)"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <circle cx="24.5" cy="31" r="3.8" fill="#172554" fillOpacity="0.6" />
          <rect x="22.8" y="33" width="3.4" height="8" rx="1.7" fill="#172554" fillOpacity="0.6" />
        </g>

        {/* Right floating security padlock */}
        <g transform="translate(258, 102) rotate(13)">
          <path
            d="M13 18V12.5C13 7 17.2 2.5 22.8 2.5C28.4 2.5 32.6 7 32.6 12.5V18"
            stroke="url(#refLockShackle)"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <rect
            x="5.5"
            y="16.5"
            width="34.5"
            height="30"
            rx="8.5"
            fill="url(#refLockBody)"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <circle cx="22.8" cy="29" r="3.5" fill="#172554" fillOpacity="0.6" />
          <rect x="21.2" y="31" width="3.2" height="7.5" rx="1.6" fill="#172554" fillOpacity="0.6" />
        </g>

        {/* Central glossy cybersecurity shield */}
        <g>
          <path
            d="M180 28C180 28 212 43 244 48C249.5 49 254 53.5 254 59V118C254 164 220.5 198.5 183 212.5C181 213.3 179 213.3 177 212.5C139.5 198.5 106 164 106 118V59C106 53.5 110.5 49 116 48C148 43 180 28 180 28Z"
            fill="url(#refShieldRim)"
          />
          <path
            d="M180 39C180 39 208 52 236 56.5C240.2 57.2 243.5 60.7 243.5 65V117C243.5 157.5 214.5 188.5 181.5 201C180.5 201.4 179.5 201.4 178.5 201C145.5 188.5 116.5 157.5 116.5 117V65C116.5 60.7 119.8 57.2 124 56.5C152 52 180 39 180 39Z"
            fill="url(#refShieldFace)"
          />
          {/* Subtle glass highlight */}
          <path
            d="M180 41C180 41 204 52 229 56C197 82 162 110 123 138C118 130 118 122 118 115.5V65.5C118 61.2 121.3 57.7 125.5 57C152.5 52.5 180 41 180 41Z"
            fill="url(#refShieldSheen)"
          />
          {/* Crisp white checkmark */}
          <path
            d="M153 121L172 140L210 98"
            stroke="#FFFFFF"
            strokeWidth="15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Subtle top highlight sparkles */}
        <path d="M254 44L261 30" stroke="#2563EB" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M268 55L281 45" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
