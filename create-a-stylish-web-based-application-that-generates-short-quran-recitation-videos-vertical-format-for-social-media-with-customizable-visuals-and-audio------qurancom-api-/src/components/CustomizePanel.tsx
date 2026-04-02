import React, { useState } from 'react';
import { Palette, Type, Image, Sparkles, ChevronRight, ChevronLeft, Upload, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { backgrounds, fontOptions, animationTypes } from '../data/backgrounds';
import { cn } from '../utils/cn';

type Tab = 'background' | 'typography' | 'animation' | 'watermark';

export const CustomizePanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('background');
  const [customBgPreview, setCustomBgPreview] = useState<string | null>(null);

  const {
    selectedBackground,
    setSelectedBackground,
    customBackgroundUrl,
    setCustomBackgroundUrl,
    overlayOpacity,
    setOverlayOpacity,
    arabicFontFamily,
    setArabicFontFamily,
    arabicFontSize,
    setArabicFontSize,
    arabicTextColor,
    setArabicTextColor,
    translationFontSize,
    setTranslationFontSize,
    translationTextColor,
    setTranslationTextColor,
    animationType,
    setAnimationType,
    showWatermark,
    setShowWatermark,
    watermarkText,
    setWatermarkText,
    showTranslation,
    setCurrentStep
  } = useStore();

  const tabs: { id: Tab; name: string; icon: React.ReactNode }[] = [
    { id: 'background', name: 'Background', icon: <Image size={18} /> },
    { id: 'typography', name: 'Typography', icon: <Type size={18} /> },
    { id: 'animation', name: 'Animation', icon: <Sparkles size={18} /> },
    { id: 'watermark', name: 'Watermark', icon: <Palette size={18} /> }
  ];

  const handleCustomBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setCustomBgPreview(result);
        setCustomBackgroundUrl(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearCustomBackground = () => {
    setCustomBgPreview(null);
    setCustomBackgroundUrl(null);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          تخصيص المظهر
        </h2>
        <p className="text-slate-400">
          Customize the visual appearance of your Quran video
        </p>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-800/50 rounded-xl p-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex-1 min-w-[100px] py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all duration-200",
              activeTab === tab.id
                ? "bg-amber-500 text-slate-900 font-semibold"
                : "text-slate-400 hover:text-white hover:bg-slate-700/50"
            )}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700/50 min-h-[400px]">
        {/* Background Tab */}
        {activeTab === 'background' && (
          <div className="space-y-6">
            {/* Custom Background Upload */}
            <div className="space-y-3">
              <h4 className="text-white font-semibold">Upload Custom Background</h4>
              
              {customBgPreview || customBackgroundUrl ? (
                <div className="relative w-32 h-56 rounded-xl overflow-hidden border-2 border-amber-500">
                  <img
                    src={customBgPreview || customBackgroundUrl || ''}
                    alt="Custom background"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={clearCustomBackground}
                    className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                  >
                    <X size={14} className="text-white" />
                  </button>
                </div>
              ) : (
                <label className="block w-full p-6 border-2 border-dashed border-slate-600 rounded-xl cursor-pointer hover:border-amber-500/50 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomBgUpload}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <Upload size={32} />
                    <span>Click to upload an image</span>
                    <span className="text-sm text-slate-500">JPG, PNG (9:16 recommended)</span>
                  </div>
                </label>
              )}
            </div>

            {/* Preset Backgrounds */}
            <div className="space-y-3">
              <h4 className="text-white font-semibold">Or Choose a Preset</h4>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {backgrounds.map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() => {
                      setSelectedBackground(bg);
                      setCustomBackgroundUrl(null);
                      setCustomBgPreview(null);
                    }}
                    className={cn(
                      "aspect-[9/16] rounded-xl overflow-hidden transition-all duration-200 relative group",
                      selectedBackground?.id === bg.id && !customBackgroundUrl
                        ? "ring-2 ring-amber-500 ring-offset-2 ring-offset-slate-900"
                        : "hover:scale-105"
                    )}
                    style={{ background: bg.preview }}
                  >
                    <div className="absolute inset-0 bg-black/30 flex items-end p-2">
                      <span className="text-white text-xs font-medium truncate">
                        {bg.nameArabic}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Overlay Settings */}
            <div className="space-y-3">
              <h4 className="text-white font-semibold">Overlay Darkness</h4>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max="0.8"
                  step="0.05"
                  value={overlayOpacity}
                  onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
                  className="flex-1 accent-amber-500"
                />
                <span className="text-white w-12 text-right">
                  {Math.round(overlayOpacity * 100)}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Typography Tab */}
        {activeTab === 'typography' && (
          <div className="space-y-6">
            {/* Arabic Text Settings */}
            <div className="space-y-4">
              <h4 className="text-white font-semibold text-lg">Arabic Text</h4>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-slate-400 text-sm">Font Family</label>
                  <select
                    value={arabicFontFamily}
                    onChange={(e) => setArabicFontFamily(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  >
                    {fontOptions.map((font) => (
                      <option key={font.id} value={font.family}>
                        {font.name} - {font.nameArabic}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-slate-400 text-sm">Font Size: {arabicFontSize}px</label>
                  <input
                    type="range"
                    min="24"
                    max="72"
                    value={arabicFontSize}
                    onChange={(e) => setArabicFontSize(parseInt(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-slate-400 text-sm">Text Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={arabicTextColor}
                      onChange={(e) => setArabicTextColor(e.target.value)}
                      className="w-12 h-12 rounded-lg cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={arabicTextColor}
                      onChange={(e) => setArabicTextColor(e.target.value)}
                      className="flex-1 px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                    />
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div 
                className="p-6 rounded-xl bg-slate-900/50 border border-slate-700"
                style={{ 
                  fontFamily: arabicFontFamily,
                  fontSize: `${Math.min(arabicFontSize, 36)}px`,
                  color: arabicTextColor
                }}
              >
                <p className="text-center font-arabic leading-loose" dir="rtl">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
              </div>
            </div>

            {/* Translation Text Settings */}
            {showTranslation && (
              <div className="space-y-4 pt-6 border-t border-slate-700">
                <h4 className="text-white font-semibold text-lg">Translation Text</h4>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-slate-400 text-sm">Font Size: {translationFontSize}px</label>
                    <input
                      type="range"
                      min="12"
                      max="32"
                      value={translationFontSize}
                      onChange={(e) => setTranslationFontSize(parseInt(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-slate-400 text-sm">Text Color</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={translationTextColor}
                        onChange={(e) => setTranslationTextColor(e.target.value)}
                        className="w-12 h-12 rounded-lg cursor-pointer border-0"
                      />
                      <input
                        type="text"
                        value={translationTextColor}
                        onChange={(e) => setTranslationTextColor(e.target.value)}
                        className="flex-1 px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                      />
                    </div>
                  </div>
                </div>

                {/* Translation Preview */}
                <div 
                  className="p-4 rounded-xl bg-slate-900/50 border border-slate-700"
                  style={{ 
                    fontSize: `${translationFontSize}px`,
                    color: translationTextColor
                  }}
                >
                  <p className="text-center">
                    In the name of Allah, the Most Gracious, the Most Merciful.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Animation Tab */}
        {activeTab === 'animation' && (
          <div className="space-y-6">
            <h4 className="text-white font-semibold text-lg">Text Animation Style</h4>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {animationTypes.map((anim) => (
                <button
                  key={anim.id}
                  onClick={() => setAnimationType(anim.id as any)}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all duration-200 text-left",
                    animationType === anim.id
                      ? "border-amber-500 bg-amber-500/10"
                      : "border-slate-700 hover:border-slate-600"
                  )}
                >
                  <p className="text-white font-semibold">{anim.name}</p>
                  <p className="text-amber-400 font-arabic">{anim.nameArabic}</p>
                </button>
              ))}
            </div>

            {/* Animation Preview Description */}
            <div className="p-4 bg-slate-700/30 rounded-xl">
              <p className="text-slate-300 text-sm">
                {animationType === 'fade' && 'Text will smoothly fade in when each verse appears.'}
                {animationType === 'typewriter' && 'Words will appear one by one, creating a typing effect.'}
                {animationType === 'slide' && 'Text will slide up into view with a smooth animation.'}
                {animationType === 'none' && 'Text will appear instantly without any animation.'}
              </p>
            </div>
          </div>
        )}

        {/* Watermark Tab */}
        {activeTab === 'watermark' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showWatermark}
                  onChange={(e) => setShowWatermark(e.target.checked)}
                  className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-amber-500 focus:ring-amber-500/50"
                />
                <span className="text-white font-semibold">Add Watermark</span>
              </label>
            </div>

            {showWatermark && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-slate-400 text-sm">Watermark Text</label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    placeholder="Your name or brand..."
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>

                <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-700 relative">
                  <p className="text-center text-slate-400 text-sm">Preview Position</p>
                  <div className="absolute bottom-3 right-3 text-xs text-white/50">
                    {watermarkText || 'Your Watermark'}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-4">
        <button
          onClick={() => setCurrentStep(2)}
          className="flex-1 py-4 rounded-xl font-semibold bg-slate-700 text-white hover:bg-slate-600 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <ChevronLeft size={20} />
          <span>Back</span>
        </button>
        <button
          onClick={() => setCurrentStep(4)}
          className="flex-1 py-4 rounded-xl font-semibold bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 hover:from-amber-400 hover:to-amber-500 shadow-lg shadow-amber-500/25 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <span>Preview Video</span>
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};
