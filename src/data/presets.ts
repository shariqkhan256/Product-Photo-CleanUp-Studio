import { PresetInstruction } from '../types';

export const PRESET_INSTRUCTIONS: PresetInstruction[] = [
  // Background Removal & Cutouts
  {
    id: 'amazon_white',
    title: 'Amazon/Shopify White BG',
    category: 'background',
    prompt: 'Isolate the main product item completely on a pure white studio background (#FFFFFF). Preserve sharp product outlines and add a clean, subtle soft contact shadow beneath the base.',
    description: '100% solid white background compliant with Amazon, eBay, and Shopify seller standards.',
    iconName: 'Sparkles',
    mode: 'bg_remove',
    badge: 'Popular'
  },
  {
    id: 'transparent_png',
    title: 'Transparent Cutout',
    category: 'background',
    prompt: 'Remove the original background completely, isolating the product with clean edges on a transparent background.',
    description: 'Perfect for layering into catalog collages or custom web graphics.',
    iconName: 'Scissors',
    mode: 'bg_remove'
  },
  {
    id: 'soft_shadow_studio',
    title: 'Studio Soft Shadow',
    category: 'background',
    prompt: 'Place the product on a light neutral studio gray surface with realistic, soft directional drop shadow behind it.',
    description: 'Professional high-end studio aesthetic with natural grounded shadow.',
    iconName: 'Sun',
    mode: 'bg_replace'
  },

  // Backdrops & Staging
  {
    id: 'oak_table',
    title: 'Warm Oak Wood',
    category: 'backdrop',
    prompt: 'Place the product on a warm dark oak wooden table top bathed in soft, natural morning window sunlight.',
    description: 'Warm, organic wood surface ideal for lifestyle, artisan, or beauty items.',
    iconName: 'Trees',
    mode: 'bg_replace'
  },
  {
    id: 'marble_podium',
    title: 'Carrara Marble Pedestal',
    category: 'backdrop',
    prompt: 'Set the product on an elegant polished white Carrara marble podium with soft ambient studio lighting.',
    description: 'Luxury high-fashion aesthetic for cosmetics, jewelry, and watches.',
    iconName: 'Layers',
    mode: 'bg_replace',
    badge: 'Luxury'
  },
  {
    id: 'concrete_brutalist',
    title: 'Brutalist Concrete',
    category: 'backdrop',
    prompt: 'Place the product on a sleek smooth gray concrete stone block in a minimalist contemporary studio setting.',
    description: 'Modern urban aesthetic for streetwear, electronics, and accessories.',
    iconName: 'Box',
    mode: 'bg_replace'
  },
  {
    id: 'pastel_studio',
    title: 'Pastel Studio Backdrop',
    category: 'backdrop',
    prompt: 'Place the product on a smooth pastel color curved cyclorama backdrop with soft diffused lighting.',
    description: 'Vibrant, clean social media display aesthetic.',
    iconName: 'Palette',
    mode: 'bg_replace'
  },

  // Cleanup & Touchups
  {
    id: 'glare_dust_cleanup',
    title: 'Remove Glare & Dust',
    category: 'cleanup',
    prompt: 'Remove dust particles, fingerprint smudges, surface scratches, and harsh camera reflection glares from the product surface while retaining all real texture details.',
    description: 'Eliminate imperfections to make products look fresh out of the box.',
    iconName: 'Wand2',
    mode: 'cleanup',
    badge: 'Essential'
  },
  {
    id: 'reflection_fix',
    title: 'Fix Reflections',
    category: 'cleanup',
    prompt: 'Clean up chaotic reflections on glossy metal, glass, or plastic surfaces, replacing them with smooth, studio-grade soft light gradients.',
    description: 'Smooth out harsh room reflections on shiny surfaces.',
    iconName: 'Zap',
    mode: 'cleanup'
  },
  {
    id: 'color_vibrance',
    title: 'Enhance Color & Contrast',
    category: 'lighting',
    prompt: 'Enhance the product color accuracy, boost subtle vibrancy, adjust exposure to highlight details, and sharpen edges.',
    description: 'Make product colors pop naturally without over-saturation.',
    iconName: 'Sliders',
    mode: 'edit'
  },

  // Lighting & Mood
  {
    id: 'golden_hour',
    title: 'Golden Hour Sunlight',
    category: 'lighting',
    prompt: 'Illuminate the product with warm golden hour sunlight, creating soft leaf shadow dapples on a natural linen background.',
    description: 'Aesthetic, warm outdoor lighting mood.',
    iconName: 'SunMedium',
    mode: 'bg_replace'
  },
  {
    id: 'dark_neon_rim',
    title: 'Dark Neon Rimlight',
    category: 'lighting',
    prompt: 'Set the product against a dark matte charcoal background with a sleek cyan and warm rim light defining its edges.',
    description: 'High-tech gaming & electronic device studio lighting.',
    iconName: 'Moon',
    mode: 'bg_replace'
  }
];
