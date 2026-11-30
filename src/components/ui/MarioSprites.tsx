'use client';

import React, { useState, useEffect } from 'react';
import {
  playCoinSound,
  toggleMarioBGM,
  toggleSfxMute,
  isBgmPlaying,
  isSfxMuted,
  initMarioAudioSettings,
} from '@/lib/sound/marioSound';

/** Interactive Golden [ ? ] Question Block that bounces & pops a coin on click! */
export function QuestionBlock({
  onCoin,
  size = 'md',
  label = '?',
  used = false,
}: {
  onCoin?: () => void;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  used?: boolean;
}) {
  const [bumping, setBumping] = useState(false);
  const [popCoin, setPopCoin] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-9 h-9 text-base'
      : size === 'lg'
        ? 'w-14 h-14 text-2xl'
        : 'w-11 h-11 text-xl';

  const handleClick = () => {
    playCoinSound();
    setBumping(true);
    setPopCoin(true);
    onCoin?.();
    setTimeout(() => setBumping(false), 180);
    setTimeout(() => setPopCoin(false), 550);
  };

  return (
    <div className="relative inline-flex items-center justify-center select-none">
      {/* Popping Coin Animation */}
      {popCoin && (
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center animate-bounce">
          <MarioCoin className="w-6 h-6" />
          <span className="font-arcade text-[9px] text-[#FFD93D] drop-shadow-[1px_1px_0px_#000]">+100</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        title="กดโหม่งบล็อก [?] เพื่อเก็บเหรียญ!"
        className={`${dims} relative border-[3px] border-black font-arcade font-bold flex items-center justify-center cursor-pointer transition-transform ${
          bumping ? '-translate-y-3' : 'hover:-translate-y-0.5'
        } ${
          used
            ? 'bg-[#B87C38] text-[#4A2E0B] shadow-[inset_-3px_-3px_0px_#7A4E1D,inset_3px_3px_0px_#DDA462,3px_3px_0px_#000]'
            : 'bg-[#F8B800] text-[#FFFDF0] shadow-[inset_-4px_-4px_0px_#C87000,inset_4px_4px_0px_#FFE878,3px_3px_0px_#000]'
        }`}
      >
        {/* 4 Corner Rivets */}
        <span className="absolute top-1 left-1 w-1 h-1 bg-black/75" />
        <span className="absolute top-1 right-1 w-1 h-1 bg-black/75" />
        <span className="absolute bottom-1 left-1 w-1 h-1 bg-black/75" />
        <span className="absolute bottom-1 right-1 w-1 h-1 bg-black/75" />
        <span className="drop-shadow-[2px_2px_0px_#6B3400] leading-none">{used ? '✓' : label}</span>
      </button>
    </div>
  );
}

/** Classic Mario Terracotta Brick Block */
export function BrickBlock({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  return (
    <div
      className={`${dims} border-[3px] border-black bg-[#C84C0C] shadow-[inset_0_3px_0_#FCA044,3px_3px_0_#000] relative overflow-hidden shrink-0`}
    >
      <div className="absolute inset-x-0 top-1/2 h-[3px] bg-black -translate-y-1/2" />
      <div className="absolute top-0 bottom-1/2 left-1/2 w-[3px] bg-black" />
      <div className="absolute top-1/2 bottom-0 left-1/4 w-[3px] bg-black" />
      <div className="absolute top-1/2 bottom-0 right-1/4 w-[3px] bg-black" />
    </div>
  );
}

/** Iconic Super Mario Green Warp Pipe SVG */
export function MarioPipe({ className = 'w-12 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 18" fill="none" className={className} shapeRendering="crispEdges">
      {/* Top Rim Outline */}
      <rect x="0" y="0" width="16" height="7" fill="#000000" />
      <rect x="1" y="1" width="14" height="5" fill="#00A800" />
      <rect x="2" y="1" width="3" height="5" fill="#80D010" />
      <rect x="6" y="1" width="1" height="5" fill="#80D010" />
      <rect x="12" y="1" width="3" height="5" fill="#005800" />
      {/* Lower Pipe Body */}
      <rect x="2" y="7" width="12" height="11" fill="#000000" />
      <rect x="3" y="7" width="10" height="11" fill="#00A800" />
      <rect x="4" y="7" width="2" height="11" fill="#80D010" />
      <rect x="7" y="7" width="1" height="11" fill="#80D010" />
      <rect x="11" y="7" width="2" height="11" fill="#005800" />
    </svg>
  );
}

/** Classic Super Mushroom 🍄 */
export function SuperMushroom({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      {/* Outline */}
      <path d="M5 1h6v1h2v1h1v2h1v5h-2v4h-2v1H5v-1H3v-4H1V5h1V3h1V2h2V1z" fill="#000000" />
      {/* Red Cap */}
      <path d="M5 2h6v1h2v2h1v4H2V5h1V3h2V2z" fill="#E52521" />
      {/* White Spots */}
      <rect x="6" y="3" width="4" height="3" fill="#FFFFFF" />
      <rect x="2" y="5" width="2" height="3" fill="#FFFFFF" />
      <rect x="12" y="5" width="2" height="3" fill="#FFFFFF" />
      {/* Face Stem */}
      <rect x="4" y="10" width="8" height="4" fill="#FFD8A8" />
      {/* Cute Eyes */}
      <rect x="6" y="11" width="1" height="2" fill="#000000" />
      <rect x="9" y="11" width="1" height="2" fill="#000000" />
    </svg>
  );
}

/** Classic Super Star ⭐ (Starman with cute vertical eyes) */
export function MarioStar({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      <path d="M7 0h2v3h2v2h5v2h-3v3h1v5h-3v-2H9v-1H7v1H5v2H2v-5h1V7H0V5h5V3h2V0z" fill="#000000" />
      <path d="M7 1h2v3h2v2h3v1h-2v3h1v4h-2v-2H9v-1H7v1H5v2H3v-4h1V7H2V6h3V4h2V1z" fill="#F8B800" />
      <rect x="7" y="2" width="1" height="3" fill="#FFF59D" />
      <rect x="6" y="6" width="1" height="3" fill="#000000" />
      <rect x="9" y="6" width="1" height="3" fill="#000000" />
    </svg>
  );
}

/** Classic Golden Mario Coin 🪙 */
export function MarioCoin({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 14" fill="none" className={className} shapeRendering="crispEdges">
      <path d="M4 0h4v1h2v2h1v8h-1v2H8v1H4v-1H2v-2H1V3h1V1h2V0z" fill="#000000" />
      <path d="M4 1h4v1h2v2h1v6h-1v2H8v1H4v-1H2v-2H1V4h1V2h2V1z" fill="#F8B800" />
      <rect x="3" y="2" width="2" height="10" fill="#FFF59D" />
      <rect x="5" y="3" width="2" height="8" fill="#C87000" />
    </svg>
  );
}

/** Fluffy Mario Pixel Cloud ☁️ */
export function MarioCloud({ className = 'w-24 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 16" fill="none" className={className} shapeRendering="crispEdges">
      <path d="M10 2h6v2h6v2h5v2h3v5h-2v2H4v-2H2V8h3V5h5V2z" fill="#000000" />
      <path d="M10 3h6v2h6v2h5v5H4V8h3V6h3V3z" fill="#FFFFFF" />
      <rect x="4" y="11" width="23" height="2" fill="#B3E5FC" />
      {/* Cute Cloud Eyes */}
      <rect x="12" y="6" width="1" height="3" fill="#000000" />
      <rect x="16" y="6" width="1" height="3" fill="#000000" />
    </svg>
  );
}

/** Cute Red-Capped Plumber Hero Character */
export function MarioHero({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
      {/* Red Cap */}
      <rect x="4" y="1" width="7" height="2" fill="#E52521" />
      <rect x="3" y="3" width="10" height="1" fill="#E52521" />
      <rect x="6" y="1" width="2" height="2" fill="#FFFFFF" />
      {/* Hair & Face */}
      <rect x="3" y="4" width="3" height="3" fill="#6B3400" />
      <rect x="6" y="4" width="6" height="4" fill="#FDB87D" />
      <rect x="9" y="4" width="1" height="2" fill="#000000" />
      <rect x="12" y="5" width="2" height="1" fill="#FDB87D" />
      <rect x="9" y="6" width="4" height="1" fill="#6B3400" />
      {/* Red Shirt & Blue Overalls */}
      <rect x="3" y="8" width="10" height="3" fill="#E52521" />
      <rect x="5" y="8" width="6" height="5" fill="#2563EB" />
      <rect x="6" y="10" width="1" height="1" fill="#F8B800" />
      <rect x="9" y="10" width="1" height="1" fill="#F8B800" />
      {/* Hands */}
      <rect x="2" y="9" width="2" height="2" fill="#FFFFFF" />
      <rect x="12" y="9" width="2" height="2" fill="#FFFFFF" />
      {/* Brown Boots */}
      <rect x="3" y="13" width="4" height="2" fill="#6B3400" />
      <rect x="9" y="13" width="4" height="2" fill="#6B3400" />
    </svg>
  );
}

/** Cute Pixel Brick Castle 🏰 for Final Boss / Stage 5 */
export function MarioCastle({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} shapeRendering="crispEdges">
      <rect x="4" y="2" width="2" height="3" fill="#C84C0C" stroke="#000" strokeWidth="0.5" />
      <rect x="9" y="2" width="2" height="3" fill="#C84C0C" stroke="#000" strokeWidth="0.5" />
      <rect x="14" y="2" width="2" height="3" fill="#C84C0C" stroke="#000" strokeWidth="0.5" />
      <rect x="4" y="5" width="12" height="5" fill="#C84C0C" />
      <rect x="2" y="8" width="2" height="3" fill="#C84C0C" />
      <rect x="16" y="8" width="2" height="3" fill="#C84C0C" />
      <rect x="2" y="10" width="16" height="9" fill="#C84C0C" />
      {/* Black Windows & Arch Door */}
      <rect x="7" y="6" width="2" height="2" fill="#000000" />
      <rect x="11" y="6" width="2" height="2" fill="#000000" />
      <rect x="7" y="13" width="6" height="6" fill="#000000" />
      <rect x="8" y="12" width="4" height="1" fill="#000000" />
      {/* Castle Outline */}
      <rect x="2" y="19" width="16" height="1" fill="#000000" />
    </svg>
  );
}

/** Top Super Mario Bros. Status HUD Bar (Sound controls live solely in top Navbar) */
export function MarioTopHUD({
  world = '1-1',
  coins = 0,
  score = 0,
  onAddCoin,
}: {
  world?: string;
  coins?: number;
  score?: number;
  onAddCoin?: () => void;
}) {
  return (
    <div className="w-full bg-slate-900/95 border-b-[3px] border-black px-4 sm:px-6 py-2.5 text-white flex flex-wrap items-center justify-between gap-3">
      {/* Left HUD Stats */}
      <div className="flex items-center gap-6 sm:gap-9 font-arcade font-bold text-xs sm:text-sm tracking-wide">
        <div>
          <div className="text-[#FFD93D] text-[11px]">SCORE</div>
          <div>{String(score).padStart(6, '0')}</div>
        </div>

        <button
          type="button"
          onClick={() => {
            playCoinSound();
            onAddCoin?.();
          }}
          className="flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          title="คลิกเก็บเหรียญ!"
        >
          <MarioCoin className="w-4 h-5" />
          <span className="text-[#FFD93D] text-sm">× {String(coins).padStart(2, '0')}</span>
        </button>

        <div>
          <div className="text-[#FFD93D] text-[11px]">WORLD</div>
          <div>{world}</div>
        </div>
      </div>

      {/* Right Status Indicator (No duplicate sound buttons) */}
      <div className="flex items-center gap-2 font-arcade font-bold text-xs text-[#80D010]">
        <MarioStar className="w-4 h-4" />
        <span>READY!</span>
      </div>
    </div>
  );
}

/** Classic Mario Grass + Cracked Brick Ground Floor Strip */
export function MarioGroundStrip() {
  return (
    <div className="w-full mt-8 select-none pointer-events-none">
      {/* Scenery above ground */}
      <div className="flex items-end justify-between px-6 sm:px-14 -mb-1">
        <div className="flex items-end gap-3">
          <MarioHero className="w-12 h-12 sm:w-14 sm:h-14" />
          <SuperMushroom className="w-8 h-8 mb-0.5 animate-bounce" />
        </div>
        <div className="flex items-end gap-6">
          <MarioPipe className="w-12 h-14 sm:w-14 sm:h-16" />
          <MarioCastle className="w-16 h-16 sm:w-20 sm:h-20 hidden sm:block" />
        </div>
      </div>

      {/* Bright Green Grass Lip */}
      <div className="w-full h-3.5 bg-[#00A800] border-t-[3px] border-b-[3px] border-black shadow-[inset_0_3px_0_#80D010]" />

      {/* Repeating Terracotta Mario Ground Bricks */}
      <div
        className="w-full h-10 border-b-[3px] border-black"
        style={{
          backgroundColor: '#C84C0C',
          backgroundImage: `
            linear-gradient(to right, #000 3px, transparent 3px),
            linear-gradient(to bottom, #FCA044 3px, transparent 3px),
            linear-gradient(to bottom, transparent 17px, #000 17px, #000 20px, transparent 20px)
          `,
          backgroundSize: '40px 40px',
        }}
      />
    </div>
  );
}
