
import React, { useState } from 'react';
import { StudentInfo } from '../types';

interface Props {
  initialData: StudentInfo | null;
  onSubmit: (info: StudentInfo) => void;
}

const Step1Info: React.FC<Props> = ({ initialData, onSubmit }) => {
  const [formData, setFormData] = useState<StudentInfo>(initialData || {
    name: '',
    grade: '小学五年级',
    school: '',
    target: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.school) {
      onSubmit(formData);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-slate-800">建立学情档案</h2>
        <p className="text-slate-500 mt-2">输入基本信息，让我们更精准地分析孩子的学习进度</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">学生姓名</label>
          <input
            required
            type="text"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            placeholder="请输入姓名"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">当前年级</label>
          <select
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            value={formData.grade}
            onChange={e => setFormData({...formData, grade: e.target.value})}
          >
            <option>小学四年级</option>
            <option>小学五年级</option>
            <option>小学六年级</option>
            <option>初中一年级</option>
            <option>初中二年级</option>
            <option>初中三年级</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">就读学校</label>
          <input
            required
            type="text"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            placeholder="例如：天津市实验小学"
            value={formData.school}
            onChange={e => setFormData({...formData, school: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">学习目标 (选填)</label>
          <textarea
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            placeholder="例如：冲刺南开中学，提高英语口语"
            rows={3}
            value={formData.target}
            onChange={e => setFormData({...formData, target: e.target.value})}
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-blue-700 transform transition-all active:scale-95"
        >
          下一步：分析作业
        </button>
      </form>
    </div>
  );
};

export default Step1Info;
