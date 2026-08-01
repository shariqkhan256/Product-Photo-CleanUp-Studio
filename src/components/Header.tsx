import React from 'react';
import { Sparkles, Layers, SlidersHorizontal, Image as ImageIcon, CheckCircle } from 'lucide-react';

interface HeaderProps {
  onOpenBatch: () => void;
  onOpenManualEraser: () => void;
  onLoadSample: () => void;
  hasPhoto: boolean;
  isProcessing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenBatch,
  onOpenManualEraser,
  onLoadSample,
  hasPhoto,
  isProcessing,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#121212]/10 bg-[#F4F1EE]/95 backdrop-blur-md px-6 py-4 text-[#121212]">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* Brand Logo & Editorial Title */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="font-serif text-2xl font-bold tracking-tighter text-[#121212]">
              STUDIO ALPHA
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 border border-[#121212]/20 text-[#121212]/70 bg-white/60">
              CleanUp AI
            </span>
          </div>
          <p className="text-xs italic text-[#121212]/60 hidden lg:block border-l border-[#121212]/15 pl-4 py-0.5 font-serif">
            "Natural language photo refining & backdrop synthesis"
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {!hasPhoto && (
            <button
              onClick={onLoadSample}
              className="inline-flex items-center gap-2 border border-[#121212] bg-white px-4 py-2 text-xs uppercase tracking-widest font-bold text-[#121212] hover:bg-[#121212] hover:text-white transition-colors shadow-sm"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Try Sample Photo
            </button>
          )}

          {hasPhoto && (
            <button
              onClick={onOpenManualEraser}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 border border-[#121212]/30 bg-white px-4 py-2 text-xs uppercase tracking-widest font-bold text-[#121212] hover:border-[#121212] hover:bg-neutral-100 transition-colors disabled:opacity-40"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Manual Touch-Up
            </button>
          )}

          <button
            onClick={onOpenBatch}
            className="inline-flex items-center gap-2 bg-[#121212] px-5 py-2 text-xs uppercase tracking-widest font-bold text-white hover:bg-neutral-800 transition-colors shadow-sm"
          >
            <Layers className="h-3.5 w-3.5" />
            Batch Studio
          </button>

          {/* AI Ready Status */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 text-[10px] uppercase tracking-widest font-bold border border-[#121212]/15 bg-white/80 text-[#121212]/80">
            <CheckCircle className="h-3 w-3 text-emerald-700" />
            <span>AI Ready</span>
          </div>
        </div>
      </div>
    </header>
  );
};
