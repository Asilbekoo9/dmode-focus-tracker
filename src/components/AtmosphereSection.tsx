import React from 'react';
import { Sparkles, Check, Mountain, Droplets, TreePine, Home, Disc, Grid, Type, Moon, Tv } from 'lucide-react';
import { FocusAudio } from '../utils/audio';

export interface WallpaperPreset {
  id: string;
  name: string;
  category: 'solid' | 'gradient' | 'mountains' | 'water' | 'forests' | 'interiors' | 'space' | 'anime';
  style: React.CSSProperties; // styles applied on the main wrapper
  previewClass: string; // colors used for the visual small button
  unsplashUrl?: string;
}

export const WALLPAPERS: WallpaperPreset[] = [
  // Solid Premium Dark
  {
    id: 'amoled',
    name: 'Amoled Black',
    category: 'solid',
    style: { backgroundColor: '#000000' },
    previewClass: 'bg-black border-zinc-900'
  },
  {
    id: 'slate',
    name: 'Default Slate',
    category: 'solid',
    style: { backgroundColor: '#09090b' },
    previewClass: 'bg-[#09090b] border-zinc-850'
  },
  {
    id: 'charcoal',
    name: 'Charcoal Gray',
    category: 'solid',
    style: { backgroundColor: '#18181b' },
    previewClass: 'bg-[#18181b] border-zinc-800'
  },
  
  // Minimalist Gradients
  {
    id: 'aurora',
    name: 'Aurora Twilight',
    category: 'gradient',
    style: {
      backgroundImage: 'radial-gradient(circle at top left, #1e1b4b 0%, #09090b 70%)',
    },
    previewClass: 'bg-gradient-to-tr from-indigo-950 to-zinc-950 border-indigo-900/45'
  },
  {
    id: 'steel',
    name: 'Steel Cosmic',
    category: 'gradient',
    style: {
      backgroundImage: 'radial-gradient(circle at top right, #082f49 0%, #020617 80%)',
    },
    previewClass: 'bg-gradient-to-tr from-sky-950 to-zinc-950 border-sky-900/45'
  },
  {
    id: 'forest-glow',
    name: 'Emerald Moss',
    category: 'gradient',
    style: {
      backgroundImage: 'radial-gradient(circle at bottom left, #022c22 0%, #09090b 75%)',
    },
    previewClass: 'bg-gradient-to-tr from-emerald-950 to-zinc-950 border-emerald-900/45'
  },

  // Nature & Mountains
  {
    id: 'foggy-peaks',
    name: 'Foggy Peaks & Slopes',
    category: 'mountains',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },
  {
    id: 'minimalist-ranges',
    name: 'Minimal Mountain Range',
    category: 'mountains',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1454496522488-7a8e488e8606?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },
  {
    id: 'misty-pass',
    name: 'Misty Alpine Valley',
    category: 'mountains',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1486873249359-2731bd6dafc7?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1486873249359-2731bd6dafc7?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },

  // Waterfalls & Rivers
  {
    id: 'slow-shutter-falls',
    name: 'Cascade of Solitude',
    category: 'water',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },
  {
    id: 'serene-lake',
    name: 'Lake of Stillness',
    category: 'water',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },
  {
    id: 'river-mist',
    name: 'Misty Waterway Reflection',
    category: 'water',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },

  // Green Zones & Forests
  {
    id: 'deep-bamboo',
    name: 'Sano Bamboo Canopy',
    category: 'forests',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },
  {
    id: 'sunlit-pine',
    name: 'Sunlit Woodland Pine',
    category: 'forests',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1473448912268-2022ce9509d8?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },
  {
    id: 'cozy-woods',
    name: 'Overland Forest Pathway',
    category: 'forests',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1511497584788-876760111969?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1511497584788-876760111969?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },

  // Modern Architecture & Interiors
  {
    id: 'minimalist-desk',
    name: 'Scandinavian Desk Studio',
    category: 'interiors',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },
  {
    id: 'scandi-interior',
    name: 'Nordic Sunlit Lounge',
    category: 'interiors',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },
  {
    id: 'tokyo-night-loft',
    name: 'Tokyo Lofts & Skylines',
    category: 'interiors',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-zinc-800'
  },

  // Cosmic & Space
  {
    id: 'deep-nebula',
    name: 'Cosmic Nebula Nursery',
    category: 'space',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-indigo-950/80 border-indigo-800'
  },
  {
    id: 'milkyway',
    name: 'Milky Way Galaxy Core',
    category: 'space',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1502134249126-9f3755a50d78?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1502134249126-9f3755a50d78?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-blue-950/80 border-blue-900'
  },
  {
    id: 'supernova',
    name: 'Supernova Digital Dust',
    category: 'space',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-sky-950/80 border-sky-900'
  },
  {
    id: 'stellar-sky',
    name: 'Interstellar Starry Void',
    category: 'space',
    style: { backgroundImage: 'url("https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?q=80&w=1500&auto=format&fit=crop")' },
    unsplashUrl: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?q=80&w=1500&auto=format&fit=crop',
    previewClass: 'bg-purple-950/80 border-purple-900'
  },

  // Anime domains & characters (Sukuna, Naruto, Jinwoo, Sakura, Makima, Attack on Titan, and Google search exact matches)
  {
    id: 'anime-sad boy',
    name: 'Gloom: Sad Red-Eyed Boy',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/105/151/HD-wallpaper-anime-boy-sad-best.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/105/151/HD-wallpaper-anime-boy-sad-best.jpg',
    previewClass: 'bg-zinc-900 border-zinc-700'
  },
  {
    id: 'anime-jinwoo-solo',
    name: 'Sung Jinwoo: Monarch of Shadows',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/938/924/HD-wallpaper-sung-jin-woo-shadow-monarch-solo-leveling.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/938/924/HD-wallpaper-sung-jin-woo-shadow-monarch-solo-leveling.jpg',
    previewClass: 'bg-indigo-950 border-cyan-800'
  },
  {
    id: 'anime-naruto-kurama',
    name: 'Naruto Uzumaki: Orange Sage Fire',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/435/659/HD-wallpaper-naruto-kurama-mode.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/435/659/HD-wallpaper-naruto-kurama-mode.jpg',
    previewClass: 'bg-amber-600 border-orange-500'
  },
  {
    id: 'anime-sukuna-shrine',
    name: 'Ryomen Sukuna: Malevolent Shrine',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/820/664/HD-wallpaper-ryomen-sukuna-domain-expansion.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/820/664/HD-wallpaper-ryomen-sukuna-domain-expansion.jpg',
    previewClass: 'bg-red-950 border-red-800'
  },
  {
    id: 'anime-makima-chainsaw',
    name: 'Makima: Hypnotic Eyes',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/937/1008/HD-wallpaper-makima-chainsaw-man.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/937/1008/HD-wallpaper-makima-chainsaw-man.jpg',
    previewClass: 'bg-rose-950 border-pink-905'
  },
  {
    id: 'anime-eren-rumbling',
    name: 'Eren Yeager: Founding Wall Titan',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/409/437/HD-wallpaper-eren-yeager-founding-titan.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/409/437/HD-wallpaper-eren-yeager-founding-titan.jpg',
    previewClass: 'bg-neutral-900 border-amber-900'
  },
  {
    id: 'anime-cute-pink',
    name: 'Sakura: Cherry Blossom Smile',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/798/244/HD-wallpaper-anime-girl-pink-hair-cute.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/798/244/HD-wallpaper-anime-girl-pink-hair-cute.jpg',
    previewClass: 'bg-pink-900 border-pink-700'
  },
  {
    id: 'anime-sakura-haruno-shippuden',
    name: 'Sakura Haruno: Medical Ninja Force',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/348/182/HD-wallpaper-sakura-haruno-anime-girl.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/348/182/HD-wallpaper-sakura-haruno-anime-girl.jpg',
    previewClass: 'bg-fuchsia-950 border-pink-800'
  },
  {
    id: 'anime-purple-flowers',
    name: 'Wisteria: Graceful Kimono Beauty',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/94/32/HD-wallpaper-anime-girl-purple-flowers.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/94/32/HD-wallpaper-anime-girl-purple-flowers.jpg',
    previewClass: 'bg-purple-950 border-purple-800'
  },
  {
    id: 'anime-red-umbrella',
    name: 'Autumn Wind: Kimono Red Eyes',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/114/235/HD-wallpaper-anime-girl-kimono-red-eyes.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/114/235/HD-wallpaper-anime-girl-kimono-red-eyes.jpg',
    previewClass: 'bg-stone-950 border-rose-900'
  },
  {
    id: 'anime-starry-roof',
    name: 'Stardust: Girl on the Roof',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/455/35/HD-wallpaper-kimi-no-na-wa-your-name.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/455/35/HD-wallpaper-kimi-no-na-wa-your-name.jpg',
    previewClass: 'bg-sky-950 border-sky-800'
  },
  {
    id: 'anime-street-mask',
    name: 'Streetwear: Cyber Mask Girl',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/717/998/HD-wallpaper-anime-style-girl-mask.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/717/998/HD-wallpaper-anime-style-girl-mask.jpg',
    previewClass: 'bg-zinc-850 border-zinc-650'
  },
  {
    id: 'anime-sad-rain',
    name: 'Raining Tears: Cute Crying Pink Hair',
    category: 'anime',
    style: { backgroundImage: 'url("https://w0.peakpx.com/wallpaper/559/385/HD-wallpaper-anime-girl-crying-pink-hair.jpg")' },
    unsplashUrl: 'https://w0.peakpx.com/wallpaper/559/385/HD-wallpaper-anime-girl-crying-pink-hair.jpg',
    previewClass: 'bg-blue-900 border-indigo-700'
  }
];

