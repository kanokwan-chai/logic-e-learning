import React from 'react';

interface PixelIconProps {
  className?: string;
}

/** Cute Pixel Heart ♥ */
export function PixelHeart({ className = 'w-5 h-5' }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <path d="M2 4h3v1h1v1h4V5h1V4h3v1h1v4h-1v2h-2v2h-2v2H6v-2H4v-2H2V9H1V5h1V4z" fill="#FF6B9D" />
      <path d="M3 5h2v1H3V5zm1 1h1v1H4V6z" fill="#FFD1E3" />
      <path d="M2 3h3v1H2V3zm9 0h3v1h-3V3zM1 4h1v1H1V4zm13 0h1v1h-1V4zM0 5h1v4H0V5zm15 0h1v4h-1V5zM1 9h1v2H1V9zm13 0h1v2h-1V9zM2 11h2v2H2v-2zm10 0h2v2h-2v-2zM4 13h2v2H4v-2zm6 0h2v2h-2v-2zM6 15h4v1H6v-1zM5 4h1v1H5V4zm5 0h1v1h-1V4zM6 5h4v1H6V5z" fill="#2D2A4A" />
    </svg>
  );
}

/** Cute Pixel Star ★ */
export function PixelStar({ className = 'w-5 h-5' }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <path d="M7 1h2v3h2v2h4v2h-3v2h1v4h-2v-2H9v-1H7v1H5v2H3v-4h1V8H1V6h4V4h2V1z" fill="#FFD93D" />
      <path d="M7 2h1v3H6v2H3V6h3V4h1V2z" fill="#FFF5B8" />
      <path d="M7 0h2v1H7V0zM6 1h1v3H6V1zm3 0h1v3H9V1zM4 4h2v2H4V4zm6 0h2v2h-2V4zM0 6h4v1H0V6zm12 0h4v1h-4V6zM0 7h1v2H0V7zm15 0h1v2h-1V7zM1 8h3v1H1V8zm11 0h3v1h-3V8zM3 9h1v2H3V9zm9 0h1v2h-1V9zM2 11h1v4H2v-4zm11 0h1v4h-1v-4zM3 15h2v1H3v-1zm8 0h2v1h-2v-1zM5 13h2v2H5v-2zm4 0h2v2H9v-2zM7 12h2v1H7v-1z" fill="#2D2A4A" />
    </svg>
  );
}

/** Cute Pixel Mascot (Kawaii Logic Bot / Cat) */
export function PixelMascot({ className = 'w-10 h-10' }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      {/* Ears & Antenna */}
      <rect x="7" y="0" width="2" height="2" fill="#FFD93D" />
      <rect x="7" y="2" width="2" height="1" fill="#2D2A4A" />
      <rect x="2" y="2" width="2" height="2" fill="#2D2A4A" />
      <rect x="12" y="2" width="2" height="2" fill="#2D2A4A" />
      {/* Head Outline */}
      <rect x="3" y="3" width="10" height="1" fill="#2D2A4A" />
      <rect x="2" y="4" width="1" height="8" fill="#2D2A4A" />
      <rect x="13" y="4" width="1" height="8" fill="#2D2A4A" />
      <rect x="3" y="12" width="10" height="1" fill="#2D2A4A" />
      {/* Head Fill */}
      <rect x="3" y="4" width="10" height="8" fill="#A5B4FC" />
      {/* Screen Face */}
      <rect x="4" y="5" width="8" height="6" fill="#FFFDF7" />
      {/* Cute Eyes */}
      <rect x="5" y="7" width="2" height="2" fill="#2D2A4A" />
      <rect x="5" y="7" width="1" height="1" fill="#FFFFFF" />
      <rect x="9" y="7" width="2" height="2" fill="#2D2A4A" />
      <rect x="9" y="7" width="1" height="1" fill="#FFFFFF" />
      {/* Cute Blush */}
      <rect x="4" y="9" width="1" height="1" fill="#FF8FAB" />
      <rect x="11" y="9" width="1" height="1" fill="#FF8FAB" />
      {/* Smile */}
      <rect x="7" y="9" width="2" height="1" fill="#2D2A4A" />
      {/* Little Feet */}
      <rect x="4" y="13" width="3" height="2" fill="#2D2A4A" />
      <rect x="9" y="13" width="3" height="2" fill="#2D2A4A" />
    </svg>
  );
}

/** Cute Pixel Trophy 🏆 */
export function PixelTrophy({ className = 'w-6 h-6' }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="3" y="1" width="10" height="1" fill="#2D2A4A" />
      <rect x="4" y="2" width="8" height="6" fill="#FFD93D" />
      <rect x="5" y="2" width="2" height="4" fill="#FFF5B8" />
      <rect x="1" y="2" width="3" height="4" fill="#2D2A4A" />
      <rect x="2" y="3" width="2" height="2" fill="#FFD93D" />
      <rect x="12" y="2" width="3" height="4" fill="#2D2A4A" />
      <rect x="12" y="3" width="2" height="2" fill="#FFD93D" />
      <rect x="3" y="2" width="1" height="6" fill="#2D2A4A" />
      <rect x="12" y="2" width="1" height="6" fill="#2D2A4A" />
      <rect x="4" y="8" width="8" height="1" fill="#2D2A4A" />
      <rect x="6" y="9" width="4" height="3" fill="#F59E0B" />
      <rect x="6" y="9" width="1" height="3" fill="#2D2A4A" />
      <rect x="9" y="9" width="1" height="3" fill="#2D2A4A" />
      <rect x="4" y="12" width="8" height="2" fill="#FFD93D" />
      <rect x="3" y="12" width="10" height="1" fill="#2D2A4A" />
      <rect x="3" y="14" width="10" height="1" fill="#2D2A4A" />
    </svg>
  );
}

