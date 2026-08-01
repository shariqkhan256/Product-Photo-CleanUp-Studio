import { ImageAdjustments } from '../types';

/**
 * Downloads a data URL or image source as a file.
 */
export function downloadImage(dataUrl: string, filename = 'cleaned_product.png') {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Exports and triggers a download for an image in PNG (transparent) or JPG (opaque) format.
 */
export async function exportFormattedImage(
  dataUrl: string,
  format: 'png' | 'jpg',
  filename = 'cleaned_product',
  bgColor = '#FFFFFF'
): Promise<void> {
  const cleanName = filename.replace(/\.[^/.]+$/, '');

  if (format === 'png') {
    downloadImage(dataUrl, `${cleanName}.png`);
    return;
  }

  // Convert to JPG with solid opaque background
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = dataUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        downloadImage(dataUrl, `${cleanName}.jpg`);
        return resolve();
      }

      // Draw opaque background color (default pure white)
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      const jpgDataUrl = canvas.toDataURL('image/jpeg', 0.95);
      downloadImage(jpgDataUrl, `${cleanName}.jpg`);
      resolve();
    };
    img.onerror = () => {
      downloadImage(dataUrl, `${cleanName}.jpg`);
      resolve();
    };
  });
}

/**
 * Performs client-side automatic background removal using color clustering & luminance keying.
 * Great for instant offline/client-side background cutout previews!
 */
export async function performClientAutoCutout(
  imageSrc: string,
  tolerance = 30,
  targetBg: 'transparent' | 'white' | 'gray' = 'transparent'
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject('Canvas context unavailable');

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // Sample four corners to determine the dominant background color
      const cornerSamples = [
        [0, 0],
        [canvas.width - 1, 0],
        [0, canvas.height - 1],
        [canvas.width - 1, canvas.height - 1],
      ];

      let bgR = 0, bgG = 0, bgB = 0;
      cornerSamples.forEach(([x, y]) => {
        const idx = (y * canvas.width + x) * 4;
        bgR += data[idx];
        bgG += data[idx + 1];
        bgB += data[idx + 2];
      });
      bgR = Math.round(bgR / 4);
      bgG = Math.round(bgG / 4);
      bgB = Math.round(bgB / 4);

      // Threshold color difference
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const diff = Math.sqrt(
          (r - bgR) ** 2 +
          (g - bgG) ** 2 +
          (b - bgB) ** 2
        );

        if (diff < tolerance * 2) {
          if (targetBg === 'transparent') {
            data[i + 3] = 0; // Set Alpha to 0
          } else if (targetBg === 'white') {
            data[i] = 255;
            data[i + 1] = 255;
            data[i + 2] = 255;
            data[i + 3] = 255;
          } else if (targetBg === 'gray') {
            data[i] = 240;
            data[i + 1] = 240;
            data[i + 2] = 240;
            data[i + 3] = 255;
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = (err) => reject(err);
  });
}

/**
 * Applies fine-tuning adjustments (brightness, contrast, saturation) to image data
 */
export function applyAdjustmentsToCanvas(
  img: HTMLImageElement,
  adjustments: ImageAdjustments,
  canvas: HTMLCanvasElement
): string {
  const ctx = canvas.getContext('2d');
  if (!ctx) return img.src;

  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;

  // Build filter string
  const b = adjustments.brightness;
  const c = adjustments.contrast;
  const s = adjustments.saturation;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  ctx.filter = 'none';

  return canvas.toDataURL('image/png');
}
