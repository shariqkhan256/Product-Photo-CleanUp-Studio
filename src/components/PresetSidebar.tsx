import React, { useState } from 'react';
import {
  Sparkles,
  Scissors,
  Sun,
  Trees,
  Layers,
  Box,
  Palette,
  Wand2,
  Zap,
  Sliders,
  SunMedium,
  Moon,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { PRESET_INSTRUCTIONS } from '../data/presets';
import { ImageAdjustments, PresetInstruction } from '../types';

interface PresetSidebarProps {
  onApplyPreset: (preset: PresetInstruction) => void;
  onApplyCustomInstruction: (prompt: string, mode?: 'edit' | 'cleanup' | 'bg_remove' | 'bg_replace') => void;
  adjustments: ImageAdjustments;
  onUpdateAdjustments: (adjustments: ImageAdjustments) => void;
  onResetAdjustments: () => void;
  isProcessing: boolean;
  onInstantClientCutout: (bgType: 'transparent' | 'white' | 'gray') => void;
}

export const PresetSidebar: React.FC<PresetSidebarProps> = ({
  onApplyPreset,
  onApplyCustomInstruction,
  adjustments,
  onUpdateAdjustments,
  onResetAdjustments,
  isProcessing,
  onInstantClientCutout
}) => {
  const [activeTab, setActiveTab] = useState<'presets' | 'custom' | 'adjust'>('presets');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [customPrompt, setCustomPrompt] = useState('');

  const getIcon = (name: string) => {
    switch (name) {
      case 'Sparkles': return <Sparkles className="h-4 w-4 text-[#121212]" />;
      case 'Scissors': return <Scissors className="h-4 w-4 text-[#121212]" />;
      case 'Sun': return <Sun className="h-4 w-4 text-[#121212]" />;
      case 'Trees': return <Trees className="h-4 w-4 text-[#121212]" />;
      case 'Layers': return <Layers className="h-4 w-4 text-[#121212]" />;
      case 'Box': return <Box className="h-4 w-4 text-[#121212]" />;
      case 'Palette': return <Palette className="h-4 w-4 text-[#121212]" />;
      case 'Wand2': return <Wand2 className="h-4 w-4 text-[#121212]" />;
      case 'Zap': return <Zap className="h-4 w-4 text-[#121212]" />;
      case 'SunMedium': return <SunMedium className="h-4 w-4 text-[#121212]" />;
      case 'Moon': return <Moon className="h-4 w-4 text-[#121212]" />;
      default: return <Sliders className="h-4 w-4 text-[#121212]" />;
    }
  };

  const filteredPresets = categoryFilter === 'all'
    ? PRESET_INSTRUCTIONS
    : PRESET_INSTRUCTIONS.filter(p => p.category === categoryFilter);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim()) return;
    onApplyCustomInstruction(customPrompt.trim(), 'edit');
  };

  return (
    <div className="flex flex-col h-full bg-[#F4F1EE] border-l border-[#121212]/10 w-full lg:w-96 text-[#121212]">
      {/* Editorial Sidebar Tabs */}
      <div className="flex border-b border-[#121212]/10 bg-white p-2 gap-1">
        <button
          onClick={() => setActiveTab('presets')}
          className={`flex-1 py-2 px-2 text-[10px] uppercase tracking-widest font-bold transition-colors ${
            activeTab === 'presets'
              ? 'bg-[#121212] text-white'
              : 'text-[#121212]/60 hover:text-[#121212] hover:bg-neutral-100'
          }`}
        >
          Presets
        </button>

        <button
          onClick={() => setActiveTab('custom')}
          className={`flex-1 py-2 px-2 text-[10px] uppercase tracking-widest font-bold transition-colors ${
            activeTab === 'custom'
              ? 'bg-[#121212] text-white'
              : 'text-[#121212]/60 hover:text-[#121212] hover:bg-neutral-100'
          }`}
        >
          Prompt
        </button>

        <button
          onClick={() => setActiveTab('adjust')}
          className={`flex-1 py-2 px-2 text-[10px] uppercase tracking-widest font-bold transition-colors ${
            activeTab === 'adjust'
              ? 'bg-[#121212] text-white'
              : 'text-[#121212]/60 hover:text-[#121212] hover:bg-neutral-100'
          }`}
        >
          Fine-Tune
        </button>
      </div>

      {/* Tab 1: AI Presets */}
      {activeTab === 'presets' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Quick Client-Side Cutout Buttons */}
          <div className="p-4 bg-white border border-[#121212]/15 space-y-3 shadow-sm">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#121212]/50 uppercase block">
              Instant Cutout Actions
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => onInstantClientCutout('transparent')}
                className="py-2 px-1 bg-[#F4F1EE] hover:bg-[#121212] hover:text-white text-[10px] font-bold uppercase tracking-widest text-[#121212] border border-[#121212]/20 transition-colors text-center"
              >
                Transparent
              </button>
              <button
                onClick={() => onInstantClientCutout('white')}
                className="py-2 px-1 bg-[#F4F1EE] hover:bg-[#121212] hover:text-white text-[10px] font-bold uppercase tracking-widest text-[#121212] border border-[#121212]/20 transition-colors text-center"
              >
                Pure White
              </button>
              <button
                onClick={() => onInstantClientCutout('gray')}
                className="py-2 px-1 bg-[#F4F1EE] hover:bg-[#121212] hover:text-white text-[10px] font-bold uppercase tracking-widest text-[#121212] border border-[#121212]/20 transition-colors text-center"
              >
                Studio Gray
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none border-b border-[#121212]/10 pb-3">
            {[
              { id: 'all', label: 'All' },
              { id: 'background', label: 'Cutouts' },
              { id: 'backdrop', label: 'Backdrops' },
              { id: 'cleanup', label: 'CleanUp' },
              { id: 'lighting', label: 'Lighting' },
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  categoryFilter === cat.id
                    ? 'bg-[#121212] text-white'
                    : 'bg-white text-[#121212]/70 hover:text-[#121212] border border-[#121212]/15'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Presets List */}
          <div className="space-y-3">
            {filteredPresets.map(preset => (
              <button
                key={preset.id}
                disabled={isProcessing}
                onClick={() => onApplyPreset(preset)}
                className="w-full text-left p-3.5 border border-[#121212]/15 bg-white hover:border-[#121212] hover:shadow-md transition-all group disabled:opacity-40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 border border-[#121212]/15 bg-[#F4F1EE] group-hover:bg-[#121212] group-hover:text-white transition-colors">
                      {getIcon(preset.iconName)}
                    </div>
                    <div>
                      <h4 className="text-xs font-serif font-bold text-[#121212] flex items-center gap-1.5">
                        {preset.title}
                        {preset.badge && (
                          <span className="text-[8px] uppercase tracking-widest px-1.5 py-0.2 bg-[#121212] text-white font-bold">
                            {preset.badge}
                          </span>
                        )}
                      </h4>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#121212]/40 group-hover:text-[#121212] transition-colors" />
                </div>
                <p className="text-[11px] text-[#121212]/60 mt-1.5 line-clamp-2 leading-relaxed">
                  {preset.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Custom Text Prompt Studio */}
      {activeTab === 'custom' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          <form onSubmit={handleCustomSubmit} className="space-y-3 bg-white p-4 border border-[#121212]/15">
            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#121212]/60 block mb-2">
                Custom Linguistic Instruction:
              </label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g., 'Remove background and place on luxury white marble slab with soft morning spotlight...'"
                rows={4}
                className="w-full bg-[#F4F1EE] border border-[#121212]/20 p-3 text-xs font-serif italic text-[#121212] placeholder:text-[#121212]/40 focus:outline-none focus:border-[#121212] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isProcessing || !customPrompt.trim()}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#121212] text-white font-bold text-xs uppercase tracking-widest hover:bg-neutral-800 transition-colors disabled:opacity-40"
            >
              <Wand2 className="h-4 w-4" />
              {isProcessing ? 'Refining Frame...' : 'Apply Instruction'}
            </button>
          </form>

          {/* Prompt Ideas */}
          <div className="space-y-2 pt-2 border-t border-[#121212]/10">
            <span className="text-[10px] font-bold text-[#121212]/50 uppercase tracking-widest block">
              Editorial Prompt Library:
            </span>
            <div className="space-y-2">
              {[
                "Isolate on Amazon pure white with natural base shadow",
                "Remove glass dust, fingerprints and soft scratches",
                "Place on dark oak wooden tabletop with morning window sunlight",
                "Set on a polished marble podium with gentle ripple reflection",
                "Enhance product contrast and fix harsh camera reflections"
              ].map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCustomPrompt(suggestion);
                  }}
                  className="w-full text-left p-2.5 bg-white border border-[#121212]/15 hover:border-[#121212] text-xs font-serif italic text-[#121212]/80 transition-colors line-clamp-2"
                >
                  "{suggestion}"
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Fine-Tune Sliders */}
      {activeTab === 'adjust' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-[#121212]/10">
            <h3 className="text-xs uppercase tracking-widest font-bold text-[#121212]">Manual Image Adjustments</h3>
            <button
              onClick={onResetAdjustments}
              className="text-[10px] font-bold uppercase tracking-widest text-[#121212]/60 hover:text-[#121212] flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          <div className="space-y-5 bg-white p-4 border border-[#121212]/15">
            {/* Brightness */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-[#121212]">
                <span>Brightness</span>
                <span className="font-mono">{adjustments.brightness}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="150"
                value={adjustments.brightness}
                onChange={(e) => onUpdateAdjustments({ ...adjustments, brightness: Number(e.target.value) })}
                className="w-full accent-[#121212] bg-[#F4F1EE] h-1.5 appearance-none cursor-pointer"
              />
            </div>

            {/* Contrast */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-[#121212]">
                <span>Contrast</span>
                <span className="font-mono">{adjustments.contrast}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="150"
                value={adjustments.contrast}
                onChange={(e) => onUpdateAdjustments({ ...adjustments, contrast: Number(e.target.value) })}
                className="w-full accent-[#121212] bg-[#F4F1EE] h-1.5 appearance-none cursor-pointer"
              />
            </div>

            {/* Saturation */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-[#121212]">
                <span>Saturation</span>
                <span className="font-mono">{adjustments.saturation}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                value={adjustments.saturation}
                onChange={(e) => onUpdateAdjustments({ ...adjustments, saturation: Number(e.target.value) })}
                className="w-full accent-[#121212] bg-[#F4F1EE] h-1.5 appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
