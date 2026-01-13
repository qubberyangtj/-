
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { AnalysisResult } from '../types';
import PracticeBank from './PracticeBank';

interface Props {
  analysis: AnalysisResult;
  onNext: () => void;
  onRestart: () => void;
}

const Step3Analysis: React.FC<Props> = ({ analysis, onNext, onRestart }) => {
  const radarData = [
    { subject: '词汇', A: analysis.skills.vocabulary },
    { subject: '语法', A: analysis.skills.grammar },
    { subject: '阅读', A: analysis.skills.reading },
    { subject: '写作', A: analysis.skills.writing },
    { subject: '逻辑', A: analysis.skills.logic },
  ];

  // Map current analysis questions for PracticeBank
  const currentQuestions = analysis.practiceQuestions.map(q => ({
    ...q,
    date: analysis.date
  }));

  return (
    <div className="animate-fade-in space-y-8">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Left: Charts & Summary */}
        <div className="w-full md:w-1/2 space-y-6">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-inner">
             <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
              <span className="mr-2">📊</span> 五维能力评估
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Radar
                    name="Student"
                    dataKey="A"
                    stroke="#2563eb"
                    fill="#3b82f6"
                    fillOpacity={0.6}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
            <h3 className="font-bold text-blue-900 mb-2">💡 AI 综合点评</h3>
            <p className="text-blue-800 text-sm leading-relaxed">{analysis.summary}</p>
          </div>
        </div>

        {/* Right: Detailed Analysis */}
        <div className="w-full md:w-1/2 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
              <span className="mr-2">🔍</span> 天津考情解析
            </h3>
            <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl">
               <p className="text-orange-800 text-sm italic">{analysis.tianjinExamContext}</p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-3">❌ 错因诊断</h3>
            <ul className="space-y-2">
              {analysis.errorsFound.map((error, idx) => (
                <li key={idx} className="flex items-start text-sm text-slate-600">
                  <span className="text-red-500 mr-2 mt-1">•</span>
                  {error}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex space-x-4">
             <div className="flex-1 p-4 bg-emerald-50 rounded-xl text-center">
                <span className="block text-2xl font-bold text-emerald-600">{analysis.metrics.vocabCount}</span>
                <span className="text-xs text-emerald-800 font-medium uppercase">掌握词汇</span>
             </div>
             <div className="flex-1 p-4 bg-indigo-50 rounded-xl text-center">
                <span className="block text-sm font-bold text-indigo-600 line-clamp-1">{analysis.metrics.grammarPoints[0]}...</span>
                <span className="text-xs text-indigo-800 font-medium uppercase">核心语法</span>
             </div>
          </div>
        </div>
      </div>

      {/* Practice Section */}
      <div className="border-t border-slate-100 pt-8">
        <PracticeBank 
          questions={currentQuestions} 
          title="针对性强化练习" 
          showFilters={currentQuestions.length > 5} 
        />
      </div>

      <div className="flex justify-between items-center pt-8 border-t border-slate-100">
        <button 
          onClick={onRestart}
          className="text-slate-500 hover:text-slate-700 font-medium flex items-center"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 8.959 8.959 0 01-9 9" />
          </svg>
          重新上传
        </button>
        <button 
          onClick={onNext}
          className="bg-blue-600 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-blue-700 active:scale-95 transition-all"
        >
          查看长期成长报告
        </button>
      </div>
    </div>
  );
};

export default Step3Analysis;
