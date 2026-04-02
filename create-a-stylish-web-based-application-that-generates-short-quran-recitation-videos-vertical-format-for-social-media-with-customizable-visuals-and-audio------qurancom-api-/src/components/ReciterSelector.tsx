import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, ChevronRight, ChevronLeft, Loader2, Check } from 'lucide-react';
import { useStore } from '../store/useStore';
import { reciters } from '../data/reciters';
import { getAudioUrl } from '../utils/api';
import { cn } from '../utils/cn';
import { Reciter } from '../types';

export const ReciterSelector: React.FC = () => {
  const [playingReciter, setPlayingReciter] = useState<string | null>(null);
  const [loadingAudio, setLoadingAudio] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const {
    selectedSurah,
    selectedReciter,
    setSelectedReciter,
    startVerse,
    setCurrentStep
  } = useStore();

  const handlePlayPreview = async (reciter: Reciter) => {
    if (!selectedSurah) return;

    // Stop current audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    if (playingReciter === reciter.id) {
      setPlayingReciter(null);
      return;
    }

    setLoadingAudio(reciter.id);
    
    const audioUrl = getAudioUrl(reciter, selectedSurah.id, startVerse);
    const audio = new Audio(audioUrl);
    audio.crossOrigin = 'anonymous';
    
    audio.oncanplaythrough = () => {
      setLoadingAudio(null);
      setPlayingReciter(reciter.id);
      audio.play();
    };

    audio.onended = () => {
      setPlayingReciter(null);
    };

    audio.onerror = () => {
      setLoadingAudio(null);
      setPlayingReciter(null);
      console.error('Failed to load audio preview');
    };

    audioRef.current = audio;
    audio.load();
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleSelectReciter = (reciter: Reciter) => {
    setSelectedReciter(reciter);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingReciter(null);
  };

  const canProceed = selectedReciter !== null;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          اختر القارئ
        </h2>
        <p className="text-slate-400">
          Select your preferred Quran reciter for the video
        </p>
        {selectedSurah && (
          <p className="text-amber-400 text-sm">
            Previewing: Surah {selectedSurah.name} ({selectedSurah.nameArabic}), Verse {startVerse}
          </p>
        )}
      </div>

      {/* Reciter Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reciters.map((reciter) => (
          <div
            key={reciter.id}
            className={cn(
              "relative bg-slate-800/50 rounded-2xl p-4 border transition-all duration-300 cursor-pointer group",
              selectedReciter?.id === reciter.id
                ? "border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/10"
                : "border-slate-700/50 hover:border-slate-600 hover:bg-slate-700/30"
            )}
            onClick={() => handleSelectReciter(reciter)}
          >
            {/* Selection Indicator */}
            {selectedReciter?.id === reciter.id && (
              <div className="absolute top-3 right-3 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
                <Check size={14} className="text-slate-900" />
              </div>
            )}

            <div className="space-y-3">
              {/* Reciter Info */}
              <div>
                <h3 className="text-white font-semibold">{reciter.name}</h3>
                <p className="text-amber-400 font-arabic text-lg">{reciter.nameArabic}</p>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 bg-slate-700/50 rounded-lg text-xs text-slate-300">
                  {reciter.style}
                </span>
                <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg text-xs">
                  {reciter.quality}
                </span>
              </div>

              {/* Preview Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlayPreview(reciter);
                }}
                className={cn(
                  "w-full py-2 rounded-xl flex items-center justify-center gap-2 transition-all duration-200",
                  playingReciter === reciter.id
                    ? "bg-amber-500 text-slate-900"
                    : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                )}
              >
                {loadingAudio === reciter.id ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : playingReciter === reciter.id ? (
                  <>
                    <Pause size={18} />
                    <span>Stop Preview</span>
                  </>
                ) : (
                  <>
                    <Play size={18} />
                    <span>Preview</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Audio Info */}
      {playingReciter && (
        <div className="flex items-center justify-center gap-3 text-slate-400">
          <Volume2 size={18} className="text-amber-400 animate-pulse" />
          <span>
            Playing preview from {reciters.find(r => r.id === playingReciter)?.name}
          </span>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex gap-4">
        <button
          onClick={() => setCurrentStep(1)}
          className="flex-1 py-4 rounded-xl font-semibold bg-slate-700 text-white hover:bg-slate-600 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <ChevronLeft size={20} />
          <span>Back</span>
        </button>
        <button
          onClick={() => setCurrentStep(3)}
          disabled={!canProceed}
          className={cn(
            "flex-1 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-300",
            canProceed
              ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 hover:from-amber-400 hover:to-amber-500 shadow-lg shadow-amber-500/25"
              : "bg-slate-700 text-slate-500 cursor-not-allowed"
          )}
        >
          <span>Continue to Customize</span>
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};
