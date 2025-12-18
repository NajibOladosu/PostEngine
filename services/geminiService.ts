import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, StrategyType, Platform, SaaSInfo, BrandProfile } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeScreenshots = async (
  info: SaaSInfo
): Promise<AnalysisResult> => {
  try {
    const imagesParts = info.screenshots.map((base64) => ({
      inlineData: {
        mimeType: "image/png",
        data: base64.split(",")[1], // Remove data:image/png;base64, prefix
      },
    }));

    const prompt = `
      You are a world-class Growth Engineer. Analyze these UI screenshots of a SaaS product.
      
      Product Description provided by user: "${info.description}"
      Target Audience: "${info.targetAudience}"

      Your task:
      1. Identify the core "Product Truth" (what functionality does the UI prove?).
      2. Extract 3 specific customer Pain Points the UI solves.
      3. Extract 3 specific Benefits shown in the UI.
      4. Suggest 3 Marketing Angles (Direct Response style).

      Return the result in JSON format with keys: productTruth, painPoints (array), benefits (array), angles (array).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [...imagesParts, { text: prompt }],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                productTruth: { type: Type.STRING },
                painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                benefits: { type: Type.ARRAY, items: { type: Type.STRING } },
                angles: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
        }
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisResult;
    }
    throw new Error("No response from Gemini");
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      productTruth: "Visualizes complex data for easier decision making.",
      painPoints: ["Wasted time on spreadsheets", "Lack of data visibility", "Slow reporting"],
      benefits: ["Real-time insights", "Automated reporting", "Beautiful dashboards"],
      angles: ["Stop drowning in excel", "Your data needs a makeover", "How we built this dashboard"],
    };
  }
};

export const detectBrandIdentity = async (
  name: string,
  url: string,
  description: string,
  screenshots: string[]
): Promise<{ targetAudience: string; toneOfVoice: string }> => {
  try {
    const parts: any[] = [];
    
    // Add screenshots if available (limit to 3 to save tokens/bandwidth)
    screenshots.slice(0, 3).forEach(base64 => {
       parts.push({
          inlineData: {
            mimeType: "image/png",
            data: base64.split(",")[1]
          }
       });
    });

    const prompt = `
      Analyze this brand based on the provided details and visual assets (if any).
      
      Brand Name: ${name}
      URL: ${url}
      Description: ${description}

      Your task:
      1. Identify the ideal Target Audience (be specific about job titles, industries, or demographics).
      2. Determine the most effective Tone of Voice for this brand (e.g., "Professional & Authoritative", "Playful & Gen-Z", "Technical & Direct").

      Return the result in JSON format with keys: targetAudience, toneOfVoice.
    `;

    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                targetAudience: { type: Type.STRING },
                toneOfVoice: { type: Type.STRING }
            }
        }
      },
    });

    if (response.text) {
        return JSON.parse(response.text);
    }
    throw new Error("No response");
  } catch (error) {
    console.error("Identity Detection Error:", error);
    return {
        targetAudience: "General Tech Audience",
        toneOfVoice: "Professional and Helpful"
    };
  }
};

export const generatePostContent = async (
  platform: Platform,
  strategy: StrategyType,
  analysis: AnalysisResult,
  profile: BrandProfile | null,
  extraContext: string = ""
): Promise<string> => {
  try {
    const prompt = `
      Write a social media post for ${platform}.
      
      Strategy: ${strategy}
      
      Brand Name: ${profile?.name || "Our SaaS"}
      Tone of Voice: ${profile?.toneOfVoice || "Professional and Helpful"}
      
      Product Truth: ${analysis.productTruth}
      
      Pain Points to Hit: ${analysis.painPoints.join(", ")}
      Benefits to Highlight: ${analysis.benefits.join(", ")}
      
      ${extraContext ? `Additional Context: ${extraContext}` : ""}
      
      Rules:
      1. Use a Hook -> Value -> CTA structure.
      2. Keep it conversational but aligned with the Tone of Voice.
      3. For Twitter, keep it under 280 chars or format as a thread hook.
      4. For LinkedIn, use line breaks for readability.
      5. Include 2-3 relevant hashtags.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || "Failed to generate content.";
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return "Error generating post content. Please check your API configuration.";
  }
};