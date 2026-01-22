
import { GoogleGenAI } from "@google/genai";

export const generateExecutiveSummary = async (dataSummary: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    As a senior workforce auditor, analyze the following workforce data summary and write a formal, professional Executive Summary for a monthly report.
    
    Data Summary:
    ${dataSummary}
    
    The executive summary should include:
    1. A short narrative summarizing the total workforce status.
    2. An overview of actual on-site staff vs contracted staff.
    3. A brief analysis of vacation and absence patterns.
    4. Two or three key observations or recommendations.
    
    Tone: Extremely formal, executive, objective, and concise. 
    Format: Return ONLY the text of the summary without any Markdown headers or labels like "Executive Summary:".
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Summary generation failed. Please review the data tables below for details.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "An error occurred while generating the executive summary narrative.";
  }
};

export const generateComparativeSummary = async (comparisonData: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    As a senior workforce auditor, perform a comparative analysis between the provided data sets for different months.
    
    Comparison Data:
    ${comparisonData}
    
    Your analysis must:
    1. Identify growth or reduction trends in total workforce across the months.
    2. Compare attendance and absence rates between periods.
    3. Highlight specific departments or locations with significant changes.
    4. Provide a high-level executive conclusion on workforce stability and efficiency trends.
    
    Tone: Extremely formal, analytical, executive, and concise. 
    Format: Return ONLY the text of the analysis without any Markdown headers.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Comparative analysis failed.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "An error occurred during comparative analysis.";
  }
};
