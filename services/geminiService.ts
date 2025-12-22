import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, StrategyType, Platform, SaaSInfo, BrandProfile } from "../types";
import { SupabaseService } from "./supabaseService";

// Initialize Gemini Client
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn("VITE_GEMINI_API_KEY is not defined. AI features will use fallback data.");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY || "" });

// Use stable model names
const MODEL_NAME = "gemini-3-pro-preview";
const MODEL_NAME_IMAGE = "gemini-3-pro-image-preview";

export const analyzeScreenshots = async (
  info: SaaSInfo
): Promise<AnalysisResult> => {
  try {
    const imagesParts = info.screenshots.slice(0, 3).map((base64) => ({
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
      2. Extract 10 specific customer Pain Points the UI solves.
      3. Extract 10 specific Benefits shown in the UI.
      4. Suggest 10 Marketing Angles (Direct Response style).

      Return the result in JSON format with keys: productTruth, painPoints (array), benefits (array), angles (array).
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          parts: [...imagesParts, { text: prompt }]
        }
      ],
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
      model: MODEL_NAME,
      contents: [{ parts }],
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
  profile: BrandProfile | null
): Promise<{ postText: string; visualHeadline: string; visualSubtext: string; imagePrompt: string }> => {
  try {
    const screenshots = profile?.assets.screenshots || [];
    const imagesParts = screenshots.slice(0, 3).map((base64) => ({
      inlineData: {
        mimeType: "image/png",
        data: base64.split(",")[1],
      },
    }));

    const prompt = `
      You are a world-class Premium Graphics Designer for elite tech brands (Apple, Stripe, Linear). 
      Your goal is to design a high-conversion social media post for ${platform}.

      Brand context:
      - Name: ${profile?.name || "Our SaaS"}
      - Tone: ${profile?.toneOfVoice || "Professional"}
      - Primary Color: ${profile?.colors.primary || "#0f172a"}
      - Product Truth: ${analysis.productTruth}
      - Core Strategy: ${strategy}
      - Target Audience: ${profile?.targetAudience}

      YOUR TASK:
      1. Write a high-impact social media post (postText) using a Hook -> Value -> CTA structure.
      2. Design a premium visual. Provide a powerful 'visualHeadline' and a supporting 'visualSubtext'.
      3. Create a highly detailed 'imagePrompt' for an AI image generator (Imagen 3). 
         The prompt should describe a clean, modern, slightly abstract 3D render or a premium interface mockup that incorporates the brand's primary color (${profile?.colors.primary}) and reflects the 'Product Truth'. 
         
         STRICT RULES FOR IMAGE PROMPT:
         - Describe the visual style as "Premium SaaS Marketing Asset".
         - Reference "Glassmorphism", "Soft Shadows", "High-End 3D Assets", "Volumetric Lighting".
         - Use only the brand's primary color (${profile?.colors.primary}) and professional neutral colors (slate, zinc, white).
         - The image MUST reflect the specific strategy: ${strategy}.
         - NEVER include generic people. Focus on abstract shapes, devices, or data visualizations.
         - Ensure the prompt is a single, long, descriptive paragraph.

      Return ONLY a JSON object with:
      {
        "postText": "...",
        "visualHeadline": "...",
        "visualSubtext": "...",
        "imagePrompt": "..."
      }
    `;

    // Use chat modality for consistency with Gemini 3 Pro pattern
    const chat = (ai as any).chats.create({
      model: MODEL_NAME,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            postText: { type: Type.STRING },
            visualHeadline: { type: Type.STRING },
            visualSubtext: { type: Type.STRING },
            imagePrompt: { type: Type.STRING }
          },
          required: ["postText", "visualHeadline", "visualSubtext", "imagePrompt"]
        }
      },
    });

    // Use a more explicit structure for sendMessage to avoid ContentUnion errors
    const response = await chat.sendMessage({
      parts: [
        { text: prompt },
        ...imagesParts
      ]
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("Empty response");
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return {
      postText: "Error generating content. Please check your API configuration.",
      visualHeadline: "Growth Powered by AI",
      visualSubtext: "Maximize your reach with GrowthEngine",
      imagePrompt: "A premium 3D abstract background for a tech brand, minimalist, slate and cyan colors."
    };
  }
};

/**
 * Generates an image using the Imagen 3 model.
 * Since Imagen 3 is text-to-image, we provide a highly descriptive prompt
 * that incorporates the brand's screenshots context, colors, and strategy.
 */
export const generateImage = async (
  postId: string,
  prompt: string,
  postText: string,
  analysis: AnalysisResult,
  profile: BrandProfile | null
): Promise<string> => {
  try {
    // 1. Construct a highly descriptive prompt for Imagen 3
    const brandColorInfo = profile ? `Primary Brand Color: ${profile.colors.primary}, Secondary: ${profile.colors.secondary}.` : "";
    const designStyle = `Style: Premium SaaS Marketing Asset, High-End 3D, Minimalist, Glassmorphism, Volumetric Lighting, Soft Shadows.`;


    const imagesParts = (profile?.assets.screenshots || []).slice(0, 3).map((base64) => ({
      inlineData: {
        mimeType: "image/png",
        data: base64.split(",")[1],
      },
    }));

    // Add logo if available
    if (profile?.logo) {
      imagesParts.unshift({
        inlineData: {
          mimeType: "image/png",
          data: profile.logo.split(",")[1],
        },
      });
    }

    // 2. Generation using chat modality for gemini-3-pro-image-preview
    console.log(`[DEBUG] Attempting generation with ${MODEL_NAME_IMAGE}...`);
    const chat = (ai as any).chats.create({
      model: MODEL_NAME_IMAGE,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    const finalPrompt = `Create a high-end SaaS marketing asset for ${profile?.name || "a premium tech brand"}.
    
    Aesthetic: ${designStyle}
    Colors: ${brandColorInfo}
    Theme: ${analysis.productTruth}
    Strategy: ${prompt}
    
    POST CONTENT TO VISUALIZE:
    "${postText}"
    
    CRITICAL INSTRUCTION:
    The image MUST demonstrate or show how the brand/product helps with the specific content of the post mentioned above. It should be a functional or conceptual demonstration of value, not just a generic background.
    
    STRICT RULES:
    - Use the provided brand logo for context (it is the first image part).
    - Return a single premium image as part of your response.
    - NO PEOPLE, NO HANDS.
    - Style should be minimalist and professional.
    - Incorporate volumetric lighting and soft shadows.`;

    const response = await chat.sendMessage({
      parts: [
        { text: finalPrompt },
        ...imagesParts
      ]
    });

    let base64Data: string | null = null;

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Data = part.inlineData.data;
          break;
        }
      }
    }

    if (!base64Data) {
      throw new Error("No image data found in Gemini 3 Pro response parts");
    }

    // Convert base64 to Blob
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/png' });

    // 3. Upload to Supabase and return the public URL
    return await SupabaseService.uploadPostAsset(postId, blob);
  } catch (error) {
    console.error("Imagen 3 Generation Error:", error);
    // Fallback if generation fails
    return "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1024";
  }
};