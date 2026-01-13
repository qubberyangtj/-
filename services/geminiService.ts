
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, StudentInfo } from "../types";

// Always use the API key directly from process.env.API_KEY as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeStudentWork = async (
  imageDatas: string[],
  studentInfo: StudentInfo,
  subject: string = "英语"
): Promise<AnalysisResult> => {
  // Use gemini-3-pro-preview for complex reasoning tasks on educational documents.
  const model = "gemini-3-pro-preview"; 
  
  const systemInstruction = `你是一位专业的天津中小学教育专家，熟悉天津过去5年的中考和小学期末考试题型与考点。
你的任务是：
1. 深度分析学生上传的多张作业或试卷图片（图片可能是连贯的页码）。
2. 跨页面评估五维能力：词汇(vocabulary), 语法(grammar), 阅读(reading), 写作(writing), 逻辑(logic)。分数 0-100。
3. 识别所有图片中的具体错题并详细分析：记录题目原文、错误描述以及正确解答与知识点解析。
4. 结合天津近5年真题趋势，给出针对性的点评。
5. 生成3道与错题知识点相关的练习题。每道题必须包含：题目、选项(如有)、答案、解析、难度(简单/中等/较难)以及具体的知识点(如：动词时态、被动语态等)。
6. 统计本次所有检测图片涉及的总词汇量和语法点。
必须以JSON格式输出。`;

  const prompt = `分析这份${subject}作业（共 ${imageDatas.length} 页）。学生信息：${JSON.stringify(studentInfo)}。
  请特别关注各页之间的逻辑关联，并结合天津本地考纲要求给出综合评估。`;

  // Construct parts: 1 text prompt + N image parts
  const imageParts = imageDatas.map(data => ({
    inlineData: { 
      mimeType: "image/jpeg", 
      data: data.split(',')[1] 
    }
  }));

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { text: prompt },
        ...imageParts
      ]
    },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          skills: {
            type: Type.OBJECT,
            properties: {
              vocabulary: { type: Type.NUMBER },
              grammar: { type: Type.NUMBER },
              reading: { type: Type.NUMBER },
              writing: { type: Type.NUMBER },
              logic: { type: Type.NUMBER }
            },
            required: ["vocabulary", "grammar", "reading", "writing", "logic"]
          },
          errorsFound: { type: Type.ARRAY, items: { type: Type.STRING } },
          errorDetails: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                originalQuestion: { type: Type.STRING },
                description: { type: Type.STRING },
                correction: { type: Type.STRING }
              },
              required: ["originalQuestion", "description", "correction"]
            }
          },
          suggestions: { type: Type.STRING },
          tianjinExamContext: { type: Type.STRING },
          practiceQuestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                answer: { type: Type.STRING },
                explanation: { type: Type.STRING },
                difficulty: { type: Type.STRING, enum: ["简单", "中等", "较难"] },
                knowledgePoint: { type: Type.STRING }
              },
              required: ["question", "answer", "explanation", "difficulty", "knowledgePoint"]
            }
          },
          metrics: {
            type: Type.OBJECT,
            properties: {
              vocabCount: { type: Type.NUMBER },
              grammarPoints: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["vocabCount", "grammarPoints"]
          }
        },
        required: ["summary", "skills", "errorsFound", "errorDetails", "practiceQuestions", "metrics"]
      }
    }
  });

  // Extract text from GenerateContentResponse using the .text property.
  const result = JSON.parse(response.text || "{}");
  return {
    ...result,
    date: new Date().toISOString().split('T')[0]
  };
};
