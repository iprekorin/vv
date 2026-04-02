import { create } from 'zustand';
import { Surah, Verse, Reciter, BackgroundOption, Translation, RenderProgress } from '../types';
import { backgrounds } from '../data/backgrounds';
import { reciters } from '../data/reciters';

interface AppState {
  // UI State
  currentStep: number;
  setCurrentStep: (step: number) => void;
  
  // Content Selection
  selectedSurah: Surah | null;
  setSelectedSurah: (surah: Surah | null) => void;
  
  verses: Verse[];
  setVerses: (verses: Verse[]) => void;
  
  selectedVerses: Verse[];
  setSelectedVerses: (verses: Verse[]) => void;
  
  startVerse: number;
  endVerse: number;
  setVerseRange: (start: number, end: number) => void;
  
  // Audio
  selectedReciter: Reciter | null;
  setSelectedReciter: (reciter: Reciter | null) => void;
  
  isAudioLoading: boolean;
  setIsAudioLoading: (loading: boolean) => void;
  
  audioPreviewUrl: string | null;
  setAudioPreviewUrl: (url: string | null) => void;
  
  // Translations
  showTranslation: boolean;
  setShowTranslation: (show: boolean) => void;
  
  selectedTranslation: Translation | null;
  setSelectedTranslation: (translation: Translation | null) => void;
  
  // Background
  selectedBackground: BackgroundOption;
  setSelectedBackground: (bg: BackgroundOption) => void;
  
  customBackgroundUrl: string | null;
  setCustomBackgroundUrl: (url: string | null) => void;
  
  overlayOpacity: number;
  setOverlayOpacity: (opacity: number) => void;
  
  // Text Styling
  arabicFontFamily: string;
  setArabicFontFamily: (font: string) => void;
  
  arabicFontSize: number;
  setArabicFontSize: (size: number) => void;
  
  arabicTextColor: string;
  setArabicTextColor: (color: string) => void;
  
  translationFontSize: number;
  setTranslationFontSize: (size: number) => void;
  
  translationTextColor: string;
  setTranslationTextColor: (color: string) => void;
  
  // Animation
  animationType: 'fade' | 'typewriter' | 'slide' | 'none';
  setAnimationType: (type: 'fade' | 'typewriter' | 'slide' | 'none') => void;
  
  // Watermark
  showWatermark: boolean;
  setShowWatermark: (show: boolean) => void;
  
  watermarkText: string;
  setWatermarkText: (text: string) => void;
  
  // Video Settings
  videoQuality: '720p' | '1080p';
  setVideoQuality: (quality: '720p' | '1080p') => void;
  
  // Rendering
  isRendering: boolean;
  setIsRendering: (rendering: boolean) => void;
  
  renderProgress: RenderProgress;
  setRenderProgress: (progress: RenderProgress) => void;
  
  // Preview
  isPreviewPlaying: boolean;
  setIsPreviewPlaying: (playing: boolean) => void;
  
  currentPreviewVerse: number;
  setCurrentPreviewVerse: (index: number) => void;
  
  // Reset
  resetProject: () => void;
}

const initialRenderProgress: RenderProgress = {
  stage: 'preparing',
  progress: 0,
  message: ''
};

export const useStore = create<AppState>((set) => ({
  // UI State
  currentStep: 1,
  setCurrentStep: (step) => set({ currentStep: step }),
  
  // Content Selection
  selectedSurah: null,
  setSelectedSurah: (surah) => set({ 
    selectedSurah: surah, 
    verses: [], 
    selectedVerses: [],
    startVerse: 1,
    endVerse: surah?.versesCount || 1
  }),
  
  verses: [],
  setVerses: (verses) => set({ verses }),
  
  selectedVerses: [],
  setSelectedVerses: (verses) => set({ selectedVerses: verses }),
  
  startVerse: 1,
  endVerse: 1,
  setVerseRange: (start, end) => set({ startVerse: start, endVerse: end }),
  
  // Audio
  selectedReciter: reciters[0],
  setSelectedReciter: (reciter) => set({ selectedReciter: reciter }),
  
  isAudioLoading: false,
  setIsAudioLoading: (loading) => set({ isAudioLoading: loading }),
  
  audioPreviewUrl: null,
  setAudioPreviewUrl: (url) => set({ audioPreviewUrl: url }),
  
  // Translations
  showTranslation: true,
  setShowTranslation: (show) => set({ showTranslation: show }),
  
  selectedTranslation: { id: 131, name: "Sahih International", language: "English", languageCode: "en" },
  setSelectedTranslation: (translation) => set({ selectedTranslation: translation }),
  
  // Background
  selectedBackground: backgrounds[0],
  setSelectedBackground: (bg) => set({ selectedBackground: bg }),
  
  customBackgroundUrl: null,
  setCustomBackgroundUrl: (url) => set({ customBackgroundUrl: url }),
  
  overlayOpacity: 0.3,
  setOverlayOpacity: (opacity) => set({ overlayOpacity: opacity }),
  
  // Text Styling
  arabicFontFamily: "'Amiri', serif",
  setArabicFontFamily: (font) => set({ arabicFontFamily: font }),
  
  arabicFontSize: 42,
  setArabicFontSize: (size) => set({ arabicFontSize: size }),
  
  arabicTextColor: '#ffffff',
  setArabicTextColor: (color) => set({ arabicTextColor: color }),
  
  translationFontSize: 20,
  setTranslationFontSize: (size) => set({ translationFontSize: size }),
  
  translationTextColor: '#e0e0e0',
  setTranslationTextColor: (color) => set({ translationTextColor: color }),
  
  // Animation
  animationType: 'fade',
  setAnimationType: (type) => set({ animationType: type }),
  
  // Watermark
  showWatermark: false,
  setShowWatermark: (show) => set({ showWatermark: show }),
  
  watermarkText: '',
  setWatermarkText: (text) => set({ watermarkText: text }),
  
  // Video Settings
  videoQuality: '1080p',
  setVideoQuality: (quality) => set({ videoQuality: quality }),
  
  // Rendering
  isRendering: false,
  setIsRendering: (rendering) => set({ isRendering: rendering }),
  
  renderProgress: initialRenderProgress,
  setRenderProgress: (progress) => set({ renderProgress: progress }),
  
  // Preview
  isPreviewPlaying: false,
  setIsPreviewPlaying: (playing) => set({ isPreviewPlaying: playing }),
  
  currentPreviewVerse: 0,
  setCurrentPreviewVerse: (index) => set({ currentPreviewVerse: index }),
  
  // Reset
  resetProject: () => set({
    currentStep: 1,
    selectedSurah: null,
    verses: [],
    selectedVerses: [],
    startVerse: 1,
    endVerse: 1,
    selectedReciter: reciters[0],
    isAudioLoading: false,
    audioPreviewUrl: null,
    showTranslation: true,
    selectedTranslation: { id: 131, name: "Sahih International", language: "English", languageCode: "en" },
    selectedBackground: backgrounds[0],
    customBackgroundUrl: null,
    overlayOpacity: 0.3,
    arabicFontFamily: "'Amiri', serif",
    arabicFontSize: 42,
    arabicTextColor: '#ffffff',
    translationFontSize: 20,
    translationTextColor: '#e0e0e0',
    animationType: 'fade',
    showWatermark: false,
    watermarkText: '',
    videoQuality: '1080p',
    isRendering: false,
    renderProgress: initialRenderProgress,
    isPreviewPlaying: false,
    currentPreviewVerse: 0
  })
}));