/** Cute Pixel Gamepad 🎮 */
export function PixelGamepad({ className = 'w-6 h-6' }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="3" y="3" width="10" height="1" fill="#2D2A4A" />
      <rect x="2" y="4" width="12" height="7" fill="#C084FC" />
      <rect x="1" y="5" width="1" height="6" fill="#2D2A4A" />
      <rect x="14" y="5" width="1" height="6" fill="#2D2A4A" />
      <rect x="2" y="4" width="1" height="1" fill="#2D2A4A" />
      <rect x="13" y="4" width="1" height="1" fill="#2D2A4A" />
      <rect x="2" y="11" width="3" height="2" fill="#C084FC" />
      <rect x="11" y="11" width="3" height="2" fill="#C084FC" />
      <rect x="1" y="11" width="1" height="2" fill="#2D2A4A" />
      <rect x="14" y="11" width="1" height="2" fill="#2D2A4A" />
      <rect x="2" y="13" width="3" height="1" fill="#2D2A4A" />
      <rect x="11" y="13" width="3" height="1" fill="#2D2A4A" />
      <rect x="5" y="11" width="6" height="1" fill="#2D2A4A" />
      {/* D-Pad */}
      <rect x="4" y="6" width="1" height="3" fill="#FFFDF7" />
      <rect x="3" y="7" width="3" height="1" fill="#FFFDF7" />
      {/* Buttons */}
      <rect x="11" y="6" width="1" height="1" fill="#FFD93D" />
      <rect x="10" y="8" width="1" height="1" fill="#FF6B9D" />
      <rect x="12" y="7" width="1" height="1" fill="#6EE7B7" />
    </svg>
  );
}

/** Cute Pixel Sparkles ✦ */
export function PixelSparkle({ className = 'w-4 h-4' }: PixelIconProps) {
  return (
    <svg viewBox="0 0 12 12" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="5" y="0" width="2" height="12" fill="#FFD93D" />
      <rect x="0" y="5" width="12" height="2" fill="#FFD93D" />
      <rect x="3" y="3" width="6" height="6" fill="#FFF5B8" />
      <rect x="5" y="5" width="2" height="2" fill="#FFFFFF" />
    </svg>
  );
}

/** Cute Pixel Padlock 🔒 */
export function PixelLock({ className = 'w-6 h-6' }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="5" y="1" width="6" height="1" fill="#2D2A4A" />
      <rect x="4" y="2" width="1" height="5" fill="#2D2A4A" />
      <rect x="11" y="2" width="1" height="5" fill="#2D2A4A" />
      <rect x="5" y="2" width="1" height="5" fill="#CBD5E1" />
      <rect x="10" y="2" width="1" height="5" fill="#94A3B8" />
      <rect x="2" y="7" width="12" height="1" fill="#2D2A4A" />
      <rect x="2" y="8" width="12" height="6" fill="#FFD93D" />
      <rect x="3" y="8" width="2" height="6" fill="#FFF5B8" />
      <rect x="2" y="7" width="1" height="8" fill="#2D2A4A" />
      <rect x="13" y="7" width="1" height="8" fill="#2D2A4A" />
      <rect x="2" y="14" width="12" height="1" fill="#2D2A4A" />
      <rect x="7" y="9" width="2" height="2" fill="#2D2A4A" />
      <rect x="7" y="11" width="2" height="2" fill="#B45309" />
    </svg>
  );
}

/** Cute Pixel Book 📖 */
export function PixelBook({ className = 'w-6 h-6' }: PixelIconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="2" y="1" width="11" height="1" fill="#2D2A4A" />
      <rect x="2" y="2" width="1" height="12" fill="#2D2A4A" />
      <rect x="13" y="2" width="1" height="12" fill="#2D2A4A" />
      <rect x="2" y="14" width="12" height="1" fill="#2D2A4A" />
      <rect x="3" y="2" width="10" height="10" fill="#60A5FA" />
      <rect x="3" y="2" width="2" height="10" fill="#3B82F6" />
      <rect x="6" y="4" width="5" height="2" fill="#FFFDF7" />
      <rect x="6" y="7" width="4" height="1" fill="#DBEAFE" />
      <rect x="3" y="12" width="10" height="2" fill="#FFFDF7" />
      <rect x="3" y="11" width="10" height="1" fill="#2D2A4A" />
      <rect x="10" y="12" width="2" height="3" fill="#FF6B9D" />
    </svg>
  );
}