export interface FontPreset {
  id: string;
  name: string;
  family: string;
  desc: string;
  sample: string;
}

export const FONTS_LIST: FontPreset[] = [
  { id: 'inter', name: 'Inter Sans', family: '"Inter", sans-serif', desc: 'Elegant Swiss precision minimalist style', sample: 'Aa Bb Cc 123' },
  { id: 'plus-jakarta', name: 'Plus Jakarta Sans', family: '"Plus Jakarta Sans", sans-serif', desc: 'Modern geometric & clean style', sample: 'Aa Bb Cc 123' },
  { id: 'space-grotesk', name: 'Space Grotesk', family: '"Space Grotesk", sans-serif', desc: 'Creative monospace hybrid structure', sample: 'Aa Bb Cc 123' },
  { id: 'outfit', name: 'Outfit', family: '"Outfit", sans-serif', desc: 'Soft circular geometric curves', sample: 'Aa Bb Cc 123' },
  { id: 'sora', name: 'Sora', family: '"Sora", sans-serif', desc: 'Bold digital layout aesthetic', sample: 'Aa Bb Cc 123' },
  { id: 'lexend', name: 'Lexend Cozy', family: '"Lexend", sans-serif', desc: 'Readable, comfort-optimized font', sample: 'Aa Bb Cc 123' },
  { id: 'cormorant', name: 'Cormorant Garamond', family: '"Cormorant Garamond", serif', desc: 'Vintage reading editorial serif', sample: 'Aa Bb Cc 123' },
  { id: 'playfair', name: 'Playfair Display', family: '"Playfair Display", serif', desc: 'Aesthetic high-contrast classical luxury', sample: 'Aa Bb Cc 123' },
  { id: 'cinzel', name: 'Cinzel Decorative', family: '"Cinzel", serif', desc: 'Inspirational Roman architecture columns', sample: 'Aa Bb Cc 123' },
  { id: 'caveat', name: 'Caveat Notes', family: '"Caveat", cursive', desc: 'Artistic loose handwriting & diary look', sample: 'Aa Bb Cc 123' },
];

