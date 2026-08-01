import React, { useRef, useState } from 'react';
import { Upload, Sparkles, Image as ImageIcon } from 'lucide-react';
import { SAMPLE_PRODUCTS } from '../data/samplePhotos';
import { SampleProduct } from '../types';

interface PhotoUploaderProps {
  onImageSelected: (dataUrl: string, filename: string) => void;
  onSelectSample: (sample: SampleProduct) => void;
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  onImageSelected,
  onSelectSample,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onImageSelected(event.target.result as string, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 py-12 space-y-12">
      {/* Editorial Hero Welcome Banner */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-[#121212]/15 text-[#121212] text-[10px] font-bold uppercase tracking-[0.2em]">
          <Sparkles className="h-3 w-3 text-[#121212]" /> Commercial Editorial Studio
        </div>
        <h2 className="text-3xl font-serif font-normal tracking-tight text-[#121212] sm:text-5xl leading-tight">
          Refine & Stage Product Photography <br />
          <span className="italic font-serif opacity-85">
            Through Intentional Instructions
          </span>
        </h2>
        <p className="text-xs sm:text-sm text-[#121212]/70 max-w-xl mx-auto leading-relaxed">
          Isolate product forms, remove distracting surroundings, synthesize custom backdrops, and eliminate surface imperfections with natural language.
        </p>
      </div>

      {/* Main Drag and Drop Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`group relative border border-[#121212]/20 bg-white p-10 sm:p-14 text-center transition-all cursor-pointer shadow-xl ${
          isDragging
            ? 'border-[#121212] bg-neutral-100/90 scale-[1.005]'
            : 'hover:border-[#121212] hover:bg-neutral-50/80'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />

        <div className="space-y-5 max-w-md mx-auto">
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-[#121212] text-white flex items-center justify-center group-hover:bg-neutral-800 transition-colors shadow-md">
              <Upload className="h-7 w-7" />
            </div>
          </div>

          <div>
            <p className="text-base font-serif font-bold text-[#121212] tracking-tight">
              Drag and drop product photograph here
            </p>
            <p className="text-[11px] uppercase tracking-widest text-[#121212]/50 font-bold mt-1">
              PNG, JPG, WEBP — High Resolution Supported
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#121212] text-white font-bold text-xs uppercase tracking-widest hover:bg-neutral-800 transition-colors shadow-md"
            >
              <ImageIcon className="h-4 w-4" />
              Select File From Computer
            </button>
          </div>
        </div>
      </div>

      {/* Sample Product Photos Grid */}
      <div className="space-y-4 pt-4 border-t border-[#121212]/10">
        <div className="flex items-center justify-between">
          <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-[#121212]/80 flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-[#121212] inline-block"></span>
            Or Test Immediately With Sample Subject:
          </h3>
          <span className="text-[10px] uppercase tracking-widest font-bold text-[#121212]/40">
            Click to Load
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {SAMPLE_PRODUCTS.map((sample) => (
            <button
              key={sample.id}
              onClick={() => onSelectSample(sample)}
              className="group relative border border-[#121212]/15 bg-white overflow-hidden text-left hover:border-[#121212] hover:shadow-xl transition-all"
            >
              <div className="aspect-square w-full overflow-hidden bg-[#F9F9F9]">
                <img
                  src={sample.url}
                  alt={sample.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3 border-t border-[#121212]/10 bg-white">
                <span className="text-[9px] uppercase tracking-widest font-bold text-[#121212]/50 block">
                  {sample.category}
                </span>
                <p className="text-xs font-serif font-bold text-[#121212] line-clamp-1 group-hover:underline">
                  {sample.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
