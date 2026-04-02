import { BackgroundOption } from '../types';

export const backgrounds: BackgroundOption[] = [
  // Gradients
  {
    id: 'gradient_night',
    name: 'Night Sky',
    nameArabic: 'سماء الليل',
    type: 'gradient',
    value: 'linear-gradient(180deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
    preview: 'linear-gradient(180deg, #0f0c29 0%, #302b63 50%, #24243e 100%)'
  },
  {
    id: 'gradient_ocean',
    name: 'Ocean Depth',
    nameArabic: 'أعماق المحيط',
    type: 'gradient',
    value: 'linear-gradient(180deg, #1a2a6c 0%, #2d4a6e 50%, #3b7a57 100%)',
    preview: 'linear-gradient(180deg, #1a2a6c 0%, #2d4a6e 50%, #3b7a57 100%)'
  },
  {
    id: 'gradient_sunset',
    name: 'Sunset',
    nameArabic: 'غروب الشمس',
    type: 'gradient',
    value: 'linear-gradient(180deg, #4a1b4d 0%, #c94b4b 50%, #f8b739 100%)',
    preview: 'linear-gradient(180deg, #4a1b4d 0%, #c94b4b 50%, #f8b739 100%)'
  },
  {
    id: 'gradient_emerald',
    name: 'Emerald',
    nameArabic: 'زمردي',
    type: 'gradient',
    value: 'linear-gradient(180deg, #0d3a2f 0%, #11553e 50%, #17714f 100%)',
    preview: 'linear-gradient(180deg, #0d3a2f 0%, #11553e 50%, #17714f 100%)'
  },
  {
    id: 'gradient_royal',
    name: 'Royal Blue',
    nameArabic: 'أزرق ملكي',
    type: 'gradient',
    value: 'linear-gradient(180deg, #141e30 0%, #1e3a5f 50%, #243b55 100%)',
    preview: 'linear-gradient(180deg, #141e30 0%, #1e3a5f 50%, #243b55 100%)'
  },
  {
    id: 'gradient_golden',
    name: 'Golden Hour',
    nameArabic: 'الساعة الذهبية',
    type: 'gradient',
    value: 'linear-gradient(180deg, #3d3522 0%, #5c4d2e 50%, #8b7355 100%)',
    preview: 'linear-gradient(180deg, #3d3522 0%, #5c4d2e 50%, #8b7355 100%)'
  },
  {
    id: 'gradient_midnight',
    name: 'Midnight',
    nameArabic: 'منتصف الليل',
    type: 'gradient',
    value: 'linear-gradient(180deg, #020024 0%, #090979 50%, #00d4ff 100%)',
    preview: 'linear-gradient(180deg, #020024 0%, #090979 50%, #00d4ff 100%)'
  },
  {
    id: 'gradient_forest',
    name: 'Forest',
    nameArabic: 'غابة',
    type: 'gradient',
    value: 'linear-gradient(180deg, #134e5e 0%, #2d5a27 50%, #1d4e1d 100%)',
    preview: 'linear-gradient(180deg, #134e5e 0%, #2d5a27 50%, #1d4e1d 100%)'
  },

  // Islamic Patterns
  {
    id: 'pattern_geometric',
    name: 'Islamic Geometric',
    nameArabic: 'زخرفة إسلامية',
    type: 'pattern',
    value: `linear-gradient(135deg, rgba(30, 60, 90, 0.9) 0%, rgba(20, 40, 60, 0.95) 100%), 
            repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(255,215,0,0.1) 40px, rgba(255,215,0,0.1) 80px),
            repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,215,0,0.1) 40px, rgba(255,215,0,0.1) 80px)`,
    preview: 'linear-gradient(135deg, #1e3c5a 0%, #14283c 100%)'
  },
  {
    id: 'pattern_stars',
    name: 'Starry Pattern',
    nameArabic: 'نجوم',
    type: 'pattern',
    value: `radial-gradient(ellipse at 20% 30%, rgba(255,255,255,0.1) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 70%, rgba(255,255,255,0.1) 0%, transparent 50%),
            linear-gradient(180deg, #0a0a20 0%, #1a1a40 100%)`,
    preview: 'linear-gradient(180deg, #0a0a20 0%, #1a1a40 100%)'
  },
  {
    id: 'pattern_arabesque',
    name: 'Arabesque',
    nameArabic: 'أرابيسك',
    type: 'pattern',
    value: `radial-gradient(circle at 25% 25%, rgba(212, 175, 55, 0.15) 0%, transparent 40%),
            radial-gradient(circle at 75% 75%, rgba(212, 175, 55, 0.15) 0%, transparent 40%),
            linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)`,
    preview: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)'
  },

  // Solid Colors
  {
    id: 'solid_black',
    name: 'Pure Black',
    nameArabic: 'أسود',
    type: 'solid',
    value: '#000000',
    preview: '#000000'
  },
  {
    id: 'solid_navy',
    name: 'Navy Blue',
    nameArabic: 'كحلي',
    type: 'solid',
    value: '#0a1628',
    preview: '#0a1628'
  },
  {
    id: 'solid_dark_green',
    name: 'Dark Green',
    nameArabic: 'أخضر داكن',
    type: 'solid',
    value: '#0d2818',
    preview: '#0d2818'
  },
  {
    id: 'solid_burgundy',
    name: 'Burgundy',
    nameArabic: 'عنابي',
    type: 'solid',
    value: '#4a0d0d',
    preview: '#4a0d0d'
  },
  {
    id: 'solid_charcoal',
    name: 'Charcoal',
    nameArabic: 'فحمي',
    type: 'solid',
    value: '#1a1a1a',
    preview: '#1a1a1a'
  },
  {
    id: 'solid_deep_purple',
    name: 'Deep Purple',
    nameArabic: 'بنفسجي داكن',
    type: 'solid',
    value: '#1a0d2e',
    preview: '#1a0d2e'
  }
];

export const fontOptions = [
  { id: 'amiri', name: 'Amiri', nameArabic: 'أميري', family: "'Amiri', serif" },
  { id: 'scheherazade', name: 'Scheherazade New', nameArabic: 'شهرزاد', family: "'Scheherazade New', serif" },
  { id: 'lateef', name: 'Lateef', nameArabic: 'لطيف', family: "'Lateef', serif" },
  { id: 'noto_naskh', name: 'Noto Naskh Arabic', nameArabic: 'نوتو نسخ', family: "'Noto Naskh Arabic', serif" },
  { id: 'noto_kufi', name: 'Noto Kufi Arabic', nameArabic: 'نوتو كوفي', family: "'Noto Kufi Arabic', sans-serif" },
  { id: 'arabic_typesetting', name: 'Traditional Arabic', nameArabic: 'عربي تقليدي', family: "'Traditional Arabic', 'Amiri', serif" }
];

export const animationTypes = [
  { id: 'fade', name: 'Fade In', nameArabic: 'تلاشي' },
  { id: 'typewriter', name: 'Word by Word', nameArabic: 'كلمة بكلمة' },
  { id: 'slide', name: 'Slide Up', nameArabic: 'انزلاق للأعلى' },
  { id: 'none', name: 'No Animation', nameArabic: 'بدون حركة' }
];
