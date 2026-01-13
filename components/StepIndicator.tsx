
import React from 'react';

interface StepIndicatorProps {
  currentStep: number;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  const steps = ["基本信息", "上传作业", "学情分析", "成长档案"];
  
  return (
    <div className="flex items-center justify-center space-x-4 mb-8">
      {steps.map((step, index) => (
        <div key={step} className="flex items-center">
          <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
            currentStep === index + 1 
            ? "bg-blue-600 border-blue-600 text-white shadow-lg scale-110" 
            : currentStep > index + 1 
            ? "bg-green-500 border-green-500 text-white" 
            : "bg-white border-slate-200 text-slate-400"
          }`}>
            {currentStep > index + 1 ? "✓" : index + 1}
          </div>
          <span className={`ml-2 text-sm font-medium ${currentStep === index + 1 ? "text-blue-600" : "text-slate-500"}`}>
            {step}
          </span>
          {index < steps.length - 1 && (
            <div className="w-12 h-px bg-slate-200 mx-4 hidden sm:block"></div>
          )}
        </div>
      ))}
    </div>
  );
};

export default StepIndicator;
