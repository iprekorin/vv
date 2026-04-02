import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, RefreshCw, Moon } from 'lucide-react';
import { useStore } from './store/useStore';
import { StepIndicator } from './components/StepIndicator';
import { SurahSelector } from './components/SurahSelector';
import { ReciterSelector } from './components/ReciterSelector';
import { CustomizePanel } from './components/CustomizePanel';
import { VideoPreview } from './components/VideoPreview';
import { ExportPanel } from './components/ExportPanel';

const App: React.FC = () => {
  const { currentStep, setCurrentStep, resetProject } = useStore();

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <SurahSelector />;
      case 2:
        return <ReciterSelector />;
      case 3:
        return <CustomizePanel />;
      case 4:
        return <VideoPreview />;
      case 5:
        return <ExportPanel />;
      default:
        return <SurahSelector />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 islamic-pattern">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo & Title */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
                <BookOpen className="text-slate-900" size={24} />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  Quran Video
                  <span className="text-amber-400 ml-1">Studio</span>
                </h1>
                <p className="text-xs sm:text-sm text-amber-400/80 font-arabic">
                  استوديو فيديو القرآن الكريم
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={resetProject}
                className="p-2 sm:px-4 sm:py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-all duration-200 flex items-center gap-2 border border-slate-700"
                title="Start New Project"
              >
                <RefreshCw size={18} />
                <span className="hidden sm:inline">New Project</span>
              </button>
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        <StepIndicator
          currentStep={currentStep}
          onStepClick={(step) => {
            if (step <= currentStep) {
              setCurrentStep(step);
            }
          }}
        />
      </header>

      {/* Main Content */}
      <main className="pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <Moon size={16} className="text-amber-400" />
              <span>
                Quran text from <a href="https://quran.com" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">Quran.com API</a>
              </span>
              <span className="mx-2">•</span>
              <span>
                Audio from <a href="https://everyayah.com" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">EveryAyah.com</a>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-arabic text-amber-400/80">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Background Decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-1/4 -right-1/4 w-1/2 h-1/2 bg-amber-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-1/4 w-1/2 h-1/2 bg-emerald-500/5 rounded-full blur-3xl" />
      </div>
    </div>
  );
};

export default App;
