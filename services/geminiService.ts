
import { GoogleGenAI, Type, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const suggestionsModel = "gemini-2.5-flash-lite";
const editModel = "gemini-2.5-flash-image";

/**
 * Generates a list of creative photo editing suggestions.
 */
export async function getEditSuggestions(): Promise<string[]> {
  try {
    const response = await ai.models.generateContent({
      model: suggestionsModel,
      contents: "Generate a list of 5 creative, short, and fun photo editing prompts. Examples: 'Make it a vibrant pop-art painting', 'Add a dreamy, ethereal glow', 'Transform into a classic black and white film still'. Return only a JSON array of strings.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
          },
        },
      },
    });
    const jsonText = response.text.trim();
    const suggestions = JSON.parse(jsonText);
    return suggestions;
  } catch (error) {
    console.error("Error fetching edit suggestions:", error);
    // Return fallback suggestions on error
    return [
      "Add a retro filter",
      "Turn into a pencil sketch",
      "Make it look like a comic book",
      "Give it a cyberpunk vibe",
      "Add a magical sparkle effect",
    ];
  }
}

/**
 * Edits an image using a base64 string and a text prompt.
 */
export async function editImage(base64Image: string, prompt: string): Promise<string> {
  // Gemini API expects the base64 string without the data URL prefix
  const pureBase64Image = base64Image.split(',')[1];

  const imagePart = {
    inlineData: {
      data: pureBase64Image,
      mimeType: "image/jpeg",
    },
  };

  const textPart = {
    text: prompt,
  };

  const response = await ai.models.generateContent({
    model: editModel,
    contents: {
      parts: [imagePart, textPart],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const firstPart = response.candidates?.[0]?.content?.parts?.[0];
  if (firstPart && firstPart.inlineData) {
    const newBase64 = firstPart.inlineData.data;
    return `data:image/jpeg;base64,${newBase64}`;
  } else {
    throw new Error("No image data found in the API response.");
  }
}
