
import React, { useState } from 'react';
import { analyzeStudentWork } from '../services/geminiService';
import { AnalysisResult, StudentInfo } from '../types';

interface Props {
  studentInfo: StudentInfo;
  onComplete: (result: AnalysisResult) => void;
}

const Step2Upload: React.FC<Props> = ({ studentInfo, onComplete }) => {
  const [images, setImages] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // Explicitly cast to File[] to avoid 'unknown' type issues in map
      const fileArray = Array.from(files) as File[];
      const readPromises = fileArray.map((file: File) => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          // Fixed: readAsDataURL expects a Blob/File, which 'file' is now typed as.
          reader.readAsDataURL(file);
        });
      });

      Promise.all(readPromises).then(newImages => {
        setImages(prev => [...prev, ...newImages]);
        setError(null);
      });
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    if (images.length === 0) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeStudentWork(images, studentInfo);
      onComplete(result);
    } catch (err) {
      console.error(err);
      setError("分析过程中出现错误，请确保所有图片清晰且网络连接正常。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="animate-fade-in flex flex-col items-center">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-slate-800">上传作业或试卷</h2>
        <p className="text-slate-500 mt-2">支持单张或多张同时上传，AI 将进行跨页面的全量分析</p>
      </div>

      <div className="w-full max-w-2xl space-y-6">
        {/* Upload Area */}
        <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-all group">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <p className="mb-1 text-sm text-slate-600 font-bold">点击添加图片或拍照</p>
            <p className="text-xs text-slate-400">已选 {images.length} 张图片</p>
          </div>
          <input type="file" className="hidden" accept="image/*" multiple onChange={handleFileChange} />
        </label>

        {/* Preview Grid */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {images.map((img, idx) => (
              <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-[3/4] bg-slate-100 shadow-sm">
                <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button 
                    onClick={() => removeImage(idx)}
                    className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg"
                    title="删除图片"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                <div className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shadow-sm">
                  P{idx + 1}
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium flex items-center border border-red-100">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing || images.length === 0}
          className={`w-full font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 ${
            isAnalyzing || images.length === 0
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
            : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
          }`}
        >
          {isAnalyzing ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {/* Fixed: Correctly using JSX expression for images.length */}
              <span>正在综合分析 {images.length} 页内容...</span>
            </>
          ) : (
            <span>开始智能综合分析</span>
          )}
        </button>
      </div>
    </div>
  );
};

export default Step2Upload;
