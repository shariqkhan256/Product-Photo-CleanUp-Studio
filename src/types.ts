export interface EditHistoryItem {
  id: string;
  imageUrl: string;
  prompt: string;
  timestamp: number;
  label: string;
}

export interface ProductPhoto {
  id: string;
  originalUrl: string;
  currentUrl: string;
  filename: string;
  width: number;
  height: number;
  history: EditHistoryItem[];
  historyIndex: number;
}

export interface PresetInstruction {
  id: string;
  title: string;
  category: 'background' | 'cleanup' | 'backdrop' | 'lighting' | 'ecommerce';
  prompt: string;
  description: string;
  iconName: string;
  mode: 'edit' | 'cleanup' | 'bg_remove' | 'bg_replace';
  badge?: string;
}

export interface ImageAdjustments {
  brightness: number; // 0-200, default 100
  contrast: number;   // 0-200, default 100
  saturation: number; // 0-200, default 100
  sharpen: number;    // 0-100, default 0
  shadow: number;     // 0-100, default 0
}

export interface SampleProduct {
  id: string;
  title: string;
  category: string;
  url: string;
  suggestedPrompts: string[];
}
