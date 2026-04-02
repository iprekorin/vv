import React from 'react';
import { Check, BookOpen, Mic, Palette, Eye, Download } from 'lucide-react';
import { cn } from '../utils/cn';

interface Step {
  id: number;
  name: string;
  nameArabic: string;
  icon: React.ReactNode;
}

const steps: Step[] = [
  { id: 1, name: 'Select Surah', nameArabic: 'اختيار السورة', icon: <BookOpen size={20} /> },
  { id: 2, name: 'Choose Reciter', nameArabic: 'اختيار القارئ', icon: <Mic size={20} /> },
  { id: 3, name: 'Customize', nameArabic: 'التخصيص', icon: <Palette size={20} /> },
  { id: 4, name: 'Preview', nameArabic: 'معاينة', icon: <Eye size={20} /> },
  { id: 5, name: 'Export', nameArabic: 'تصدير', icon: <Download size={20} /> }
];

interface StepIndicatorProps {
  currentStep: number;
  onStepClick: (step: number) => void;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, onStepClick }) => {
  return (
    <div className="w-full py-4 px-2 sm:px-6 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700/50">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <button
                onClick={() => onStepClick(step.id)}
                className={cn(
                  "flex flex-col items-center gap-1 sm:gap-2 transition-all duration-300 group",
                  currentStep >= step.id ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                )}
                disabled={currentStep < step.id}
              >
                <div
                  className={cn(
                    "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300",
                    currentStep > step.id
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                      : currentStep === step.id
                      ? "bg-gradient-to-br from-amber-400 to-amber-600 text-slate-900 shadow-lg shadow-amber-500/30 scale-110"
                      : "bg-slate-700 text-slate-400"
                  )}
                >
                  {currentStep > step.id ? <Check size={20} /> : step.icon}
                </div>
                <div className="text-center">
                  <p
                    className={cn(
                      "text-xs sm:text-sm font-medium transition-colors hidden sm:block",
                      currentStep >= step.id ? "text-white" : "text-slate-500"
                    )}
                  >
                    {step.name}
                  </p>
                  <p
                    className={cn(
                      "text-xs font-arabic transition-colors",
                      currentStep >= step.id ? "text-amber-400" : "text-slate-600"
                    )}
                  >
                    {step.nameArabic}
                  </p>
                </div>
              </button>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-1 sm:mx-2 rounded-full transition-all duration-500",
                    currentStep > step.id
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                      : "bg-slate-700"
                  )}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
