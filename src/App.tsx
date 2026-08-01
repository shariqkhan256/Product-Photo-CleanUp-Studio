/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header';
import { PhotoUploader } from './components/PhotoUploader';
import { StudioWorkspace } from './components/StudioWorkspace';
import { PresetSidebar } from './components/PresetSidebar';
import { ManualEraserModal } from './components/ManualEraserModal';
import { BatchProcessorModal } from './components/BatchProcessorModal';
import { SAMPLE_PRODUCTS } from './data/samplePhotos';
import { ImageAdjustments, PresetInstruction, ProductPhoto, SampleProduct } from './types';
import { performClientAutoCutout } from './utils/canvasUtils';

export default function App() {
  const [currentPhoto, setCurrentPhoto] = useState<ProductPhoto | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Modals
  const [isBatchOpen, setIsBatchOpen] = useState(false);
  const [isManualEraserOpen, setIsManualEraserOpen] = useState(false);

  // Manual fine-tune sliders
  const [adjustments, setAdjustments] = useState<ImageAdjustments>({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    sharpen: 0,
    shadow: 0,
  });

  const handleImageSelected = (dataUrl: string, filename: string) => {
    const newPhoto: ProductPhoto = {
      id: Date.now().toString(),
      originalUrl: dataUrl,
      currentUrl: dataUrl,
      filename,
      width: 1000,
      height: 1000,
      history: [
        {
          id: Date.now().toString(),
          imageUrl: dataUrl,
          prompt: 'Original Upload',
          timestamp: Date.now(),
          label: 'Original Upload',
        },
      ],
      historyIndex: 0,
    };
    setCurrentPhoto(newPhoto);
  };

  const handleSelectSample = (sample: SampleProduct) => {
    handleImageSelected(sample.url, `${sample.id}.jpg`);
  };

  const handleApplyInstruction = async (
    prompt: string,
    mode: 'edit' | 'cleanup' | 'bg_remove' | 'bg_replace' = 'edit'
  ) => {
    if (!currentPhoto || isProcessing) return;

    setIsProcessing(true);
    setStatusMessage('Communicating with Gemini AI Studio...');

    try {
      const response = await fetch('/api/edit-photo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: currentPhoto.currentUrl,
          instruction: prompt,
          mode,
        }),
      });

      const data = await response.json();

      if (data.success && data.imageUrl) {
        const newHistoryItem = {
          id: Date.now().toString(),
          imageUrl: data.imageUrl,
          prompt,
          timestamp: Date.now(),
          label: prompt,
        };

        const updatedHistory = [
          ...currentPhoto.history.slice(0, currentPhoto.historyIndex + 1),
          newHistoryItem,
        ];

        setCurrentPhoto({
          ...currentPhoto,
          currentUrl: data.imageUrl,
          history: updatedHistory,
          historyIndex: updatedHistory.length - 1,
        });

        setStatusMessage(null);
      } else {
        // Fallback to client-side smart cutout engine
        console.warn('AI edit server response:', data.error);
        const fallbackBg = prompt.toLowerCase().includes('gray') ? 'gray' : 'white';
        const cutoutUrl = await performClientAutoCutout(currentPhoto.currentUrl, 25, fallbackBg);
        
        const newHistoryItem = {
          id: Date.now().toString(),
          imageUrl: cutoutUrl,
          prompt: `${prompt} (Smart Cutout Studio)`,
          timestamp: Date.now(),
          label: `${prompt} (Smart Cutout)`,
        };

        const updatedHistory = [
          ...currentPhoto.history.slice(0, currentPhoto.historyIndex + 1),
          newHistoryItem,
        ];

        setCurrentPhoto({
          ...currentPhoto,
          currentUrl: cutoutUrl,
          history: updatedHistory,
          historyIndex: updatedHistory.length - 1,
        });
      }
    } catch (err: any) {
      console.error('API Error, using client cutout fallback:', err);
      try {
        const cutoutUrl = await performClientAutoCutout(currentPhoto.currentUrl, 25, 'white');
        const newHistoryItem = {
          id: Date.now().toString(),
          imageUrl: cutoutUrl,
          prompt: `${prompt} (Studio Cutout)`,
          timestamp: Date.now(),
          label: `${prompt} (Studio Cutout)`,
        };

        const updatedHistory = [
          ...currentPhoto.history.slice(0, currentPhoto.historyIndex + 1),
          newHistoryItem,
        ];

        setCurrentPhoto({
          ...currentPhoto,
          currentUrl: cutoutUrl,
          history: updatedHistory,
          historyIndex: updatedHistory.length - 1,
        });
      } catch (fallbackErr) {
        console.error('Fallback cutout error:', fallbackErr);
      }
    } finally {
      setIsProcessing(false);
      setStatusMessage(null);
    }
  };

  const handleInstantClientCutout = async (targetBg: 'transparent' | 'white' | 'gray') => {
    if (!currentPhoto) return;
    setIsProcessing(true);
    try {
      const cutoutUrl = await performClientAutoCutout(currentPhoto.currentUrl, 25, targetBg);
      const newHistoryItem = {
        id: Date.now().toString(),
        imageUrl: cutoutUrl,
        prompt: `Client Auto Cutout (${targetBg})`,
        timestamp: Date.now(),
        label: `Auto Cutout (${targetBg})`,
      };

      const updatedHistory = [
        ...currentPhoto.history.slice(0, currentPhoto.historyIndex + 1),
        newHistoryItem,
      ];

      setCurrentPhoto({
        ...currentPhoto,
        currentUrl: cutoutUrl,
        history: updatedHistory,
        historyIndex: updatedHistory.length - 1,
      });
    } catch (err) {
      console.error('Client cutout error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUndo = () => {
    if (!currentPhoto || currentPhoto.historyIndex <= 0) return;
    const newIndex = currentPhoto.historyIndex - 1;
    setCurrentPhoto({
      ...currentPhoto,
      currentUrl: currentPhoto.history[newIndex].imageUrl,
      historyIndex: newIndex,
    });
  };

  const handleRedo = () => {
    if (!currentPhoto || currentPhoto.historyIndex >= currentPhoto.history.length - 1) return;
    const newIndex = currentPhoto.historyIndex + 1;
    setCurrentPhoto({
      ...currentPhoto,
      currentUrl: currentPhoto.history[newIndex].imageUrl,
      historyIndex: newIndex,
    });
  };

  const handleResetToOriginal = () => {
    if (!currentPhoto) return;
    setCurrentPhoto({
      ...currentPhoto,
      currentUrl: currentPhoto.originalUrl,
      historyIndex: 0,
    });
  };

  const handleManualEraserSave = (newUrl: string) => {
    if (!currentPhoto) return;
    const newHistoryItem = {
      id: Date.now().toString(),
      imageUrl: newUrl,
      prompt: 'Manual Touch-Up Brush',
      timestamp: Date.now(),
      label: 'Manual Touch-Up',
    };

    const updatedHistory = [
      ...currentPhoto.history.slice(0, currentPhoto.historyIndex + 1),
      newHistoryItem,
    ];

    setCurrentPhoto({
      ...currentPhoto,
      currentUrl: newUrl,
      history: updatedHistory,
      historyIndex: updatedHistory.length - 1,
    });
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F4F1EE] text-[#121212] font-sans overflow-hidden">
      {/* Top Navigation */}
      <Header
        onOpenBatch={() => setIsBatchOpen(true)}
        onOpenManualEraser={() => setIsManualEraserOpen(true)}
        onLoadSample={() => handleSelectSample(SAMPLE_PRODUCTS[0])}
        hasPhoto={!!currentPhoto}
        isProcessing={isProcessing}
      />

      {/* Main Studio Body */}
      {!currentPhoto ? (
        <div className="flex-1 overflow-y-auto">
          <PhotoUploader
            onImageSelected={handleImageSelected}
            onSelectSample={handleSelectSample}
          />
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Main Workspace Stage */}
          <StudioWorkspace
            photo={currentPhoto}
            isProcessing={isProcessing}
            onApplyInstruction={(prompt) => handleApplyInstruction(prompt, 'edit')}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onResetToOriginal={handleResetToOriginal}
            onUploadNew={() => setCurrentPhoto(null)}
            adjustments={adjustments}
            onInstantCutout={handleInstantClientCutout}
          />

          {/* Right Presets & Fine-Tune Sidebar */}
          <PresetSidebar
            onApplyPreset={(preset) => handleApplyInstruction(preset.prompt, preset.mode)}
            onApplyCustomInstruction={(prompt, mode) => handleApplyInstruction(prompt, mode)}
            adjustments={adjustments}
            onUpdateAdjustments={setAdjustments}
            onResetAdjustments={() =>
              setAdjustments({
                brightness: 100,
                contrast: 100,
                saturation: 100,
                sharpen: 0,
                shadow: 0,
              })
            }
            isProcessing={isProcessing}
            onInstantClientCutout={handleInstantClientCutout}
          />
        </div>
      )}

      {/* Manual Touch-up Modal */}
      {currentPhoto && (
        <ManualEraserModal
          isOpen={isManualEraserOpen}
          onClose={() => setIsManualEraserOpen(false)}
          imageUrl={currentPhoto.currentUrl}
          onSaveResult={handleManualEraserSave}
        />
      )}

      {/* Batch Processing Modal */}
      <BatchProcessorModal
        isOpen={isBatchOpen}
        onClose={() => setIsBatchOpen(false)}
      />
    </div>
  );
}
