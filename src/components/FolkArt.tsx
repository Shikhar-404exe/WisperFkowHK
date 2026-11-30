import type { SVGProps } from 'react';

export function FolkFlowerMark({
  size = 34,
  className,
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
      className={className}
      aria-hidden="true"
    >
      {/* Stem & leaves */}
      <path d="M24 26V44" stroke="#1B6B5C" strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M23 39C16 39 12 34 12 29C17 29 22 33 23 39Z"
        fill="#4D875E"
      />
      <path
        d="M25 39C32 39 36 34 36 29C31 29 26 33 25 39Z"
        fill="#1B6B5C"
      />
      {/* Layered petals */}
      <ellipse cx="24" cy="14" rx="6.2" ry="9.5" fill="#E25B4A" />
      <ellipse
        cx="16"
        cy="17"
        rx="5.4"
        ry="8.2"
        transform="rotate(-32 16 17)"
        fill="#EA7462"
      />
      <ellipse
        cx="32"
        cy="17"
        rx="5.4"
        ry="8.2"
        transform="rotate(32 32 17)"
        fill="#D64A3B"
      />
      {/* Inner saffron center */}
      <ellipse cx="24" cy="18" rx="3.8" ry="5.8" fill="#F0B23A" />
      <circle cx="24" cy="22" r="3" fill="#1B6B5C" />
    </svg>
  );
}

export function FolkRosette({
  size = 14,
  className,
  ...props
}: { size?: number; className?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="5.5" r="3.4" fill="#E25B4A" />
      <circle cx="17.6" cy="8.8" r="3.4" fill="#EA7462" />
      <circle cx="17.6" cy="15.2" r="3.4" fill="#E25B4A" />
      <circle cx="12" cy="18.5" r="3.4" fill="#EA7462" />
      <circle cx="6.4" cy="15.2" r="3.4" fill="#E25B4A" />
      <circle cx="6.4" cy="8.8" r="3.4" fill="#EA7462" />
      <circle cx="12" cy="12" r="3.2" fill="#F0B23A" />
    </svg>
  );
}

