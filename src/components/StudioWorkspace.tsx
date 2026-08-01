import React, { useState, useRef } from 'react';
import {
  Wand2,
  Download,
  RotateCcw,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Sparkles,
  Columns,
  Split,
  RefreshCw,
  ArrowLeft,
  ChevronDown,
  FileImage,
  Check
} from 'lucide-react';
import { ImageAdjustments, ProductPhoto } from '../types';
import { exportFormattedImage } from '../utils/canvasUtils';

interface StudioWorkspaceProps {
  photo: ProductPhoto;
  isProcessing: boolean;
  onApplyInstruction: (prompt: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onResetToOriginal: () => void;
  onUploadNew: () => void;
  adjustments: ImageAdjustments;
  onInstantCutout: (bg: 'transparent' | 'white' | 'gray') => void;
}

export const StudioWorkspace: React.FC<StudioWorkspaceProps> = ({
  photo,
  isProcessing,
  onApplyInstruction,
  onUndo,
  onRedo,
  onResetToOriginal,
  onUploadNew,
  adjustments,
}) => {
  const [promptInput, setPromptInput] = useState('');
  const [viewMode, setViewMode] = useState<'slider' | 'sideBySide' | 'single'>('slider');
  const [sliderPos, setSliderPos] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'png' | 'jpg'>('png');
  const [jpgBgColor, setJpgBgColor] = useState('#FFFFFF');
  const [isExporting, setIsExporting] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const isSliderDragging = useRef(false);

  const handleExport = async (format: 'png' | 'jpg') => {
    setIsExporting(true);
    try {
      const filename = photo.filename || 'cleaned_product';
      await exportFormattedImage(photo.currentUrl, format, filename, jpgBgColor);
      setIsExportOpen(false);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleSliderMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = (x / rect.width) * 100;
    setSliderPos(percentage);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    isSliderDragging.current = true;
    handleSliderMove(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isSliderDragging.current) {
      handleSliderMove(e.clientX);
    }
  };

  const handleMouseUp = () => {
    isSliderDragging.current = false;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim() || isProcessing) return;
    onApplyInstruction(promptInput.trim());
  };

  const filterStyle = {
    filter: `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturation}%)`
  };

  const canUndo = photo.historyIndex > 0;
  const canRedo = photo.historyIndex < photo.history.length - 1;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F4F1EE] overflow-hidden relative border-r border-[#121212]/10">
      {/* Top Editorial Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between border-b border-[#121212]/10 bg-white/90 backdrop-blur-md px-6 py-3 gap-3 z-10">
        <div className="flex items-center gap-2">
          <button
            onClick={onUploadNew}
            className="px-3 py-1.5 border border-[#121212]/30 bg-white hover:border-[#121212] hover:bg-neutral-100 text-[#121212] text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> New Upload
          </button>

          <div className="h-4 w-px bg-[#121212]/20 mx-1" />

          {/* Undo / Redo */}
          <button
            onClick={onUndo}
            disabled={!canUndo || isProcessing}
            title="Undo Edit"
            className="p-2 border border-[#121212]/20 bg-white text-[#121212] hover:border-[#121212] disabled:opacity-30 transition-colors"
          >
            <Undo className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo || isProcessing}
            title="Redo Edit"
            className="p-2 border border-[#121212]/20 bg-white text-[#121212] hover:border-[#121212] disabled:opacity-30 transition-colors"
          >
            <Redo className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={onResetToOriginal}
            disabled={photo.historyIndex === 0 || isProcessing}
            title="Reset to Original"
            className="p-2 border border-[#121212]/20 bg-white text-[#121212] hover:border-[#121212] disabled:opacity-30 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* View Mode Controls */}
        <div className="flex items-center gap-1 bg-neutral-100 p-1 border border-[#121212]/15">
          <button
            onClick={() => setViewMode('slider')}
            className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              viewMode === 'slider' ? 'bg-[#121212] text-white' : 'text-[#121212]/70 hover:text-[#121212]'
            }`}
          >
            <Split className="h-3.5 w-3.5" /> Before / After
          </button>
          <button
            onClick={() => setViewMode('sideBySide')}
            className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              viewMode === 'sideBySide' ? 'bg-[#121212] text-white' : 'text-[#121212]/70 hover:text-[#121212]'
            }`}
          >
            <Columns className="h-3.5 w-3.5" /> Side-by-Side
          </button>
          <button
            onClick={() => setViewMode('single')}
            className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              viewMode === 'single' ? 'bg-[#121212] text-white' : 'text-[#121212]/70 hover:text-[#121212]'
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5" /> Cleaned Only
          </button>
        </div>

        {/* Zoom & Export */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-neutral-100 p-1 border border-[#121212]/15">
            <button
              onClick={() => setZoom(Math.max(0.5, zoom - 0.2))}
              className="p-1 text-[#121212]/70 hover:text-[#121212]"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="text-[10px] font-mono font-bold text-[#121212] px-1">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(Math.min(2.5, zoom + 0.2))}
              className="p-1 text-[#121212]/70 hover:text-[#121212]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Format Radio Selection & Download Button */}
          <div className="flex items-center gap-2">
            {/* Format Radio Group */}
            <div className="flex items-center bg-white border border-[#121212]/20 p-0.5 shadow-sm">
              <label
                className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 ${
                  exportFormat === 'png'
                    ? 'bg-[#121212] text-white'
                    : 'text-[#121212]/70 hover:text-[#121212]'
                }`}
              >
                <input
                  type="radio"
                  name="formatSelector"
                  value="png"
                  checked={exportFormat === 'png'}
                  onChange={() => setExportFormat('png')}
                  className="sr-only"
                />
                <span className={`w-2 h-2 rounded-full border ${exportFormat === 'png' ? 'bg-white border-white' : 'border-[#121212]/40'}`} />
                PNG
              </label>

              <label
                className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 ${
                  exportFormat === 'jpg'
                    ? 'bg-[#121212] text-white'
                    : 'text-[#121212]/70 hover:text-[#121212]'
                }`}
              >
                <input
                  type="radio"
                  name="formatSelector"
                  value="jpg"
                  checked={exportFormat === 'jpg'}
                  onChange={() => setExportFormat('jpg')}
                  className="sr-only"
                />
                <span className={`w-2 h-2 rounded-full border ${exportFormat === 'jpg' ? 'bg-white border-white' : 'border-[#121212]/40'}`} />
                JPG
              </label>
            </div>

            {/* Main Download Button */}
            <button
              onClick={() => handleExport(exportFormat)}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#121212] text-white font-bold text-xs uppercase tracking-widest hover:bg-neutral-800 transition-colors shadow-sm disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {isExporting ? 'Downloading...' : `Download ${exportFormat.toUpperCase()}`}
            </button>

            {/* Optional Options Dropdown Trigger */}
            <div className="relative">
              <button
                onClick={() => setIsExportOpen(!isExportOpen)}
                title="Advanced Export Options"
                className="p-1.5 bg-white border border-[#121212]/20 text-[#121212] hover:bg-neutral-100 transition-colors shadow-sm"
              >
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isExportOpen ? 'rotate-180' : ''}`} />
              </button>

              {isExportOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsExportOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-72 z-50 bg-white border border-[#121212] p-4 shadow-2xl space-y-3 text-[#121212]">
                    <div className="pb-2 border-b border-[#121212]/10 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#121212]">
                        Export Preferences
                      </span>
                    </div>

                    {/* JPG Background Color Options */}
                    {exportFormat === 'jpg' && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#121212]/60 block">
                          JPG Background Color Fill:
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { name: 'Pure White', color: '#FFFFFF' },
                            { name: 'Studio Cream', color: '#F4F1EE' },
                            { name: 'Dark Luxury', color: '#121212' },
                          ].map((bg) => (
                            <button
                              key={bg.color}
                              type="button"
                              onClick={() => setJpgBgColor(bg.color)}
                              className={`p-1.5 text-[9px] font-bold uppercase border transition-all text-center flex flex-col items-center gap-1 ${
                                jpgBgColor === bg.color
                                  ? 'border-[#121212] bg-[#F4F1EE]'
                                  : 'border-[#121212]/15 bg-white hover:border-[#121212]/50'
                              }`}
                            >
                              <span
                                className="h-2.5 w-full border border-[#121212]/20 shadow-inner"
                                style={{ backgroundColor: bg.color }}
                              />
                              <span className="truncate text-[#121212]">{bg.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {exportFormat === 'png' && (
                      <p className="text-[11px] font-serif italic text-[#121212]/70 leading-relaxed">
                        PNG format maintains 100% transparent background alpha channel, ideal for web graphics, overlays, and catalog renders.
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => handleExport(exportFormat)}
                      className="w-full py-2 bg-[#121212] hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-colors disabled:opacity-40"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Save {exportFormat.toUpperCase()}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Editorial Stage Viewport */}
      <div
        className="flex-1 flex items-center justify-center p-6 overflow-hidden relative bg-[#F4F1EE]"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* Subtle Editorial Grid Pattern Background */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '20px 20px' }}
        />

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="absolute inset-0 z-30 bg-[#F4F1EE]/85 backdrop-blur-sm flex flex-col items-center justify-center space-y-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-2 border-[#121212]/20 border-t-[#121212] animate-spin" />
              <Sparkles className="h-6 w-6 text-[#121212] absolute inset-0 m-auto animate-pulse" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-serif font-bold text-[#121212]">Refining Product Frame...</p>
              <p className="text-xs italic text-[#121212]/60 font-serif">Applying generative studio light and background synthesis</p>
            </div>
          </div>
        )}

        {/* View Mode 1: Interactive Before/After Comparison Slider */}
        {viewMode === 'slider' && (
          <div
            ref={containerRef}
            onMouseDown={handleMouseDown}
            style={{ transform: `scale(${zoom})` }}
            className="relative max-w-3xl max-h-[68vh] w-full h-full flex items-center justify-center select-none cursor-ew-resize transition-transform duration-100"
          >
            <div className="relative max-h-full max-w-full overflow-hidden border border-[#121212]/20 shadow-2xl bg-white p-2">
              {/* After Image (Edited) */}
              <img
                src={photo.currentUrl}
                alt="Edited product"
                style={filterStyle}
                referrerPolicy="no-referrer"
                className="max-h-[62vh] w-auto object-contain block mx-auto bg-[#F9F9F9]"
              />

              {/* Before Image (Original) overlaid with clipPath */}
              <div
                style={{
                  clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)`,
                }}
                className="absolute inset-0 p-2"
              >
                <img
                  src={photo.originalUrl}
                  alt="Original product"
                  referrerPolicy="no-referrer"
                  className="max-h-[62vh] w-auto object-contain block mx-auto bg-[#F9F9F9]"
                />
              </div>

              {/* Slider Line Divider */}
              <div
                style={{ left: `${sliderPos}%` }}
                className="absolute top-0 bottom-0 w-0.5 bg-[#121212] z-20 pointer-events-none"
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-8 w-8 rounded-full bg-[#121212] border-2 border-white flex items-center justify-center text-white shadow-xl">
                  <Split className="h-4 w-4" />
                </div>
              </div>

              {/* Badges */}
              <div className="absolute top-4 left-4 bg-white/90 border border-[#121212]/20 px-2.5 py-1 text-[9px] font-bold text-[#121212] uppercase tracking-widest shadow-sm">
                Original Frame
              </div>
              <div className="absolute top-4 right-4 bg-[#121212] text-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest shadow-sm">
                Cleaned AI Studio
              </div>
            </div>
          </div>
        )}

        {/* View Mode 2: Side-by-Side Comparison */}
        {viewMode === 'sideBySide' && (
          <div
            style={{ transform: `scale(${zoom})` }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl w-full max-h-[68vh] transition-transform duration-100"
          >
            <div className="relative border border-[#121212]/20 bg-white p-3 shadow-xl flex flex-col items-center justify-center">
              <span className="absolute top-4 left-4 z-10 bg-white border border-[#121212]/20 px-2.5 py-1 text-[9px] font-bold text-[#121212] uppercase tracking-widest">
                Original Frame
              </span>
              <img
                src={photo.originalUrl}
                alt="Original"
                referrerPolicy="no-referrer"
                className="max-h-[58vh] object-contain bg-[#F9F9F9] w-full"
              />
            </div>

            <div className="relative border border-[#121212] bg-white p-3 shadow-xl flex flex-col items-center justify-center">
              <span className="absolute top-4 left-4 z-10 bg-[#121212] text-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest">
                Cleaned Result
              </span>
              <img
                src={photo.currentUrl}
                alt="Edited"
                style={filterStyle}
                referrerPolicy="no-referrer"
                className="max-h-[58vh] object-contain bg-[#F9F9F9] w-full"
              />
            </div>
          </div>
        )}

        {/* View Mode 3: Single Cleaned Output */}
        {viewMode === 'single' && (
          <div
            style={{ transform: `scale(${zoom})` }}
            className="relative max-w-3xl max-h-[68vh] flex items-center justify-center transition-transform duration-100"
          >
            <div className="relative border border-[#121212]/20 bg-white p-3 shadow-2xl">
              <img
                src={photo.currentUrl}
                alt="Cleaned product"
                style={filterStyle}
                referrerPolicy="no-referrer"
                className="max-h-[62vh] w-auto object-contain bg-[#F9F9F9]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Editorial Natural Language Prompt Control */}
      <div className="border-t border-[#121212]/10 bg-white p-5 z-20 shadow-lg">
        <div className="max-w-4xl mx-auto space-y-3">
          {/* Preset Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50 whitespace-nowrap">
              Suggested Prompts:
            </span>
            {[
              "Isolate on Amazon pure white studio background with natural shadow",
              "Place on polished Carrara white marble podium with soft studio light",
              "Remove dust, fingerprint smudges and glare",
              "Set on dark walnut table top with morning sunshine"
            ].map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPromptInput(chip)}
                className="px-3 py-1 bg-[#F4F1EE] hover:bg-[#121212] hover:text-white text-[#121212] text-[11px] italic font-serif whitespace-nowrap transition-colors border border-[#121212]/15"
              >
                "{chip}"
              </button>
            ))}
          </div>

          {/* Form Input Bar */}
          <form onSubmit={handleFormSubmit} className="flex items-center gap-3">
            <div className="flex-1 flex items-center bg-[#F4F1EE] border border-[#121212]/20 px-4 py-2.5 focus-within:border-[#121212] transition-colors">
              <span className="text-lg font-serif text-[#121212]/30 pr-3">/</span>
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Remove concrete background, place on white studio canvas, fix surface glares..."
                disabled={isProcessing}
                className="w-full bg-transparent text-sm font-serif italic text-[#121212] placeholder:text-[#121212]/40 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isProcessing || !promptInput.trim()}
              className="px-8 py-3.5 bg-[#121212] hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2 shadow-md transition-all disabled:opacity-40"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  Refining...
                </>
              ) : (
                <>
                  <Wand2 className="h-3.5 w-3.5" />
                  Refine Frame
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
