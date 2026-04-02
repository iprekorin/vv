import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward, ChevronRight, ChevronLeft, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { getAudioUrl, getVerseEndMarker } from '../utils/api';
import { cn } from '../utils/cn';

export const VideoPreview: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    selectedSurah,
    selectedReciter,
    selectedVerses,
    selectedBackground,
    customBackgroundUrl,
    overlayOpacity,
    arabicFontFamily,
    arabicFontSize,
    arabicTextColor,
    translationFontSize,
    translationTextColor,
    showTranslation,
    animationType,
    showWatermark,
    watermarkText,
    setCurrentStep
  } = useStore();

  const currentVerse = selectedVerses[currentVerseIndex];

  const getBackgroundStyle = useCallback(() => {
    if (customBackgroundUrl) {
      return {
        backgroundImage: `url(${customBackgroundUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      };
    }
    if (selectedBackground) {
      if (selectedBackground.type === 'solid') {
        return { backgroundColor: selectedBackground.value };
      }
      return { background: selectedBackground.value };
    }
    return { backgroundColor: '#1a1a2e' };
  }, [customBackgroundUrl, selectedBackground]);

  const loadAndPlayAudio = useCallback(async () => {
    if (!selectedReciter || !selectedSurah || !currentVerse) return;

    setIsLoading(true);
    setAudioError(null);

    // Clean up previous audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    const audioUrl = getAudioUrl(selectedReciter, selectedSurah.id, currentVerse.verseNumber);
    const audio = new Audio(audioUrl);
    audio.crossOrigin = 'anonymous';
    audio.muted = isMuted;

    audio.oncanplaythrough = () => {
      setIsLoading(false);
      audio.play().catch(err => {
        console.error('Play error:', err);
        setIsPlaying(false);
      });
    };

    audio.onended = () => {
      // Move to next verse
      if (currentVerseIndex < selectedVerses.length - 1) {
        setCurrentVerseIndex(prev => prev + 1);
      } else {
        setIsPlaying(false);
        setCurrentVerseIndex(0);
      }
    };

    audio.onerror = () => {
      setIsLoading(false);
      setAudioError('Failed to load audio. Please try again.');
      setIsPlaying(false);
    };

    audioRef.current = audio;
    audio.load();
  }, [selectedReciter, selectedSurah, currentVerse, currentVerseIndex, selectedVerses.length, isMuted]);

  useEffect(() => {
    if (isPlaying && currentVerse) {
      loadAndPlayAudio();
    }
  }, [isPlaying, currentVerseIndex]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handlePlayPause = () => {
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  const handlePrevVerse = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setCurrentVerseIndex(prev => Math.max(0, prev - 1));
    setIsPlaying(false);
  };

  const handleNextVerse = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setCurrentVerseIndex(prev => Math.min(selectedVerses.length - 1, prev + 1));
    setIsPlaying(false);
  };

  const getAnimationVariants = () => {
    switch (animationType) {
      case 'fade':
        return {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          exit: { opacity: 0 },
          transition: { duration: 0.5 }
        };
      case 'slide':
        return {
          initial: { opacity: 0, y: 30 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: -30 },
          transition: { duration: 0.5 }
        };
      case 'typewriter':
        return {
          initial: { opacity: 0, scale: 0.95 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 0.95 },
          transition: { duration: 0.3 }
        };
      default:
        return {
          initial: {},
          animate: {},
          exit: {},
          transition: { duration: 0 }
        };
    }
  };

  const animationProps = getAnimationVariants();

  if (!selectedSurah || !selectedReciter || selectedVerses.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <p className="text-slate-400">Please complete the previous steps to preview your video.</p>
        <button
          onClick={() => setCurrentStep(1)}
          className="mt-4 px-6 py-3 bg-amber-500 text-slate-900 rounded-xl font-semibold"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          معاينة الفيديو
        </h2>
        <p className="text-slate-400">
          Preview your Quran recitation video before exporting
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
        {/* Video Preview Container */}
        <div className="flex-shrink-0">
          <div
            ref={containerRef}
            className="relative w-[300px] h-[534px] sm:w-[360px] sm:h-[640px] rounded-3xl overflow-hidden shadow-2xl mx-auto"
            style={getBackgroundStyle()}
          >
            {/* Overlay */}
            <div
              className="absolute inset-0"
              style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})` }}
            />

            {/* Content */}
            <div className="relative h-full flex flex-col items-center justify-center p-6 z-10">
              {/* Surah Name */}
              <div className="absolute top-6 left-0 right-0 text-center">
                <p className="text-amber-400/80 text-sm font-arabic">
                  {selectedSurah.nameArabic}
                </p>
                <p className="text-white/60 text-xs mt-1">
                  {selectedSurah.name}
                </p>
              </div>

              {/* Verse Content */}
              <AnimatePresence mode="wait">
                {currentVerse && (
                  <motion.div
                    key={currentVerse.verseKey}
                    {...animationProps}
                    className="text-center space-y-6 px-2"
                  >
                    {/* Arabic Text */}
                    <p
                      className="font-arabic leading-[2] text-center"
                      dir="rtl"
                      style={{
                        fontFamily: arabicFontFamily,
                        fontSize: `${arabicFontSize * 0.7}px`,
                        color: arabicTextColor,
                        textShadow: '0 2px 10px rgba(0,0,0,0.5)'
                      }}
                    >
                      {currentVerse.textUthmani}
                      <span className="mx-2 text-amber-400">
                        {getVerseEndMarker(currentVerse.verseNumber)}
                      </span>
                    </p>

                    {/* Translation */}
                    {showTranslation && currentVerse.translation && (
                      <p
                        className="text-center max-w-[90%] mx-auto"
                        style={{
                          fontSize: `${translationFontSize * 0.8}px`,
                          color: translationTextColor,
                          textShadow: '0 1px 4px rgba(0,0,0,0.5)'
                        }}
                      >
                        {currentVerse.translation}
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Loading Indicator */}
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <Loader2 size={40} className="text-amber-400 animate-spin" />
                </div>
              )}

              {/* Verse Counter */}
              <div className="absolute bottom-16 left-0 right-0 text-center">
                <p className="text-white/60 text-sm">
                  Verse {currentVerseIndex + 1} of {selectedVerses.length}
                </p>
              </div>

              {/* Watermark */}
              {showWatermark && watermarkText && (
                <div className="absolute bottom-6 right-4">
                  <p className="text-white/40 text-xs">{watermarkText}</p>
                </div>
              )}
            </div>

            {/* Reciter Badge */}
            <div className="absolute bottom-6 left-4">
              <p className="text-white/40 text-xs font-arabic">
                {selectedReciter.nameArabic}
              </p>
            </div>
          </div>

          {/* Playback Controls */}
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              onClick={handlePrevVerse}
              disabled={currentVerseIndex === 0}
              className="p-3 rounded-full bg-slate-700 text-white hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <SkipBack size={20} />
            </button>

            <button
              onClick={handlePlayPause}
              className="p-4 rounded-full bg-amber-500 text-slate-900 hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/30"
            >
              {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
            </button>

            <button
              onClick={handleNextVerse}
              disabled={currentVerseIndex === selectedVerses.length - 1}
              className="p-3 rounded-full bg-slate-700 text-white hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <SkipForward size={20} />
            </button>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-3 rounded-full bg-slate-700 text-white hover:bg-slate-600 transition-all"
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          </div>

          {/* Error Message */}
          {audioError && (
            <p className="mt-2 text-red-400 text-sm text-center">{audioError}</p>
          )}
        </div>

        {/* Info Panel */}
        <div className="flex-1 max-w-md space-y-4">
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
            <h3 className="text-white font-semibold mb-3">Video Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Surah</span>
                <span className="text-white">{selectedSurah.name} ({selectedSurah.nameArabic})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Verses</span>
                <span className="text-white">
                  {selectedVerses[0]?.verseNumber} - {selectedVerses[selectedVerses.length - 1]?.verseNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Reciter</span>
                <span className="text-white">{selectedReciter.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Animation</span>
                <span className="text-white capitalize">{animationType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Translation</span>
                <span className="text-white">{showTranslation ? 'Enabled' : 'Disabled'}</span>
              </div>
            </div>
          </div>

          {/* Verse List */}
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
            <h3 className="text-white font-semibold mb-3">Verses ({selectedVerses.length})</h3>
            <div className="max-h-[200px] overflow-y-auto space-y-2 custom-scrollbar">
              {selectedVerses.map((verse, index) => (
                <button
                  key={verse.id}
                  onClick={() => {
                    if (audioRef.current) {
                      audioRef.current.pause();
                    }
                    setCurrentVerseIndex(index);
                    setIsPlaying(false);
                  }}
                  className={cn(
                    "w-full p-2 rounded-lg text-left transition-all duration-200",
                    currentVerseIndex === index
                      ? "bg-amber-500/20 border border-amber-500/50"
                      : "bg-slate-700/30 hover:bg-slate-700/50"
                  )}
                >
                  <p className="text-amber-400 text-xs">{verse.verseKey}</p>
                  <p className="text-white text-sm font-arabic truncate" dir="rtl">
                    {verse.textUthmani.slice(0, 50)}...
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-4 max-w-2xl mx-auto">
        <button
          onClick={() => setCurrentStep(3)}
          className="flex-1 py-4 rounded-xl font-semibold bg-slate-700 text-white hover:bg-slate-600 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <ChevronLeft size={20} />
          <span>Back to Customize</span>
        </button>
        <button
          onClick={() => setCurrentStep(5)}
          className="flex-1 py-4 rounded-xl font-semibold bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 hover:from-amber-400 hover:to-amber-500 shadow-lg shadow-amber-500/25 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <span>Export Video</span>
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};