function ScallopedRingPath(cx: number, cy: number, outerR: number, innerR: number, count: number) {
  const points: string[] = [];
  for (let i = 0; i < count; i++) {
    const a1 = (i / count) * Math.PI * 2;
    const aMid = ((i + 0.5) / count) * Math.PI * 2;
    const a2 = ((i + 1) / count) * Math.PI * 2;
    const x1 = cx + Math.cos(a1) * innerR;
    const y1 = cy + Math.sin(a1) * innerR;
    const xm = cx + Math.cos(aMid) * outerR;
    const ym = cy + Math.sin(aMid) * outerR;
    const x2 = cx + Math.cos(a2) * innerR;
    const y2 = cy + Math.sin(a2) * innerR;
    if (i === 0) {
      points.push(`M ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    }
    points.push(`Q ${xm.toFixed(1)} ${ym.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  }
  points.push('Z');
  return points.join(' ');
}

function BotanicalStem({ x, flip = false }: { x: number; flip?: boolean }) {
  const transform = flip ? `translate(${x * 2}, 0) scale(-1, 1)` : undefined;
  return (
    <g transform={transform}>
      {/* Stem */}
      <path d={`M ${x} 135 V 265`} stroke="#1B6B5C" strokeWidth="3.5" strokeLinecap="round" />
      {/* Paired paper leaves */}
      <path d={`M ${x} 245 C ${x - 28} 242 ${x - 36} 218 ${x - 26} 206 C ${x - 10} 214 ${x - 2} 228 ${x} 245 Z`} fill="#1B6B5C" />
      <path d={`M ${x} 245 C ${x + 28} 242 ${x + 36} 218 ${x + 26} 206 C ${x + 10} 214 ${x + 2} 228 ${x} 245 Z`} fill="#275D4B" />
      <path d={`M ${x} 205 C ${x - 26} 200 ${x - 32} 178 ${x - 23} 168 C ${x - 9} 176 ${x - 2} 190 ${x} 205 Z`} fill="#4D875E" />
      <path d={`M ${x} 205 C ${x + 26} 200 ${x + 32} 178 ${x + 23} 168 C ${x + 9} 176 ${x + 2} 190 ${x} 205 Z`} fill="#4D875E" />
      <path d={`M ${x} 168 C ${x - 20} 164 ${x - 24} 145 ${x - 17} 137 C ${x - 6} 144 ${x - 1} 156 ${x} 168 Z`} fill="#1B6B5C" />
      <path d={`M ${x} 168 C ${x + 20} 164 ${x + 24} 145 ${x + 17} 137 C ${x + 6} 144 ${x + 1} 156 ${x} 168 Z`} fill="#275D4B" />
      {/* Coral & marigold flower bloom */}
      <ellipse cx={x - 15} cy={112} rx="12" ry="18" transform={`rotate(-26 ${x - 15} 112)`} fill="#EA7462" />
      <ellipse cx={x + 15} cy={112} rx="12" ry="18" transform={`rotate(26 ${x + 15} 112)`} fill="#D64A3B" />
      <ellipse cx={x} cy={104} rx="13" ry="22" fill="#E25B4A" />
      <ellipse cx={x} cy={116} rx="8" ry="13" fill="#F0B23A" />
      <path d={`M ${x - 14} 129 C ${x - 8} 139 ${x + 8} 139 ${x + 14} 129 Z`} fill="#1B6B5C" />
    </g>
  );
}

export function ThaliMedallionHero({
  isListening = false,
  isAnalyzing = false,
}: {
  isListening?: boolean;
  isAnalyzing?: boolean;
}) {
  const scallopPath = ScallopedRingPath(230, 148, 128, 114, 22);

  return (
    <div className={`folk-hero-art ${isListening ? 'is-listening' : ''} ${isAnalyzing ? 'is-analyzing' : ''}`}>
      <svg
        viewBox="0 0 460 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Paper-cutout illustration of an Indian home meal inside a botanical scalloped medallion"
      >
        <defs>
          <filter id="paperShadow" x="-10%" y="-10%" width="125%" height="125%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#0B2B4C" floodOpacity="0.12" />
          </filter>
        </defs>

        {/* Flanking symmetrical folk floral stems */}
        <g filter="url(#paperShadow)">
          <BotanicalStem x={56} />
          <BotanicalStem x={404} flip />
        </g>

        {/* Central deep-navy scalloped paper medallion */}
        <g filter="url(#paperShadow)">
          <path d={scallopPath} fill="#0B2B4C" />
          <circle cx="230" cy="148" r="102" fill="#FAF2DF" />
          <circle cx="230" cy="148" r="94" stroke="#E4D7BE" strokeWidth="1.5" strokeDasharray="4 4" />
        </g>

        {/* Botanical leaves framing inside the medallion */}
        <g>
          <path d="M168 205 C146 188 142 160 156 144 C168 158 172 184 168 205 Z" fill="#4D875E" />
          <path d="M174 212 C152 210 138 192 142 174 C156 180 168 195 174 212 Z" fill="#1B6B5C" />
          <path d="M292 205 C314 188 318 160 304 144 C292 158 288 184 292 205 Z" fill="#4D875E" />
          <path d="M286 212 C308 210 322 192 318 174 C304 180 292 195 286 212 Z" fill="#1B6B5C" />
          {/* Marigold accent buds */}
          <circle cx="164" cy="126" r="11" fill="#E25B4A" />
          <circle cx="164" cy="126" r="5" fill="#F0B23A" />
          <circle cx="296" cy="126" r="11" fill="#E25B4A" />
          <circle cx="296" cy="126" r="5" fill="#F0B23A" />
        </g>

        {/* Layered Indian Thali Plate */}
        <g filter="url(#paperShadow)">
          <circle cx="230" cy="158" r="64" fill="#1B6B5C" />
          <circle cx="230" cy="158" r="56" fill="#FFFBF2" />

          {/* Stacked Golden Rotis (top-left of thali) */}
          <circle cx="206" cy="147" r="24" fill="#E8B95B" />
          <circle cx="211" cy="144" r="23" fill="#F3CA6F" />
          <circle cx="204" cy="138" r="2.2" fill="#B57528" opacity="0.65" />
          <circle cx="216" cy="149" r="2.5" fill="#B57528" opacity="0.6" />
          <circle cx="207" cy="152" r="1.8" fill="#B57528" opacity="0.55" />

          {/* Terracotta Dal Katori (top-right of thali) */}
          <circle cx="256" cy="142" r="21" fill="#0B2B4C" />
          <circle cx="256" cy="142" r="17" fill="#F0B23A" />
          {/* Tadka coral swirl + coriander leaf */}
          <path d="M249 140 C254 134 261 136 263 142" stroke="#E25B4A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M254 145 C258 140 264 142 262 148 C258 149 255 147 254 145 Z" fill="#1B6B5C" />

          {/* Sabzi / Palak Katori (bottom-center of thali) */}
          <circle cx="231" cy="184" r="19" fill="#E25B4A" />
          <circle cx="231" cy="184" r="15" fill="#4D875E" />
          <rect x="225" y="179" width="6" height="6" rx="1.5" fill="#FFFBF2" />
          <rect x="233" y="183" width="6" height="6" rx="1.5" fill="#FFFBF2" />
        </g>

        {/* Rising warm steam / voice-wave curves above the thali */}
        <g className="steam-waves">
          <path d="M214 96 C210 86 218 78 214 68" stroke="#E25B4A" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M230 90 C226 78 234 70 230 58" stroke="#1B6B5C" strokeWidth="3" strokeLinecap="round" />
          <path d="M246 96 C242 86 250 78 246 68" stroke="#F0B23A" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
