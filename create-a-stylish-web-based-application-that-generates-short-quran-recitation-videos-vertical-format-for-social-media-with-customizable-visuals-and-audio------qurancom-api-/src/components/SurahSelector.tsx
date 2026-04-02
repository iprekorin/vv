import React, { useState, useEffect, useCallback } from 'react';
import { Search, BookOpen, ChevronRight, Loader2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { surahs } from '../data/surahs';
import { translations } from '../data/reciters';
import { fetchVerses } from '../utils/api';
import { cn } from '../utils/cn';
import { Surah } from '../types';

export const SurahSelector: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingVerses, setIsLoadingVerses] = useState(false);
  
  const {
    selectedSurah,
    setSelectedSurah,
    verses,
    setVerses,
    startVerse,
    endVerse,
    setVerseRange,
    setSelectedVerses,
    showTranslation,
    setShowTranslation,
    selectedTranslation,
    setSelectedTranslation,
    setCurrentStep
  } = useStore();

  const filteredSurahs = surahs.filter(surah =>
    surah.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    surah.nameArabic.includes(searchQuery) ||
    surah.nameTranslation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    surah.id.toString() === searchQuery
  );

  const handleSurahSelect = useCallback(async (surah: Surah) => {
    setSelectedSurah(surah);
    setIsLoadingVerses(true);
    
    try {
      const fetchedVerses = await fetchVerses(
        surah.id,
        selectedTranslation?.id || 131
      );
      setVerses(fetchedVerses);
      setVerseRange(1, Math.min(surah.versesCount, 5)); // Default to first 5 verses or less
    } catch (error) {
      console.error('Failed to fetch verses:', error);
    } finally {
      setIsLoadingVerses(false);
    }
  }, [selectedTranslation, setSelectedSurah, setVerses, setVerseRange]);

  const handleTranslationChange = useCallback(async (translationId: number) => {
    const translation = translations.find(t => t.id === translationId);
    if (translation) {
      setSelectedTranslation(translation);
      
      if (selectedSurah) {
        setIsLoadingVerses(true);
        try {
          const fetchedVerses = await fetchVerses(selectedSurah.id, translationId);
          setVerses(fetchedVerses);
        } catch (error) {
          console.error('Failed to fetch verses with new translation:', error);
        } finally {
          setIsLoadingVerses(false);
        }
      }
    }
  }, [selectedSurah, setSelectedTranslation, setVerses]);

  useEffect(() => {
    if (verses.length > 0) {
      const selected = verses.filter(
        v => v.verseNumber >= startVerse && v.verseNumber <= endVerse
      );
      setSelectedVerses(selected);
    }
  }, [startVerse, endVerse, verses, setSelectedVerses]);

  const canProceed = selectedSurah && verses.length > 0 && startVerse <= endVerse;

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          اختر السورة والآيات
        </h2>
        <p className="text-slate-400">
          Select the Surah and verses you want to include in your video
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Surah Selection */}
        <div className="space-y-4">
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <BookOpen size={20} className="text-amber-400" />
              <span>Select Surah</span>
              <span className="text-amber-400 font-arabic">اختيار السورة</span>
            </h3>
            
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search by name, number, or Arabic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
              />
            </div>

            {/* Surah List */}
            <div className="h-[400px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {filteredSurahs.map((surah) => (
                <button
                  key={surah.id}
                  onClick={() => handleSurahSelect(surah)}
                  className={cn(
                    "w-full p-3 rounded-xl flex items-center justify-between transition-all duration-200",
                    selectedSurah?.id === surah.id
                      ? "bg-gradient-to-r from-amber-500/20 to-amber-600/20 border border-amber-500/50"
                      : "bg-slate-700/30 hover:bg-slate-700/50 border border-transparent"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold",
                        selectedSurah?.id === surah.id
                          ? "bg-amber-500 text-slate-900"
                          : "bg-slate-600 text-white"
                      )}
                    >
                      {surah.id}
                    </div>
                    <div className="text-left">
                      <p className="text-white font-medium">{surah.name}</p>
                      <p className="text-slate-400 text-sm">{surah.nameTranslation}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-amber-400 font-arabic text-lg">{surah.nameArabic}</p>
                    <p className="text-slate-500 text-xs">{surah.versesCount} verses</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Verse Selection & Translation */}
        <div className="space-y-4">
          {/* Translation Settings */}
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
            <h3 className="text-lg font-semibold text-white mb-4">
              Translation Settings
            </h3>
            
            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTranslation}
                  onChange={(e) => setShowTranslation(e.target.checked)}
                  className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-amber-500 focus:ring-amber-500/50"
                />
                <span className="text-white">Show Translation</span>
              </label>

              {showTranslation && (
                <select
                  value={selectedTranslation?.id || 131}
                  onChange={(e) => handleTranslationChange(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                >
                  {translations.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.language})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Verse Range */}
          {selectedSurah && (
            <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">
                Select Verse Range
                <span className="text-slate-400 text-sm font-normal ml-2">
                  (1 - {selectedSurah.versesCount} verses)
                </span>
              </h3>

              {isLoadingVerses ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="animate-spin text-amber-400" size={32} />
                  <span className="text-slate-400 ml-3">Loading verses...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-slate-400 text-sm mb-1 block">From Verse</label>
                      <input
                        type="number"
                        min={1}
                        max={selectedSurah.versesCount}
                        value={startVerse}
                        onChange={(e) => setVerseRange(
                          Math.max(1, Math.min(Number(e.target.value), selectedSurah.versesCount)),
                          endVerse
                        )}
                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 text-sm mb-1 block">To Verse</label>
                      <input
                        type="number"
                        min={startVerse}
                        max={selectedSurah.versesCount}
                        value={endVerse}
                        onChange={(e) => setVerseRange(
                          startVerse,
                          Math.max(startVerse, Math.min(Number(e.target.value), selectedSurah.versesCount))
                        )}
                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-700/30 rounded-xl p-3 text-center">
                    <span className="text-slate-400">Selected: </span>
                    <span className="text-amber-400 font-semibold">
                      {endVerse - startVerse + 1} verse{endVerse - startVerse !== 0 ? 's' : ''}
                    </span>
                  </div>

                  {/* Preview Selected Verses */}
                  <div className="max-h-[250px] overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                    {verses
                      .filter(v => v.verseNumber >= startVerse && v.verseNumber <= endVerse)
                      .map((verse) => (
                        <div
                          key={verse.id}
                          className="bg-slate-700/30 rounded-xl p-3 border border-slate-600/50"
                        >
                          <div className="flex items-start gap-2">
                            <span className="text-amber-400 font-mono text-sm shrink-0">
                              {verse.verseKey}
                            </span>
                            <div className="space-y-2">
                              <p className="text-white font-arabic text-right text-lg leading-loose" dir="rtl">
                                {verse.textUthmani}
                              </p>
                              {showTranslation && verse.translation && (
                                <p className="text-slate-400 text-sm">
                                  {verse.translation}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Continue Button */}
          <button
            onClick={() => setCurrentStep(2)}
            disabled={!canProceed}
            className={cn(
              "w-full py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 transition-all duration-300",
              canProceed
                ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 hover:from-amber-400 hover:to-amber-500 shadow-lg shadow-amber-500/25"
                : "bg-slate-700 text-slate-500 cursor-not-allowed"
            )}
          >
            <span>Continue to Reciter Selection</span>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
