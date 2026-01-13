
import React, { useState, useMemo, useRef } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, LineChart, Line } from 'recharts';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { StudentRecord, AnalysisResult } from '../types';
import PracticeBank from './PracticeBank';

interface Props {
  record: StudentRecord;
  onBack: () => void;
  onNewTask: () => void;
}

type TimeRange = 'all' | 'yearly' | 'monthly';
type ViewMode = 'stats' | 'bank';

const HistoryDashboard: React.FC<Props> = ({ record, onBack, onNewTask }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('stats');
  const [isExporting, setIsExporting] = useState(false);
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'shared'>('idle');
  const [expandedRecord, setExpandedRecord] = useState<number | null>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const filteredHistory = useMemo(() => {
    const now = new Date();
    if (timeRange === 'all') return record.history;
    
    return record.history.filter(h => {
      const recordDate = new Date(h.date);
      if (timeRange === 'monthly') {
        return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear();
      }
      if (timeRange === 'yearly') {
        return recordDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [record.history, timeRange]);

  const allPracticeQuestions = useMemo(() => {
    return filteredHistory.flatMap(h => 
      h.practiceQuestions.map(q => ({ ...q, date: h.date }))
    );
  }, [filteredHistory]);

  const stats = useMemo(() => {
    if (filteredHistory.length === 0) return { vocabGrowth: 0, totalVocab: 0, grammarPoints: [], avgScore: 0, progress: 0 };

    const totalVocab = filteredHistory.reduce((sum, h) => sum + h.metrics.vocabCount, 0);
    const uniqueGrammarPoints = Array.from(new Set(filteredHistory.flatMap(h => h.metrics.grammarPoints)));
    
    const firstInPeriod = filteredHistory[0];
    const lastInPeriod = filteredHistory[filteredHistory.length - 1];
    const vocabGrowth = lastInPeriod.metrics.vocabCount - (filteredHistory.length > 1 ? firstInPeriod.metrics.vocabCount : 0);

    const scores = filteredHistory.map(h => (h.skills.vocabulary + h.skills.grammar + h.skills.reading + h.skills.writing + h.skills.logic) / 5);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    
    const initialScore = (record.history[0].skills.vocabulary + record.history[0].skills.grammar + record.history[0].skills.reading + record.history[0].skills.writing + record.history[0].skills.logic) / 5;
    const progress = scores[scores.length - 1] - initialScore;

    return { vocabGrowth, totalVocab, grammarPoints: uniqueGrammarPoints, avgScore, progress };
  }, [filteredHistory, record.history]);

  const chartData = filteredHistory.map(h => ({
    date: h.date,
    score: (h.skills.vocabulary + h.skills.grammar + h.skills.reading + h.skills.writing + h.skills.logic) / 5,
    vocab: h.metrics.vocabCount
  }));

  const rangeLabel = timeRange === 'all' ? '全程' : timeRange === 'yearly' ? '本年' : '本月';

  const handleShare = async () => {
    const lastScore = chartData.length > 0 ? Math.round(chartData[chartData.length - 1].score) : 0;
    const shareText = `【天津学情追踪】分享 ${record.info.name} 的成长档案 (${record.info.grade})。综合学力指数达到 ${lastScore}，本期累计学习词汇量 +${stats.totalVocab}。加油！✨ #EduTrackAI #天津教育`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${record.info.name}的学情报告`,
          text: shareText,
          url: window.location.href,
        });
        setShareStatus('shared');
        setTimeout(() => setShareStatus('idle'), 3000);
      } catch (err) {
        console.debug('Sharing failed', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        setShareStatus('copied');
        setTimeout(() => setShareStatus('idle'), 3000);
      } catch (err) {
        console.error('Clipboard failed', err);
      }
    }
  };

  const handleExportPDF = async () => {
    if (!dashboardRef.current) return;
    setIsExporting(true);

    try {
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#f8fafc' 
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 10; 

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`${record.info.name}_学情报告_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Failed to export PDF:', error);
      alert('导出报告失败，请重试');
    } finally {
      setIsExporting(false);
    }
  };

  const toggleExpand = (idx: number) => {
    setExpandedRecord(expandedRecord === idx ? null : idx);
  };

  return (
    <div className="animate-fade-in space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{record.info.name} 的成长档案</h2>
          <p className="text-slate-500 text-sm">{record.info.school} • {record.info.grade}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
             <button
              onClick={() => setViewMode('stats')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'stats' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              分析概览
            </button>
             <button
              onClick={() => setViewMode('bank')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'bank' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              我的题库
            </button>
          </div>

          <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block"></div>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            {(['all', 'yearly', 'monthly'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  timeRange === range 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {range === 'all' ? '全部' : range === 'yearly' ? '按年' : '按月'}
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm border border-slate-200 ${
                shareStatus !== 'idle' ? 'bg-indigo-50 text-indigo-600' : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {shareStatus === 'idle' ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              )}
              <span>{shareStatus === 'idle' ? '分享' : shareStatus === 'copied' ? '已复制' : '已分享'}</span>
            </button>

            <button
              onClick={handleExportPDF}
              disabled={isExporting || filteredHistory.length === 0}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
                isExporting || filteredHistory.length === 0
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95'
              }`}
            >
              {isExporting ? (
                <svg className="animate-spin h-3 w-3 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              <span>{isExporting ? '导出中...' : 'PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'bank' ? (
        <div className="animate-fade-in bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
          <PracticeBank 
            questions={allPracticeQuestions} 
            title={`我的练习题库 (${allPracticeQuestions.length})`}
          />
        </div>
      ) : (
        <div ref={dashboardRef} className="space-y-8 p-4 bg-slate-50 rounded-2xl">
          {filteredHistory.length === 0 ? (
            <div className="py-20 text-center bg-white rounded-2xl border border-dashed border-slate-200">
              <p className="text-slate-400">该时间段内暂无数据记录</p>
              <button onClick={onNewTask} className="mt-4 text-blue-600 font-medium hover:underline">立即添加新分析</button>
            </div>
          ) : (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-6 rounded-2xl text-white shadow-lg">
                  <div className="text-blue-100 text-xs font-bold uppercase tracking-wider mb-1">{rangeLabel}词汇增长量</div>
                  <div className="text-3xl font-bold flex items-baseline">
                    {stats.vocabGrowth >= 0 ? '+' : ''}{stats.vocabGrowth} 
                    <span className="text-sm font-normal ml-2 opacity-80">Words</span>
                  </div>
                  <div className="mt-4 text-xs bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                    当前周期累计: {stats.totalVocab}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 rounded-2xl text-white shadow-lg">
                  <div className="text-emerald-100 text-xs font-bold uppercase tracking-wider mb-1">本期掌握语法点</div>
                  <div className="text-3xl font-bold flex items-baseline">
                    {stats.grammarPoints.length}
                    <span className="text-sm font-normal ml-2 opacity-80">Points</span>
                  </div>
                  <div className="mt-4 text-xs bg-white/20 p-2 rounded-lg backdrop-blur-sm truncate">
                    {stats.grammarPoints.length > 0 ? `重点: ${stats.grammarPoints.slice(0, 2).join(', ')}...` : '暂无新语法点'}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-500 to-rose-600 p-6 rounded-2xl text-white shadow-lg">
                  <div className="text-orange-100 text-xs font-bold uppercase tracking-wider mb-1">本期平均学力</div>
                  <div className="text-3xl font-bold flex items-baseline">
                    {Math.round(stats.avgScore)}
                    <span className="text-sm font-normal ml-2 opacity-80">Avg</span>
                  </div>
                  <div className="mt-4 text-xs bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                    对比首测总进步: {Math.round(stats.progress)}%
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Progress Chart */}
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                  <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
                    <span className="mr-2">📈</span> {rangeLabel}能力进阶趋势
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="date" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#94a3b8', fontSize: 10}} 
                          dy={10} 
                        />
                        <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="score" 
                          stroke="#2563eb" 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorScore)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Vocabulary Growth Chart */}
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                  <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
                    <span className="mr-2">📚</span> {rangeLabel}词汇量变动
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="date" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#94a3b8', fontSize: 10}} 
                          dy={10} 
                        />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                        />
                        <Line 
                          type="stepAfter" 
                          dataKey="vocab" 
                          stroke="#10b981" 
                          strokeWidth={3} 
                          dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* History List */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800">该周期学习历程 ({filteredHistory.length})</h3>
                <div className="space-y-3">
                  {filteredHistory.slice().reverse().map((h, idx) => {
                    const actualIdx = record.history.length - 1 - idx;
                    const isExpanded = expandedRecord === actualIdx;
                    
                    return (
                      <div key={actualIdx} className="bg-white border border-slate-100 rounded-xl overflow-hidden group hover:border-blue-200 transition-all shadow-sm">
                        <div 
                          onClick={() => toggleExpand(actualIdx)}
                          className="p-4 flex justify-between items-center cursor-pointer"
                        >
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-xs font-bold text-slate-400">{h.date}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">已入档</span>
                            </div>
                            <span className="text-sm font-semibold text-slate-700 block line-clamp-1">{h.summary}</span>
                          </div>
                          <div className="flex items-center space-x-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              词汇 +{h.metrics.vocabCount}
                            </span>
                            <svg 
                              className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                              fill="none" stroke="currentColor" viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="p-4 border-t border-slate-50 bg-slate-50/50 animate-fade-in">
                            <div className="space-y-4">
                              <div>
                                <h4 className="text-xs font-bold text-red-600 uppercase mb-2 flex items-center">
                                  <span className="mr-1">📌</span> 错题回顾
                                </h4>
                                {h.errorDetails && h.errorDetails.length > 0 ? (
                                  <div className="space-y-3">
                                    {h.errorDetails.map((error, eIdx) => (
                                      <div key={eIdx} className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
                                        <div className="text-xs font-bold text-slate-500 mb-1">题目原文：</div>
                                        <div className="text-sm text-slate-800 mb-2 font-medium">{error.originalQuestion}</div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 pt-2 border-t border-slate-100">
                                          <div>
                                            <div className="text-[10px] font-bold text-red-500 uppercase">错误诊断：</div>
                                            <div className="text-xs text-slate-600">{error.description}</div>
                                          </div>
                                          <div>
                                            <div className="text-[10px] font-bold text-emerald-600 uppercase">正确解析：</div>
                                            <div className="text-xs text-slate-600">{error.correction}</div>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-xs text-slate-400 italic">此条记录暂无详细错题数据</p>
                                )}
                              </div>
                              
                              <div>
                                 <h4 className="text-xs font-bold text-blue-600 uppercase mb-2 flex items-center">
                                  <span className="mr-1">🎯</span> 强化建议
                                </h4>
                                <p className="text-xs text-slate-600 leading-relaxed bg-white p-3 rounded-lg border border-slate-100">
                                  {h.suggestions || "继续保持，针对词汇和阅读部分进行常规练习。"}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      <div className="flex justify-between items-center pt-6 border-t border-slate-100">
        <button 
          onClick={onBack}
          className="text-blue-600 hover:text-blue-800 font-bold transition-colors text-sm"
        >
          ← 返回当次分析
        </button>
        <button 
          onClick={onNewTask}
          className="bg-blue-600 text-white font-bold py-2 px-6 rounded-xl shadow-md hover:bg-blue-700 active:scale-95 transition-all text-sm"
        >
          开始新分析
        </button>
      </div>
    </div>
  );
};

export default HistoryDashboard;
