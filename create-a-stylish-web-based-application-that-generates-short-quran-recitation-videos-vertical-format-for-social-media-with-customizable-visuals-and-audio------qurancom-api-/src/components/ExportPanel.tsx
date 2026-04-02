import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Download, ChevronLeft, Settings, Loader2, Check, AlertCircle, Video, RefreshCw } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAudioUrl, getVerseEndMarker } from '../utils/api';
import { cn } from '../utils/cn';

export const ExportPanel: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStage, setExportStage] = useState('');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const {
    selectedSurah,
    selectedReciter,
    selectedVerses,
    selectedBackground,
    customBackgroundUrl,
    overlayOpacity,
    arabicFontSize,
    arabicTextColor,
    translationFontSize,
    translationTextColor,
    showTranslation,
    showWatermark,
    watermarkText,
    videoQuality,
    setVideoQuality,
    setCurrentStep
  } = useStore();

  const dimensions = videoQuality === '1080p' 
    ? { width: 1080, height: 1920 }
    : { width: 720, height: 1280 };

  // Clean up download URL when component unmounts
  useEffect(() => {
    return () => {
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
      }
    };
  }, [downloadUrl]);

  const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  };

  const loadAudioWithDuration = (url: string): Promise<{ audio: HTMLAudioElement; duration: number }> => {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      
      audio.onloadedmetadata = () => {
        resolve({ audio, duration: audio.duration });
      };
      
      audio.onerror = () => reject(new Error(`Failed to load audio: ${url}`));
      audio.src = url;
    });
  };

  const drawFrame = useCallback((
    ctx: CanvasRenderingContext2D,
    verse: typeof selectedVerses[0],
    bgImage: HTMLImageElement | null,
    progress: number // 0 to 1 for animation
  ) => {
    const { width, height } = dimensions;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background
    if (customBackgroundUrl && bgImage) {
      // Draw custom image background
      const scale = Math.max(width / bgImage.width, height / bgImage.height);
      const x = (width - bgImage.width * scale) / 2;
      const y = (height - bgImage.height * scale) / 2;
      ctx.drawImage(bgImage, x, y, bgImage.width * scale, bgImage.height * scale);
    } else if (selectedBackground) {
      // Draw gradient or solid color
      if (selectedBackground.type === 'solid') {
        ctx.fillStyle = selectedBackground.value;
        ctx.fillRect(0, 0, width, height);
      } else {
        // Create gradient from CSS gradient string (simplified)
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#0f0c29');
        gradient.addColorStop(0.5, '#302b63');
        gradient.addColorStop(1, '#24243e');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      }
    } else {
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, width, height);
    }

    // Draw overlay
    ctx.fillStyle = `rgba(0, 0, 0, ${overlayOpacity})`;
    ctx.fillRect(0, 0, width, height);

    // Apply fade animation
    const alpha = Math.min(1, progress * 3); // Fade in over first third
    ctx.globalAlpha = alpha;

    // Draw Surah name at top
    ctx.font = `${Math.round(height * 0.025)}px 'Amiri', serif`;
    ctx.fillStyle = 'rgba(251, 191, 36, 0.8)';
    ctx.textAlign = 'center';
    ctx.fillText(selectedSurah?.nameArabic || '', width / 2, height * 0.06);
    
    ctx.font = `${Math.round(height * 0.018)}px sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fillText(selectedSurah?.name || '', width / 2, height * 0.085);

    // Draw Arabic text
    const arabicSize = Math.round(arabicFontSize * (width / 360));
    ctx.font = `${arabicSize}px 'Amiri', serif`;
    ctx.fillStyle = arabicTextColor;
    ctx.textAlign = 'center';
    ctx.direction = 'rtl';

    // Word wrap Arabic text
    const arabicText = verse.textUthmani + ' ' + getVerseEndMarker(verse.verseNumber);
    const maxWidth = width * 0.85;
    const words = arabicText.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? currentLine + ' ' + word : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }

    // Calculate total height for centering
    const lineHeight = arabicSize * 1.8;
    const totalTextHeight = lines.length * lineHeight + (showTranslation && verse.translation ? height * 0.15 : 0);
    let startY = (height - totalTextHeight) / 2;

    // Draw Arabic lines
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;

    for (const line of lines) {
      ctx.fillText(line, width / 2, startY);
      startY += lineHeight;
    }

    // Reset shadow for translation
    ctx.shadowBlur = 4;

    // Draw translation
    if (showTranslation && verse.translation) {
      const translationSize = Math.round(translationFontSize * (width / 360));
      ctx.font = `${translationSize}px sans-serif`;
      ctx.fillStyle = translationTextColor;
      ctx.direction = 'ltr';

      // Word wrap translation
      const transWords = verse.translation.split(' ');
      const transLines: string[] = [];
      let transCurrentLine = '';
      const transMaxWidth = width * 0.85;

      for (const word of transWords) {
        const testLine = transCurrentLine ? transCurrentLine + ' ' + word : word;
        const metrics = ctx.measureText(testLine);
        if (metrics.width > transMaxWidth && transCurrentLine) {
          transLines.push(transCurrentLine);
          transCurrentLine = word;
        } else {
          transCurrentLine = testLine;
        }
      }
      if (transCurrentLine) {
        transLines.push(transCurrentLine);
      }

      const transLineHeight = translationSize * 1.6;
      startY += height * 0.05; // Gap between Arabic and translation

      for (const line of transLines) {
        ctx.fillText(line, width / 2, startY);
        startY += transLineHeight;
      }
    }

    // Draw watermark
    if (showWatermark && watermarkText) {
      ctx.globalAlpha = 0.4;
      ctx.font = `${Math.round(height * 0.015)}px sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'right';
      ctx.fillText(watermarkText, width - 20, height - 30);
    }

    // Draw reciter name
    ctx.globalAlpha = 0.4;
    ctx.font = `${Math.round(height * 0.015)}px 'Amiri', serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(selectedReciter?.nameArabic || '', 20, height - 30);

    ctx.globalAlpha = 1;
  }, [
    dimensions, customBackgroundUrl, selectedBackground, overlayOpacity,
    selectedSurah, arabicFontSize, arabicTextColor, translationFontSize,
    translationTextColor, showTranslation, showWatermark, watermarkText,
    selectedReciter
  ]);

  const exportVideo = async () => {
    if (!canvasRef.current || !selectedSurah || !selectedReciter || selectedVerses.length === 0) {
      setError('Missing required data for export');
      return;
    }

    setIsExporting(true);
    setExportProgress(0);
    setExportStage('Preparing...');
    setError(null);
    setDownloadUrl(null);
    chunksRef.current = [];

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setError('Canvas context not available');
      setIsExporting(false);
      return;
    }

    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    try {
      // Load background image if custom
      let bgImage: HTMLImageElement | null = null;
      if (customBackgroundUrl) {
        setExportStage('Loading background...');
        try {
          bgImage = await loadImage(customBackgroundUrl);
        } catch (e) {
          console.warn('Failed to load custom background:', e);
        }
      }

      // Create audio context for mixing
      const audioContext = new AudioContext();
      const audioDestination = audioContext.createMediaStreamDestination();

      // Setup canvas stream
      const canvasStream = canvas.captureStream(30);
      
      // Combine streams
      const combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...audioDestination.stream.getAudioTracks()
      ]);

      // Setup MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
        ? 'video/webm;codecs=vp8,opus'
        : 'video/webm';

      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: videoQuality === '1080p' ? 8000000 : 5000000
      });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setIsExporting(false);
        setExportProgress(100);
        setExportStage('Complete!');
        audioContext.close();
      };

      // Start recording
      mediaRecorder.start(100);

      // Process each verse
      let totalDuration = 0;
      const verseDurations: number[] = [];

      // Pre-calculate total duration
      setExportStage('Loading audio files...');
      for (let i = 0; i < selectedVerses.length; i++) {
        const verse = selectedVerses[i];
        const audioUrl = getAudioUrl(selectedReciter, selectedSurah.id, verse.verseNumber);
        try {
          const { duration } = await loadAudioWithDuration(audioUrl);
          verseDurations.push(duration + 0.5); // Add small gap between verses
          totalDuration += duration + 0.5;
        } catch (e) {
          console.warn(`Failed to load audio for verse ${verse.verseNumber}, using default duration`);
          verseDurations.push(5);
          totalDuration += 5;
        }
        setExportProgress(Math.round((i / selectedVerses.length) * 20));
      }

      // Render each verse
      setExportStage('Rendering video...');
      let elapsedTime = 0;

      for (let i = 0; i < selectedVerses.length; i++) {
        const verse = selectedVerses[i];
        const verseDuration = verseDurations[i];
        const audioUrl = getAudioUrl(selectedReciter, selectedSurah.id, verse.verseNumber);

        // Load and play audio
        const audioElement = new Audio(audioUrl);
        audioElement.crossOrigin = 'anonymous';
        
        const audioSource = audioContext.createMediaElementSource(audioElement);
        audioSource.connect(audioDestination);
        audioSource.connect(audioContext.destination); // Also play locally

        await new Promise<void>((resolve) => {
          audioElement.oncanplaythrough = () => resolve();
          audioElement.load();
        });

        // Start playing audio
        audioElement.play();

        // Animate frame during audio playback
        const frameInterval = 1000 / 30; // 30 fps
        const startTime = Date.now();
        const duration = verseDuration * 1000;

        await new Promise<void>((resolve) => {
          const renderFrame = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            drawFrame(ctx, verse, bgImage, progress);
            
            if (elapsed < duration) {
              setTimeout(renderFrame, frameInterval);
            } else {
              resolve();
            }
          };
          renderFrame();
        });

        // Wait for audio to finish
        await new Promise<void>((resolve) => {
          if (audioElement.ended) {
            resolve();
          } else {
            audioElement.onended = () => resolve();
            // Timeout fallback
            setTimeout(resolve, verseDuration * 1000 + 500);
          }
        });

        audioElement.pause();
        elapsedTime += verseDuration;
        setExportProgress(20 + Math.round((elapsedTime / totalDuration) * 70));
      }

      // Stop recording
      setExportStage('Finalizing...');
      setExportProgress(95);
      mediaRecorder.stop();

    } catch (err) {
      console.error('Export error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred during export');
      setIsExporting(false);
    }
  };

  const handleDownload = () => {
    if (!downloadUrl) return;
    
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `quran_${selectedSurah?.name?.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${selectedVerses[0]?.verseNumber}-${selectedVerses[selectedVerses.length - 1]?.verseNumber}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (!selectedSurah || !selectedReciter || selectedVerses.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <p className="text-slate-400">Please complete all previous steps before exporting.</p>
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
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          تصدير الفيديو
        </h2>
        <p className="text-slate-400">
          Export your Quran recitation video
        </p>
      </div>

      {/* Hidden Canvas for Rendering */}
      <canvas ref={canvasRef} className="hidden" />

      <div className="grid md:grid-cols-2 gap-6">
        {/* Settings */}
        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
          <h3 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
            <Settings size={20} className="text-amber-400" />
            Export Settings
          </h3>

          <div className="space-y-4">
            {/* Quality Selection */}
            <div className="space-y-2">
              <label className="text-slate-400 text-sm">Video Quality</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setVideoQuality('720p')}
                  disabled={isExporting}
                  className={cn(
                    "py-3 rounded-xl border-2 transition-all",
                    videoQuality === '720p'
                      ? "border-amber-500 bg-amber-500/10 text-white"
                      : "border-slate-700 text-slate-400 hover:border-slate-600"
                  )}
                >
                  <p className="font-semibold">720p HD</p>
                  <p className="text-xs opacity-70">720 × 1280</p>
                </button>
                <button
                  onClick={() => setVideoQuality('1080p')}
                  disabled={isExporting}
                  className={cn(
                    "py-3 rounded-xl border-2 transition-all",
                    videoQuality === '1080p'
                      ? "border-amber-500 bg-amber-500/10 text-white"
                      : "border-slate-700 text-slate-400 hover:border-slate-600"
                  )}
                >
                  <p className="font-semibold">1080p Full HD</p>
                  <p className="text-xs opacity-70">1080 × 1920</p>
                </button>
              </div>
            </div>

            {/* Format Info */}
            <div className="p-4 bg-slate-700/30 rounded-xl">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Format</span>
                <span className="text-white">WebM (VP9)</span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-slate-400">Aspect Ratio</span>
                <span className="text-white">9:16 (Vertical)</span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-slate-400">Frame Rate</span>
                <span className="text-white">30 fps</span>
              </div>
            </div>

            {/* Summary */}
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
              <h4 className="text-emerald-400 font-semibold mb-2">Video Summary</h4>
              <div className="space-y-1 text-sm">
                <p className="text-slate-300">
                  <span className="text-slate-400">Surah:</span> {selectedSurah.name}
                </p>
                <p className="text-slate-300">
                  <span className="text-slate-400">Verses:</span> {selectedVerses.length} verses ({selectedVerses[0]?.verseKey} - {selectedVerses[selectedVerses.length - 1]?.verseKey})
                </p>
                <p className="text-slate-300">
                  <span className="text-slate-400">Reciter:</span> {selectedReciter.name}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Export Status */}
        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
          <h3 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
            <Video size={20} className="text-amber-400" />
            Export Status
          </h3>

          {!isExporting && !downloadUrl && (
            <div className="text-center py-8">
              <div className="w-20 h-20 mx-auto bg-amber-500/20 rounded-full flex items-center justify-center mb-4">
                <Download size={32} className="text-amber-400" />
              </div>
              <p className="text-slate-300 mb-4">
                Ready to export your video
              </p>
              <button
                onClick={exportVideo}
                className="px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 rounded-xl font-semibold hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/25"
              >
                Start Export
              </button>
            </div>
          )}

          {isExporting && (
            <div className="text-center py-8">
              <div className="w-20 h-20 mx-auto bg-amber-500/20 rounded-full flex items-center justify-center mb-4 relative">
                <Loader2 size={32} className="text-amber-400 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-amber-400 text-sm font-bold">{exportProgress}%</span>
                </div>
              </div>
              <p className="text-white font-semibold mb-2">{exportStage}</p>
              <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-300"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
              <p className="text-slate-400 text-sm mt-4">
                Please keep this tab open while exporting...
              </p>
            </div>
          )}

          {downloadUrl && (
            <div className="text-center py-8">
              <div className="w-20 h-20 mx-auto bg-emerald-500/20 rounded-full flex items-center justify-center mb-4">
                <Check size={32} className="text-emerald-400" />
              </div>
              <p className="text-emerald-400 font-semibold mb-4">
                Video exported successfully!
              </p>
              <div className="space-y-3">
                <button
                  onClick={handleDownload}
                  className="w-full px-8 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-semibold hover:from-emerald-400 hover:to-emerald-500 transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
                >
                  <Download size={20} />
                  Download Video
                </button>
                <button
                  onClick={() => {
                    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
                    setDownloadUrl(null);
                    setExportProgress(0);
                  }}
                  className="w-full px-6 py-3 bg-slate-700 text-white rounded-xl font-semibold hover:bg-slate-600 transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw size={18} />
                  Export Again
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-red-400 shrink-0" size={20} />
                <div>
                  <p className="text-red-400 font-semibold">Export Error</p>
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Note about browser support */}
      <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
        <p className="text-slate-400 text-sm text-center">
          <strong className="text-amber-400">Note:</strong> Video export uses your browser's built-in recording capabilities. 
          For best results, use Chrome or Edge. The exported video is in WebM format which can be converted to MP4 using free online tools.
        </p>
      </div>

      {/* Navigation */}
      <div className="flex gap-4 max-w-2xl mx-auto">
        <button
          onClick={() => setCurrentStep(4)}
          disabled={isExporting}
          className="flex-1 py-4 rounded-xl font-semibold bg-slate-700 text-white hover:bg-slate-600 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <ChevronLeft size={20} />
          <span>Back to Preview</span>
        </button>
      </div>
    </div>
  );
};
