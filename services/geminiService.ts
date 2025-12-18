import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, StrategyType, Platform, SaaSInfo, BrandProfile } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI(import.meta.env.VITE_GEMINI_API_KEY || "");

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

    const model = ai.getGenerativeModel({
      model: "gemini-2.0-flash-exp",
      generationConfig: {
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
      }
    });

    const response = await model.generateContent({
      contents: [{ role: 'user', parts: [...imagesParts, { text: prompt }] }]
    });

    const result = response.response;
    if (result.text()) {
      return JSON.parse(result.text()) as AnalysisResult;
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

    const model = ai.getGenerativeModel({
      model: "gemini-2.0-flash-exp",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            targetAudience: { type: Type.STRING },
            toneOfVoice: { type: Type.STRING }
          }
        }
      }
    });

    const response = await model.generateContent({
      contents: [{ role: 'user', parts }]
    });

    const result = response.response;
    if (result.text()) {
      return JSON.parse(result.text());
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
  profile: BrandProfile | null
): Promise<{ postText: string; visualHeadline: string; visualSubtext: string }> => {
  try {
    const screenshots = profile?.assets.screenshots || [];
    const imagesParts = screenshots.slice(0, 3).map((base64) => ({
      inlineData: {
        mimeType: "image/png",
        data: base64.split(",")[1],
      },
    }));

    const prompt = `
      You are a Premium Graphics Designer and Social Media Strategist. Your goal is to create a high-impact social media post and its accompanying visual design for ${platform}.

      Brand context:
      - Name: ${profile?.name || "Our SaaS"}
      - Tone: ${profile?.toneOfVoice || "Professional"}
      - Primary Color: ${profile?.colors.primary || "#0f172a"}
      - Product Truth: ${analysis.productTruth}
      - Core Strategy: ${strategy}

      YOUR TASK:
      1. Analyze the attached screenshots, the brand's logo, and color scheme to understand the product's visual identity and core features.
      2. Write a social media post (postText) using a Hook -> Value -> CTA structure.
      3. Design a high-converting visual (image). Provide a powerful 'visualHeadline' and a supporting 'visualSubtext' that will be rendered on the image. These should feel premium and professionally designed.

      Return ONLY a JSON object with:
      {
        "postText": "...",
        "visualHeadline": "...",
        "visualSubtext": "..."
      }
    `;

    const model = ai.getGenerativeModel({
      model: "gemini-2.0-flash-exp",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            postText: { type: Type.STRING },
            visualHeadline: { type: Type.STRING },
            visualSubtext: { type: Type.STRING }
          },
          required: ["postText", "visualHeadline", "visualSubtext"]
        }
      }
    });

    const response = await model.generateContent({
      contents: [{ role: 'user', parts: [...imagesParts, { text: prompt }] }]
    });

    const result = response.response;
    if (result.text()) {
      return JSON.parse(result.text());
    }
    throw new Error("Empty response");
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return {
      postText: "Error generating content. Please check your API configuration.",
      visualHeadline: "Growth Powered by AI",
      visualSubtext: "Maximize your reach with GrowthEngine"
    };
  }
};