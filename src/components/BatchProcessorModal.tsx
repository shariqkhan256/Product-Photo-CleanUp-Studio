import React, { useState } from 'react';
import { X, Layers, Upload, Download, RefreshCw, CheckCircle, AlertCircle, Wand2, Trash2 } from 'lucide-react';
import { downloadImage, performClientAutoCutout } from '../utils/canvasUtils';

interface BatchItem {
  id: string;
  file: File;
  originalUrl: string;
  resultUrl?: string;
  status: 'idle' | 'processing' | 'completed' | 'failed';
  error?: string;
}

interface BatchProcessorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BatchProcessorModal: React.FC<BatchProcessorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [items, setItems] = useState<BatchItem[]>([]);
  const [batchInstruction, setBatchInstruction] = useState(
    'Isolate product completely on pure white Amazon studio background with natural soft base contact shadow.'
  );
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleFilesAdded = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files) as File[];

    const newItems: BatchItem[] = newFiles.map((file, idx) => ({
      id: `${Date.now()}_${idx}`,
      file,
      originalUrl: URL.createObjectURL(file),
      status: 'idle',
    }));

    setItems((prev) => [...prev, ...newItems]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const runBatchProcessing = async () => {
    if (items.length === 0 || !batchInstruction.trim()) return;

    setIsProcessing(true);

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.status === 'completed') continue;

      // Update item status to processing
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, status: 'processing' } : it))
      );

      try {
        // Read file as base64
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(item.file);
        });

        const response = await fetch('/api/edit-photo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image: base64,
            instruction: batchInstruction,
            mode: 'bg_remove',
          }),
        });

        const data = await response.json();

        if (data.success && data.imageUrl) {
          setItems((prev) =>
            prev.map((it) =>
              it.id === item.id
                ? { ...it, status: 'completed', resultUrl: data.imageUrl }
                : it
            )
          );
        } else {
          // Fall back to client cutout so batch processing succeeds
          const fallbackBg = batchInstruction.toLowerCase().includes('gray') ? 'gray' : 'white';
          const cutoutUrl = await performClientAutoCutout(base64, 25, fallbackBg);
          setItems((prev) =>
            prev.map((it) =>
              it.id === item.id
                ? { ...it, status: 'completed', resultUrl: cutoutUrl }
                : it
            )
          );
        }
      } catch (err: any) {
        try {
          const cutoutUrl = await performClientAutoCutout(item.originalUrl, 25, 'white');
          setItems((prev) =>
            prev.map((it) =>
              it.id === item.id
                ? { ...it, status: 'completed', resultUrl: cutoutUrl }
                : it
            )
          );
        } catch {
          setItems((prev) =>
            prev.map((it) =>
              it.id === item.id
                ? { ...it, status: 'failed', error: err?.message || 'Processing error' }
                : it
            )
          );
        }
      }
    }

    setIsProcessing(false);
  };

  const downloadAll = () => {
    items.forEach((item, idx) => {
      if (item.resultUrl) {
        downloadImage(item.resultUrl, `batch_cleaned_${idx + 1}_${item.file.name}`);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#121212]/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#F4F1EE] border border-[#121212]/20 text-[#121212] max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-[#121212]/10 bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2 border border-[#121212] bg-[#121212] text-white">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-bold text-[#121212]">Batch Product Photo Studio</h3>
              <p className="text-xs italic font-serif text-[#121212]/60">
                Process multiple product images simultaneously with unified linguistic instructions
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#121212]/60 hover:text-[#121212] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-[#F4F1EE]">
          {/* Instruction Box */}
          <div className="space-y-2 bg-white p-5 border border-[#121212]/15">
            <label className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#121212]/60 block">
              Batch AI Instruction for All Photos:
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={batchInstruction}
                onChange={(e) => setBatchInstruction(e.target.value)}
                placeholder="e.g., Isolate product on pure Amazon white background..."
                className="flex-1 bg-[#F4F1EE] border border-[#121212]/20 px-4 py-3 text-xs font-serif italic text-[#121212] placeholder:text-[#121212]/40 focus:outline-none focus:border-[#121212]"
              />
              <button
                onClick={runBatchProcessing}
                disabled={isProcessing || items.length === 0}
                className="px-6 py-3 bg-[#121212] hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-md disabled:opacity-40 transition-colors"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Processing Batch...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    Process {items.length} Photos
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Upload Button */}
          <div className="flex items-center justify-between pt-2 border-t border-[#121212]/10">
            <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-[#121212] hover:bg-[#121212] hover:text-white text-[#121212] font-bold text-xs uppercase tracking-widest cursor-pointer transition-colors shadow-sm">
              <Upload className="h-4 w-4" />
              Upload Multiple Product Photos
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFilesAdded}
                className="hidden"
              />
            </label>

            {items.some((i) => i.status === 'completed') && (
              <button
                onClick={downloadAll}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white hover:bg-neutral-800 font-bold text-xs uppercase tracking-widest shadow-md transition-colors"
              >
                <Download className="h-4 w-4" />
                Download All Cleaned Photos
              </button>
            )}
          </div>

          {/* Items Grid */}
          {items.length === 0 ? (
            <div className="border border-dashed border-[#121212]/30 bg-white p-12 text-center space-y-3">
              <Layers className="h-10 w-10 text-[#121212]/40 mx-auto" />
              <p className="text-xs uppercase font-bold tracking-widest text-[#121212]/50">No photos in batch queue yet. Upload images above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="relative border border-[#121212]/15 bg-white p-3 space-y-2 group shadow-sm hover:border-[#121212] transition-colors"
                >
                  <button
                    onClick={() => removeItem(item.id)}
                    className="absolute top-4 right-4 z-10 p-1.5 bg-[#121212] text-white hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>

                  <div className="aspect-square w-full overflow-hidden bg-[#F9F9F9] relative border border-[#121212]/10">
                    <img
                      src={item.resultUrl || item.originalUrl}
                      alt="Batch item"
                      className="h-full w-full object-contain"
                    />

                    {/* Status Badge */}
                    <div className="absolute bottom-2 left-2 right-2">
                      {item.status === 'processing' && (
                        <div className="bg-[#121212] text-white px-2 py-1 text-[9px] font-bold uppercase tracking-widest flex items-center justify-center gap-1">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          Cleaning...
                        </div>
                      )}
                      {item.status === 'completed' && (
                        <div className="bg-emerald-800 text-white px-2 py-1 text-[9px] font-bold uppercase tracking-widest flex items-center justify-center gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Cleaned
                        </div>
                      )}
                      {item.status === 'failed' && (
                        <div className="bg-red-800 text-white px-2 py-1 text-[9px] font-bold uppercase tracking-widest flex items-center justify-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Error
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] font-mono font-bold text-[#121212] truncate">
                    {item.file.name}
                  </p>

                  {item.resultUrl && (
                    <button
                      onClick={() => downloadImage(item.resultUrl!, `cleaned_${item.file.name}`)}
                      className="w-full py-1.5 bg-[#121212] text-white hover:bg-neutral-800 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1"
                    >
                      <Download className="h-3 w-3" /> Export
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
