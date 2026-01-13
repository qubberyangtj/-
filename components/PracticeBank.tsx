
import React, { useState, useMemo } from 'react';
import { PracticeQuestion } from '../types';

interface Props {
  questions: (PracticeQuestion & { date: string })[];
  title?: string;
  showFilters?: boolean;
}

const PracticeBank: React.FC<Props> = ({ questions, title = "强化练习题库", showFilters = true }) => {
  const [difficultyFilter, setDifficultyFilter] = useState<string>('全部');
  const [pointFilter, setPointFilter] = useState<string>('全部');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const knowledgePoints = useMemo(() => {
    const points = new Set<string>();
    questions.forEach(q => points.add(q.knowledgePoint));
    return ['全部', ...Array.from(points)];
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const matchDifficulty = difficultyFilter === '全部' || q.difficulty === difficultyFilter;
      const matchPoint = pointFilter === '全部' || q.knowledgePoint === pointFilter;
      const matchSearch = q.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          q.knowledgePoint.toLowerCase().includes(searchQuery.toLowerCase());
      return matchDifficulty && matchPoint && matchSearch;
    });
  }, [questions, difficultyFilter, pointFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-xl font-bold text-slate-800 flex items-center">
          <span className="mr-2">📚</span> {title}
        </h3>
        {showFilters && (
          <div className="flex flex-wrap items-center gap-2">
            <select 
              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 outline-none focus:ring-2 focus:ring-blue-500"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
            >
              <option value="全部">所有难度</option>
              <option value="简单">简单</option>
              <option value="中等">中等</option>
              <option value="较难">较难</option>
            </select>
            <select 
              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 outline-none focus:ring-2 focus:ring-blue-500 max-w-[150px]"
              value={pointFilter}
              onChange={(e) => setPointFilter(e.target.value)}
            >
              {knowledgePoints.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <div className="relative">
              <input 
                type="text"
                placeholder="搜索题目..."
                className="bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <svg className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <p className="text-slate-400 text-sm">未找到匹配的练习题</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuestions.map((q, idx) => (
            <div key={idx} className="bg-white border border-slate-200 p-5 rounded-2xl hover:shadow-lg transition-all group border-b-4 border-b-transparent hover:border-b-blue-500">
              <div className="flex justify-between items-start mb-3">
                <div className="flex flex-wrap gap-1">
                   <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    q.difficulty === '简单' ? 'bg-emerald-100 text-emerald-700' :
                    q.difficulty === '中等' ? 'bg-orange-100 text-orange-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {q.difficulty || '常规'}
                  </span>
                  <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold">
                    {q.knowledgePoint || '知识点'}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-medium">{q.date}</span>
              </div>
              
              <p className="text-sm font-semibold text-slate-800 mb-4 min-h-[40px] leading-relaxed">{q.question}</p>
              
              {q.options && q.options.length > 0 && (
                <div className="space-y-2 mb-4">
                  {q.options.map((opt, i) => (
                    <div key={i} className="text-[11px] text-slate-500 bg-slate-50/50 p-2 rounded-lg border border-slate-100 group-hover:bg-white transition-colors">
                      {opt}
                    </div>
                  ))}
                </div>
              )}

              <details className="mt-4 border-t pt-4 border-slate-50 group/details">
                <summary className="text-[10px] font-bold text-blue-600 cursor-pointer hover:underline uppercase flex items-center justify-between list-none">
                  <span>查看解析</span>
                  <svg className="w-3 h-3 group-open/details:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="mt-3 space-y-2 animate-fade-in">
                  <div className="flex items-start">
                    <span className="bg-emerald-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded mr-2 mt-0.5">答案</span>
                    <span className="text-xs font-bold text-slate-800">{q.answer}</span>
                  </div>
                  <div className="flex items-start">
                    <span className="bg-blue-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded mr-2 mt-0.5">解析</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed italic">{q.explanation}</p>
                  </div>
                </div>
              </details>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PracticeBank;
