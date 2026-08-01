import React, { useRef, useState, useEffect } from 'react';
import { X, Eraser, Paintbrush, Download, Check, RotateCcw } from 'lucide-react';

interface ManualEraserModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  onSaveResult: (newImageDataUrl: string) => void;
}

export const ManualEraserModal: React.FC<ManualEraserModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  onSaveResult,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<'erase' | 'restore'>('erase');
  const [brushSize, setBrushSize] = useState(25);
  const [isDrawing, setIsDrawing] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const originalImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!isOpen || !imageUrl) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    img.onload = () => {
      originalImgRef.current = img;
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
        }
      }
      setImageLoaded(true);
    };
  }, [isOpen, imageUrl]);

  if (!isOpen) return null;

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    draw(e);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (tool === 'restore' && originalImgRef.current) {
      ctx.globalCompositeOperation = 'source-over';
      // Draw pattern or original image segment
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(originalImgRef.current, 0, 0);
      ctx.restore();
    }
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      onSaveResult(canvas.toDataURL('image/png'));
      onClose();
    }
  };

  const handleResetCanvas = () => {
    const canvas = canvasRef.current;
    const img = originalImgRef.current;
    if (canvas && img) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#121212]/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#F4F1EE] border border-[#121212]/20 text-[#121212] max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-[#121212]/10 bg-white">
          <div>
            <h3 className="text-lg font-serif font-bold text-[#121212] flex items-center gap-2">
              <Eraser className="h-5 w-5 text-[#121212]" />
              Manual Touch-Up Brush
            </h3>
            <p className="text-xs italic font-serif text-[#121212]/60">
              Brush over any leftover background spots to erase or restore pixel details manually
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#121212]/60 hover:text-[#121212] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 overflow-auto p-6 bg-[#F4F1EE] flex items-center justify-center relative min-h-[350px]">
          <div className="relative border border-[#121212]/20 shadow-2xl bg-white p-2">
            <canvas
              ref={canvasRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="max-h-[55vh] max-w-full object-contain cursor-crosshair block bg-[#F9F9F9]"
            />
          </div>
        </div>

        {/* Toolbar & Footer */}
        <div className="px-8 py-4 border-t border-[#121212]/10 bg-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            {/* Tool Toggle */}
            <div className="flex items-center gap-1 bg-[#F4F1EE] p-1 border border-[#121212]/15">
              <button
                onClick={() => setTool('erase')}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 transition-colors ${
                  tool === 'erase' ? 'bg-[#121212] text-white' : 'text-[#121212]/70 hover:text-[#121212]'
                }`}
              >
                <Eraser className="h-4 w-4" /> Erase Spot
              </button>
              <button
                onClick={() => setTool('restore')}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 transition-colors ${
                  tool === 'restore' ? 'bg-[#121212] text-white' : 'text-[#121212]/70 hover:text-[#121212]'
                }`}
              >
                <Paintbrush className="h-4 w-4" /> Restore
              </button>
            </div>

            {/* Brush Size Slider */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/70">Brush Size:</span>
              <input
                type="range"
                min="5"
                max="100"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-28 accent-[#121212] bg-[#F4F1EE] h-1.5 cursor-pointer"
              />
              <span className="text-xs font-mono font-bold text-[#121212]">{brushSize}px</span>
            </div>

            <button
              onClick={handleResetCanvas}
              className="text-xs font-bold uppercase tracking-widest text-[#121212]/60 hover:text-[#121212] flex items-center gap-1"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2.5 border border-[#121212] bg-white text-[#121212] hover:bg-neutral-100 font-bold text-xs uppercase tracking-widest transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2.5 bg-[#121212] hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-widest flex items-center gap-1.5 shadow-md transition-colors"
            >
              <Check className="h-4 w-4" />
              Save Touch-Up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
