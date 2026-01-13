
export interface StudentInfo {
  name: string;
  grade: string;
  school: string;
  target: string;
}

export interface SkillLevels {
  vocabulary: number;
  grammar: number;
  reading: number;
  writing: number;
  logic: number;
}

export interface PracticeQuestion {
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
  difficulty: '简单' | '中等' | '较难';
  knowledgePoint: string;
}

export interface ErrorDetail {
  originalQuestion: string;
  description: string;
  correction: string;
}

export interface AnalysisResult {
  date: string;
  summary: string;
  skills: SkillLevels;
  errorsFound: string[]; // Keep for backward compatibility
  errorDetails?: ErrorDetail[]; // New detailed field
  suggestions: string;
  tianjinExamContext: string;
  practiceQuestions: PracticeQuestion[];
  metrics: {
    vocabCount: number;
    grammarPoints: string[];
  };
}

export interface StudentRecord {
  id: string;
  info: StudentInfo;
  history: AnalysisResult[];
}
