// Professional dumbbell SVG logo
export function DumbbellLogo({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="dumbbell-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Left weight plate outer */}
      <rect x="2" y="17" width="8" height="14" rx="3" fill="url(#dumbbell-grad)" filter="url(#glow)" />
      {/* Left weight plate inner */}
      <rect x="10" y="20" width="4" height="8" rx="2" fill="url(#dumbbell-grad)" opacity="0.85" />
      {/* Bar */}
      <rect x="14" y="22" width="20" height="4" rx="2" fill="url(#dumbbell-grad)" />
      {/* Right weight plate inner */}
      <rect x="34" y="20" width="4" height="8" rx="2" fill="url(#dumbbell-grad)" opacity="0.85" />
      {/* Right weight plate outer */}
      <rect x="38" y="17" width="8" height="14" rx="3" fill="url(#dumbbell-grad)" filter="url(#glow)" />
    </svg>
  );
}

export function DumbbellLogoFull({
  size = 40,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <DumbbellLogo size={size} />
      <span
        style={{
          fontSize: size * 0.6,
          fontWeight: 700,
          letterSpacing: "-0.04em",
          background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.75) 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        FORGEFIT
      </span>
    </div>
  );
}
