// Quran Types
export interface Surah {
  id: number;
  name: string;
  nameArabic: string;
  nameTranslation: string;
  versesCount: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface Verse {
  id: number;
  verseKey: string;
  verseNumber: number;
  textUthmani: string;
  textSimple: string;
  translation?: string;
  transliteration?: string;
}

export interface Reciter {
  id: string;
  name: string;
  nameArabic: string;
  style: string;
  quality: string;
  folderPath: string;
}

export interface Translation {
  id: number;
  name: string;
  language: string;
  languageCode: string;
}

// Video Generation Types
export interface BackgroundOption {
  id: string;
  name: string;
  nameArabic: string;
  type: 'gradient' | 'pattern' | 'solid' | 'image';
  value: string;
  preview: string;
}

export interface TextStyle {
  fontFamily: string;
  fontSize: number;
  color: string;
  textAlign: 'center' | 'right' | 'left';
  lineHeight: number;
}

export interface VideoSettings {
  width: number;
  height: number;
  fps: number;
  quality: '720p' | '1080p';
  format: 'mp4';
}

export interface ProjectState {
  // Content Selection
  selectedSurah: Surah | null;
  selectedVerses: Verse[];
  startVerse: number;
  endVerse: number;
  
  // Audio
  selectedReciter: Reciter | null;
  audioUrls: string[];
  
  // Translations
  showTranslation: boolean;
  selectedTranslation: Translation | null;
  
  // Background
  selectedBackground: BackgroundOption | null;
  customBackgroundUrl: string | null;
  overlayOpacity: number;
  overlayColor: string;
  
  // Text Styling
  arabicStyle: TextStyle;
  translationStyle: TextStyle;
  
  // Animation
  animationType: 'fade' | 'typewriter' | 'slide' | 'none';
  
  // Watermark
  showWatermark: boolean;
  watermarkText: string;
  
  // Video Settings
  videoSettings: VideoSettings;
}

export interface RenderProgress {
  stage: 'preparing' | 'loading-audio' | 'rendering' | 'encoding' | 'complete' | 'error';
  progress: number;
  message: string;
}
