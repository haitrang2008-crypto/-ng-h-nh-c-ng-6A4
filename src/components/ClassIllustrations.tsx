import React from 'react';

interface ArtProps {
  className?: string;
}

/**
 * Cohesive hand-drawn storybook SVG emblem set for Lớp 6A4.
 * Palette harmonized with the warm sunlit Vietnamese schoolyard banner:
 * Ink #1e4369 · Sky #0877d9 · Leaf #1e9e5a · Terracotta/Rose #e85d75 · Honey #f5a623 · Cream #fffdf8
 */

export const EmotionTileArt: React.FC<ArtProps> = ({ className = 'h-14 w-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Soft warm glow arcs */}
    <path
      d="M14 21l-3-2M17 14l-2-3M50 21l3-2M47 14l2-3M32 9v3.5"
      stroke="#f5a623"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Soft heart halo behind smiling face */}
    <path
      d="M32 52C32 52 12 40.2 12 27.6C12 21.4 16.9 17 22.4 17C26.3 17 29.8 19.2 32 22.4C34.2 19.2 37.7 17 41.6 17C47.1 17 52 21.4 52 27.6C52 40.2 32 52 32 52Z"
      fill="#ffdce3"
      stroke="#1e4369"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    {/* Inner warm smiling face circle */}
    <circle
      cx="32"
      cy="32"
      r="11.5"
      fill="#fff6e0"
      stroke="#1e4369"
      strokeWidth="2"
    />
    {/* Rosy cheeks */}
    <ellipse cx="25.5" cy="34.2" rx="2.4" ry="1.4" fill="#f7a0b0" />
    <ellipse cx="38.5" cy="34.2" rx="2.4" ry="1.4" fill="#f7a0b0" />
    {/* Happy eyes & smile */}
    <circle cx="27.8" cy="30.2" r="1.4" fill="#1e4369" />
    <circle cx="36.2" cy="30.2" r="1.4" fill="#1e4369" />
    <path
      d="M27.6 35.4C28.8 37.4 35.2 37.4 36.4 35.4"
      stroke="#1e4369"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Tiny coral heart highlight */}
    <path
      d="M46.5 19.5c0-1.6-1.3-2.6-2.5-2.6-.9 0-1.7.5-2 1.2-.3-.7-1.1-1.2-2-1.2-1.2 0-2.5 1-2.5 2.6 0 2.6 4.5 5 4.5 5s4.5-2.4 4.5-5Z"
      fill="#e85d75"
      stroke="#1e4369"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const ShareTileArt: React.FC<ArtProps> = ({ className = 'h-14 w-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Back speech bubble */}
    <path
      d="M24 14h24a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6h-5l-5 5v-5H24a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6Z"
      fill="#dbeeff"
      stroke="#1e4369"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path
      d="M28 22.5h15M28 27.5h10"
      stroke="#0877d9"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Foreground sealed private envelope */}
    <rect
      x="11"
      y="28"
      width="33"
      height="23"
      rx="4.5"
      fill="#ffffff"
      stroke="#1e4369"
      strokeWidth="2.1"
    />
    <path
      d="M12.5 30l15 11.2L42.5 30"
      fill="#edf5ff"
      stroke="#1e4369"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    {/* Warm wax seal heart for privacy & care */}
    <circle cx="27.5" cy="40.5" r="5.5" fill="#e85d75" stroke="#1e4369" strokeWidth="1.7" />
    <path
      d="M27.5 43s-2.6-1.5-2.6-3c0-.9.7-1.5 1.4-1.5.5 0 1 .3 1.2.8.2-.5.7-.8 1.2-.8.7 0 1.4.6 1.4 1.5 0 1.5-2.6 3-2.6 3Z"
      fill="#fffdf8"
    />
    {/* Tiny private lock indicator on bottom-right corner */}
    <rect
      x="43"
      y="43"
      width="10"
      height="8"
      rx="2"
      fill="#f8d27a"
      stroke="#1e4369"
      strokeWidth="1.7"
    />
    <path
      d="M45.5 43v-2a2.5 2.5 0 0 1 5 0v2"
      stroke="#1e4369"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

export const AiTileArt: React.FC<ArtProps> = ({ className = 'h-14 w-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Sun-like suggestion rays */}
    <path
      d="M32 9v4.5M15.5 16l3.2 3.2M48.5 16l-3.2 3.2M10 31h4.5M49.5 31H54"
      stroke="#f5a623"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    {/* Bulb soft glass glow */}
    <path
      d="M32 17c-8.3 0-15 6.4-15 14.3 0 5 2.7 9.4 6.8 11.9.8.5 1.2 1.4 1.2 2.3V47h14v-1.5c0-.9.4-1.8 1.2-2.3 4.1-2.5 6.8-6.9 6.8-11.9C47 23.4 40.3 17 32 17Z"
      fill="#fff2c2"
      stroke="#1e4369"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    {/* Highlight arc inside bulb */}
    <path
      d="M23.5 28.5a9.2 9.2 0 0 1 6.5-6.2"
      stroke="#ffffff"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Filament spark */}
    <path
      d="M32 39V32M28.5 32.5c1-1.8 2.2-1.8 3.5 0 1.3-1.8 2.5-1.8 3.5 0"
      stroke="#e08b10"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Bulb base */}
    <rect
      x="24.5"
      y="46.5"
      width="15"
      height="7"
      rx="2.5"
      fill="#d8e7f7"
      stroke="#1e4369"
      strokeWidth="2"
    />
    <path
      d="M27.5 53.5h9v1.5a3 3 0 0 1-3 3h-3a3 3 0 0 1-3-3v-1.5Z"
      fill="#9ab8d8"
      stroke="#1e4369"
      strokeWidth="1.9"
    />
    {/* Crisp lavender sparkle star */}
    <path
      d="M49 39l1.2 3.2L53.5 43.5l-3.3 1.2L49 48l-1.2-3.3-3.3-1.2 3.3-1.3L49 39Z"
      fill="#7a5cf0"
      stroke="#1e4369"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const KudosTileArt: React.FC<ArtProps> = ({ className = 'h-14 w-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Ribbon tails */}
    <path
      d="M25 38l-6 17 7-3.5 4 4.5 3-16"
      fill="#f48b9c"
      stroke="#1e4369"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M39 38l6 17-7-3.5-4 4.5-3-16"
      fill="#e85d75"
      stroke="#1e4369"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Scalloped badge circle */}
    <circle
      cx="32"
      cy="26.5"
      r="16.5"
      fill="#ffe2a3"
      stroke="#1e4369"
      strokeWidth="2.1"
    />
    <circle
      cx="32"
      cy="26.5"
      r="12"
      fill="#fff8e3"
      stroke="#e09a24"
      strokeWidth="1.6"
    />
    {/* Central shining star */}
    <path
      d="M32 18.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8L32 18.2Z"
      fill="#f5a623"
      stroke="#1e4369"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    {/* Tiny celebration sparkles */}
    <path
      d="M12.5 17l.9 2.2 2.1.8-2.1.9-.9 2.1-.8-2.1-2.2-.9 2.2-.8.8-2.2ZM51 16l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8.8-1.9Z"
      fill="#0877d9"
    />
  </svg>
);

export const SkillsTileArt: React.FC<ArtProps> = ({ className = 'h-14 w-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Soft sky-mint backdrop circle */}
    <circle cx="32" cy="32" r="20" fill="#dff5ea" />
    {/* Gentle breathing wind ribbons */}
    <path
      d="M11 26h26c4.2 0 7.2-2.7 7.2-6.2 0-3.3-2.6-5.8-5.9-5.8-2.6 0-4.6 1.5-5.3 3.7"
      stroke="#0d7a4f"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M9 34h36c4.5 0 7.8 2.8 7.8 6.5 0 3.5-2.8 6.2-6.2 6.2-2.7 0-4.9-1.7-5.6-4"
      stroke="#0877d9"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M15 42h16c3.2 0 5.5 2 5.5 4.8 0 2.5-2 4.4-4.5 4.4-1.8 0-3.2-1-3.8-2.4"
      stroke="#1e4369"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    {/* Fresh green leaf floating peacefully on the breeze */}
    <path
      d="M19.5 14.5c5.8-.5 10.5 2.5 10.2 8-5.8.6-10.4-2.3-10.2-8Z"
      fill="#43c47b"
      stroke="#1e4369"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M21 16l6.5 4.5"
      stroke="#1e4369"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Floating calm dots */}
    <circle cx="49" cy="24" r="2.2" fill="#8ad8b0" />
    <circle cx="14" cy="49" r="2" fill="#9fd3f7" />
  </svg>
);

export const SafetyTileArt: React.FC<ArtProps> = ({ className = 'h-14 w-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Decorative small school-green leaves beside shield */}
    <path
      d="M13 43c-3.5-2.8-3.8-7.2-1.4-9.8 3.6 2 5.2 5.8 3.7 9.6-.5 1.1-1.4 1-2.3.2Z"
      fill="#7ad3a4"
      stroke="#1e4369"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M51 43c3.5-2.8 3.8-7.2 1.4-9.8-3.6 2-5.2 5.8-3.7 9.6.5 1.1 1.4 1 2.3.2Z"
      fill="#7ad3a4"
      stroke="#1e4369"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    {/* Outer protective shield */}
    <path
      d="M32 10L15 16.8v14.8c0 11 7.2 18.5 17 22.4 9.8-3.9 17-11.4 17-22.4V16.8L32 10Z"
      fill="#cfe6ff"
      stroke="#1e4369"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Inner crisp shield panel */}
    <path
      d="M32 15.8L20 20.6v10.8c0 8.1 5 13.7 12 16.8 7-3.1 12-8.7 12-16.8V20.6L32 15.8Z"
      fill="#ffffff"
      stroke="#0877d9"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    {/* Warm reassuring heart + checkmark */}
    <path
      d="M32 39.2s-8.2-4.7-8.2-10c0-3 2.4-5.2 5-5.2 1.6 0 2.7.9 3.2 2 .5-1.1 1.6-2 3.2-2 2.6 0 5 2.2 5 5.2 0 5.3-8.2 10-8.2 10Z"
      fill="#ffdce3"
      stroke="#1e4369"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M28.6 31.3l2.3 2.3 4.8-4.8"
      stroke="#0d7a4f"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* Small cohesive illustrations for ClassEmotionTree 3 KPI stats */

export const TreeLeafBadgeArt: React.FC<ArtProps> = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="#e6f7ee" />
    {/* Main vibrant green leaf */}
    <path
      d="M11 29c1.2-11.2 8-17.2 18.5-17.8-.6 10.6-6.7 17.1-18.5 17.8Z"
      fill="#3cc277"
      stroke="#1e4369"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M11 29l11.5-11.5M18 22l4.2 1.3M16 24l-1.2-4.2"
      stroke="#1e4369"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Tiny secondary sprout leaf */}
    <path
      d="M11 29c-2.5-3.2-2.2-6.8.5-9.2 2.5 2 3.2 5.2 1.2 8.8"
      fill="#8fe0ad"
      stroke="#1e4369"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const TreeFlowerBadgeArt: React.FC<ArtProps> = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="#fff0f4" />
    {/* Five warm rose petals */}
    <circle cx="20" cy="12.5" r="4.8" fill="#f78da7" stroke="#1e4369" strokeWidth="1.5" />
    <circle cx="27" cy="17.6" r="4.8" fill="#f78da7" stroke="#1e4369" strokeWidth="1.5" />
    <circle cx="24.4" cy="26" r="4.8" fill="#f47292" stroke="#1e4369" strokeWidth="1.5" />
    <circle cx="15.6" cy="26" r="4.8" fill="#f47292" stroke="#1e4369" strokeWidth="1.5" />
    <circle cx="13" cy="17.6" r="4.8" fill="#f78da7" stroke="#1e4369" strokeWidth="1.5" />
    {/* Sunlit yellow center */}
    <circle cx="20" cy="20" r="4.5" fill="#ffd966" stroke="#1e4369" strokeWidth="1.5" />
    <circle cx="18.8" cy="18.8" r="1.2" fill="#fffdf8" />
  </svg>
);

export const TreeSkillBadgeArt: React.FC<ArtProps> = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="#eaf3ff" />
    {/* Calm radiating breeze + star */}
    <path
      d="M11 22h14c2.6 0 4.2-1.6 4.2-3.7 0-2-1.5-3.4-3.4-3.4-1.4 0-2.5.8-3 2"
      stroke="#0877d9"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M13 27h10.5c2 0 3.2 1.2 3.2 2.8 0 1.5-1.2 2.6-2.7 2.6-1 0-1.9-.6-2.2-1.4"
      stroke="#1e4369"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    {/* Crisp warm star above */}
    <path
      d="M18.5 8.5l1.3 2.8 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4 1.3-2.8Z"
      fill="#f5a623"
      stroke="#1e4369"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);
