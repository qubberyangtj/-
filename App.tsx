
import React, { useState, useEffect } from 'react';
import StepIndicator from './components/StepIndicator';
import Step1Info from './components/Step1Info';
import Step2Upload from './components/Step2Upload';
import Step3Analysis from './components/Step3Analysis';
import HistoryDashboard from './components/HistoryDashboard';
import { StudentInfo, StudentRecord, AnalysisResult } from './types';

const STORAGE_KEY = 'edu_track_student_records';

const App: React.FC = () => {
  const [step, setStep] = useState(1);
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);
  const [record, setRecord] = useState<StudentRecord | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setRecord(JSON.parse(saved));
    }
  }, []);

  const handleInfoSubmit = (info: StudentInfo) => {
    setStudentInfo(info);
    setStep(2);
  };

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setCurrentAnalysis(result);
    
    const updatedRecord: StudentRecord = record ? {
      ...record,
      history: [...record.history, result]
    } : {
      id: Math.random().toString(36).substr(2, 9),
      info: studentInfo!,
      history: [result]
    };

    setRecord(updatedRecord);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecord));
    setStep(3);
  };

  const resetProgress = () => {
    setStep(1);
    setCurrentAnalysis(null);
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="bg-white border-b border-slate-200 py-6 mb-8 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">T</div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              天津学情追踪
            </h1>
          </div>
          {record && (
             <button 
              onClick={() => setStep(4)}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 px-4 py-2 rounded-lg transition-colors"
            >
              查看成长档案
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4">
        <StepIndicator currentStep={step} />

        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 md:p-8 min-h-[500px] transition-all duration-500">
          {step === 1 && <Step1Info initialData={studentInfo} onSubmit={handleInfoSubmit} />}
          {step === 2 && studentInfo && <Step2Upload studentInfo={studentInfo} onComplete={handleAnalysisComplete} />}
          {step === 3 && currentAnalysis && (
            <Step3Analysis 
              analysis={currentAnalysis} 
              onNext={() => setStep(4)}
              onRestart={resetProgress}
            />
          )}
          {step === 4 && record && (
            <HistoryDashboard 
              record={record} 
              onBack={() => setStep(3)}
              onNewTask={resetProgress}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
