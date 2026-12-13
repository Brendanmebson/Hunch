/** A goalkeeper facing the kicker: arms wide, gloves up, knees bent. */
export const Keeper = ({ className }: { readonly className?: string }) => (
  <svg viewBox="0 0 120 150" className={className} aria-hidden="true">
    {/* Legs, socks and boots */}
    <path
      d="M50 98 40 120 39 138M70 98 80 120 81 138"
      fill="none"
      stroke="#c58a62"
      strokeWidth="11"
      strokeLinecap="round"
    />
    <path d="M40 122 39 138M80 122 81 138" stroke="#f2f2ec" strokeWidth="12" strokeLinecap="round" />
    <path d="M42 139H29Q27 147 35 147H45ZM78 139H91Q93 147 85 147H75Z" fill="#16161a" />
    {/* Shorts */}
    <path d="M44 82H76L81 106 66 108 60 96 54 108 39 106Z" fill="#1d2430" />
    {/* Arms */}
    <path
      d="M46 52 26 62 14 42M74 52 94 62 106 42"
      fill="none"
      stroke="#f0a81c"
      strokeWidth="12"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Jersey */}
    <path d="M45 44Q60 38 75 44L80 56 75 86H45L40 56Z" fill="#f7b52c" stroke="#8a5a06" strokeWidth="1.5" />
    <path d="M52 43Q60 52 68 43" fill="none" stroke="#1d2430" strokeWidth="3" />
    <text x="60" y="72" textAnchor="middle" fontSize="17" fontWeight="800" fill="#1d2430">
      1
    </text>
    {/* Gloves */}
    <g fill="#f4f4ef" stroke="#16161a" strokeWidth="2" strokeLinejoin="round">
      <path d="M6 40Q4 22 12 20L14 30 16 18Q22 17 21 30L25 24Q29 27 24 36L20 45Q11 48 6 40Z" />
      <path d="M114 40Q116 22 108 20L106 30 104 18Q98 17 99 30L95 24Q91 27 96 36L100 45Q109 48 114 40Z" />
    </g>
    {/* Head */}
    <path d="M55 36H65V45H55Z" fill="#b57c56" />
    <circle cx="60" cy="24" r="15" fill="#c58a62" />
    <path d="M45 22Q45 6 60 7Q76 7 75 22Q68 14 58 16Q50 17 45 22Z" fill="#17110d" />
    <circle cx="54" cy="25" r="1.8" fill="#17110d" />
    <circle cx="66" cy="25" r="1.8" fill="#17110d" />
    <path d="M55 32Q60 34 65 32" fill="none" stroke="#6d3f28" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