interface AtmosphereSectionProps {
  currentId: string;
  onChangeWallpaper: (id: string) => void;
  currentFontId: string;
  onChangeFont: (id: string) => void;
}

export const AtmosphereSection: React.FC<AtmosphereSectionProps> = ({ 
  currentId, 
  onChangeWallpaper,
  currentFontId,
  onChangeFont 
}) => {
  const categories = [
    {
      id: 'solid-gradient',
      title: 'Minimal Base & Aura Gradients',
      icon: <Disc className="w-4.5 h-4.5 text-indigo-400" />,
      items: WALLPAPERS.filter(w => w.category === 'solid' || w.category === 'gradient')
    },
    {
      id: 'mountains',
      title: 'Nature & Mountains (Foggy Peaks)',
      icon: <Mountain className="w-4.5 h-4.5 text-amber-400" />,
      items: WALLPAPERS.filter(w => w.category === 'mountains')
    },
    {
      id: 'water',
      title: 'Waterfalls & Rivers (Slow Shutter)',
      icon: <Droplets className="w-4.5 h-4.5 text-blue-400" />,
      items: WALLPAPERS.filter(w => w.category === 'water')
    },
    {
      id: 'forests',
      title: 'Green Zones & Forests (Deep Woodland)',
      icon: <TreePine className="w-4.5 h-4.5 text-emerald-400" />,
      items: WALLPAPERS.filter(w => w.category === 'forests')
    },
    {
      id: 'interiors',
      title: 'Architecture & Cozy Study Rooms',
      icon: <Home className="w-4.5 h-4.5 text-cyan-400" />,
      items: WALLPAPERS.filter(w => w.category === 'interiors')
    },
    {
      id: 'space',
      title: 'Cosmic & Deep Space (Galaxies & Nebulas)',
      icon: <Moon className="w-4.5 h-4.5 text-indigo-350" />,
      items: WALLPAPERS.filter(w => w.category === 'space')
    },
    {
      id: 'anime',
      title: 'Anime Domain (Sukuna, Naruto, Jinwoo, Sakura, Makima, Titans)',
      icon: <Tv className="w-4.5 h-4.5 text-rose-450" />,
      items: WALLPAPERS.filter(w => w.category === 'anime')
    }
  ];

  return (
    <div id="atmosphere-setting-section" className="bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-6 backdrop-blur-xl shadow-xl space-y-6">
      
      <div className="flex items-center gap-3 pb-4 border-b border-zinc-900/60">
        <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-500/10 to-violet-500/10 border border-purple-500/20 text-purple-400">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h3 className="font-semibold text-zinc-100 text-base tracking-tight">System Atmosphere Studio</h3>
          <p className="text-xs text-zinc-500 font-sans">Curated wallpapers and premium typography calibrated with 45% dark-overlay for comfortable 12+ hour study cycles.</p>
        </div>
      </div>

      {/* Dynamic Typography (Yozuv Shrifti) Studio */}
      <div className="bg-zinc-950/30 border border-zinc-850 p-4.5 rounded-2xl space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-zinc-900/60">
          <Type className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-zinc-400">
            System Typography & Font Face (Yozuv shrifti)
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {FONTS_LIST.map((font) => (
            <button
              key={font.id}
              onClick={() => {
                FocusAudio.playClick();
                onChangeFont(font.id);
              }}
              style={{ fontFamily: font.family }}
              className={`p-3 rounded-xl border flex flex-col justify-between text-left h-24 overflow-hidden transition-all duration-300 cursor-pointer ${
                currentFontId === font.id
                  ? 'border-cyan-400 ring-2 ring-cyan-500/25 bg-zinc-950/80 shadow-[0_0_15px_rgba(34,211,238,0.06)] scale-[1.02]'
                  : 'border-zinc-850 bg-zinc-950/40 hover:border-zinc-700/80 hover:bg-zinc-950/60'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-xs font-bold text-zinc-150 tracking-tight block truncate max-w-[80%]">
                  {font.name}
                </span>
                <div className="w-3.5 h-3.5 rounded-full border border-zinc-850 bg-zinc-950/90 flex items-center justify-center shrink-0">
                  {currentFontId === font.id && <Check className="w-2 h-2 text-cyan-400 stroke-[3.5]" />}
                </div>
              </div>

              <div className="text-[18px] font-bold tracking-tight text-cyan-400/85 my-1 overflow-hidden h-6 select-none leading-none">
                {font.sample}
              </div>

              <span className="text-[9px] text-zinc-500 line-clamp-1 truncate font-sans">
                {font.desc}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {categories.map((cat) => (
          <div key={cat.id} className="space-y-3">
            <div className="flex items-center gap-2">
              {cat.icon}
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-450">
                {cat.title}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {cat.items.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => {
                    FocusAudio.playClick();
                    onChangeWallpaper(preset.id);
                  }}
                  className={`group relative p-3 rounded-2xl border font-mono text-[11px] flex flex-col justify-between text-left h-24 overflow-hidden transition-all duration-300 cursor-pointer ${
                    currentId === preset.id
                      ? 'border-cyan-400 ring-2 ring-cyan-500/20 bg-zinc-950/80 shadow-[0_0_15px_rgba(34,211,238,0.06)]'
                      : 'border-zinc-850/60 bg-zinc-950/25 hover:border-zinc-700/80 hover:bg-zinc-950/40'
                  }`}
                >
                  {/* Background thumbnail */}
                  {preset.unsplashUrl ? (
                    <>
                      <div 
                        className="absolute inset-0 bg-cover bg-center opacity-30 group-hover:scale-105 group-hover:opacity-45 transition-all duration-500"
                        style={{ backgroundImage: `url(${preset.unsplashUrl})` }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-zinc-950/20 to-transparent" />
                    </>
                  ) : preset.style.backgroundImage ? (
                    <div className="absolute inset-0 opacity-15" style={{ backgroundImage: preset.style.backgroundImage }} />
                  ) : (
                    <div className="absolute inset-0 opacity-10" style={{ backgroundColor: preset.style.backgroundColor }} />
                  )}

                  <div className="relative w-4.5 h-4.5 rounded-full border border-zinc-800 bg-zinc-950/90 flex items-center justify-center ml-auto shadow-sm self-start">
                    {currentId === preset.id && <Check className="w-2.5 h-2.5 text-cyan-400 stroke-[3]" />}
                  </div>

                  <span className="relative text-zinc-350 font-medium tracking-tight text-xs mt-auto group-hover:text-zinc-150 transition-colors drop-shadow-md select-none line-clamp-1 truncate w-full z-15">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
