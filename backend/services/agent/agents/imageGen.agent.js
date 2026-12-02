import axios from "axios";
import { getModel } from "../config/llmModels.js";

export const imageAgent = async (state) => {
  try {
    const llm = await getModel("image");

    const promptResponse = await llm.invoke(`

You are an elite AI image prompt engineer.

Convert the user request into a highly detailed image generation prompt.

Requirements:

- Cinematic lighting
- Professional composition
- Ultra realistic
- High detail
- Beautiful color palette
- Sharp focus
- 8K quality
- Photorealistic
- Depth of field
- Professional photography
- Stunning visuals

Return only the image prompt.

User Request:

${state.prompt}

`);

    const enhancedPrompt = promptResponse.content.trim();

    const imageUrl =
      `https://image.pollinations.ai/prompt/${encodeURIComponent(
        enhancedPrompt
      )}`;

    // Generate image
    await axios.get(imageUrl, {
      responseType: "arraybuffer",
    });

    console.log("🔥 GENERATED IMAGE URL:", imageUrl);

    return {
      ...state,

      aiResponse: `
# 🖼️ Image Generated Successfully

![Generated Image](${imageUrl})

📥 [Open Image](${imageUrl})
`,
    };

  } catch (error) {
    console.log("❌ Image Agent Error:", error);

    return {
      ...state,
      aiResponse: "❌ Failed to generate image.",
    };
  }
};