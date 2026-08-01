# Studio Alpha — Commercial Product CleanUp AI

**Studio Alpha** is an editorial-grade commercial product photography refinement application powered by Gemini AI and smart client-side computer vision algorithms. It empowers e-commerce teams, photographers, and studios to clean up background noise, isolate product items, synthesize high-end backdrops, and fix lighting through simple natural language instructions.

---

## 🎨 Editorial Aesthetic Theme

Designed with a high-contrast warm editorial layout, Studio Alpha pairs elegant typography (**Playfair Display** display serif and **Plus Jakarta Sans** body font) with clean negative space, monochrome studio controls, and crisp visual hierarchy.

---

## ✨ Key Features

### 1. Natural Language Photo Refining & Backdrop Synthesis
- Type instructions like *"Isolate on Amazon pure white studio background with soft base shadow"* or *"Place on polished Carrara white marble podium with morning light"*.
- Intelligent Gemini model integration seamlessly edits studio scenes while preserving item edge crispness and lighting geometry.

### 2. Multi-Mode Stage Viewport
- **Before / After Split Slider**: Interactive drag slider to inspect fine edge details between original and cleaned frames.
- **Side-by-Side View**: Dual-panel side-by-side comparative inspection.
- **Cleaned Frame View**: Full viewport view focusing solely on the processed output.

### 3. Explicit Export Controls
- **Format Toggle**: Choose directly between **PNG** (transparent background cutout) and **JPG** (opaque background).
- **Background Fill Options**: Choose background color fill for JPG exports (Pure White `#FFFFFF`, Studio Cream `#F4F1EE`, or Dark Luxury `#121212`).

### 4. Preset Workflows & Prompt Library
- Instant client cutouts for transparent, Amazon white, or studio gray backgrounds.
- Categorized preset workflows: Cutouts, Luxury Surfaces, Glare & Dust Removal, Tabletop Staging, and Lighting Enhancements.

### 5. Manual Touch-Up Brush
- Canvas-based manual eraser and restoration brush to touch up lingering background artifacts or preserve fine product boundaries.

### 6. Batch Studio Processing
- Upload multiple product photos at once and apply unified linguistic instructions or preset workflows across your entire catalog.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS
- **Typography**: Playfair Display & Plus Jakarta Sans via Google Fonts
- **Icons**: Lucide React
- **Backend**: Express (Node.js runtime) with custom API route proxies
- **AI Engine**: `@google/genai` TypeScript SDK (server-side integration)
- **Image Processing**: Canvas API for client-side color clustering keying and image export conversion

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed

### Installation & Execution
```bash
# Install dependencies
npm install

# Run dev server
npm run dev
```

The application runs on `http://localhost:3000`.

---

## 📁 Project Structure

```
├── server.ts                   # Express server entry point & Gemini API proxy
├── index.html                  # Main HTML template with Google Fonts
├── src/
│   ├── App.tsx                 # Main application state and workflow manager
│   ├── components/
│   │   ├── Header.tsx          # Editorial top header navigation bar
│   │   ├── PhotoUploader.tsx   # Drag-and-drop & sample photo selector
│   │   ├── StudioWorkspace.tsx # Interactive canvas viewport & prompt bar
│   │   ├── PresetSidebar.tsx   # Presets, prompt studio, & fine-tune sliders
│   │   ├── ManualEraserModal.tsx # Manual pixel touch-up canvas
│   │   └── BatchProcessorModal.tsx # Multi-photo batch processing modal
│   ├── data/
│   │   ├── presets.ts          # Studio preset instructions library
│   │   └── samplePhotos.ts     # Sample product photo catalog
│   ├── utils/
│   │   └── canvasUtils.ts      # Client cutout engine & export format conversion
│   └── types.ts                # Shared TypeScript interface definitions
└── package.json
```
