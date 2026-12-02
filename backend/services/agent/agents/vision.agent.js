import fs from "fs/promises";

import {
  SystemMessage,
  HumanMessage,
} from "@langchain/core/messages";

import { getModel } from "../config/llmModels.js";




export const visionAgent = async (state) => {

  try {

    console.log(
      "================================"
    );

    console.log(
      "👁️ VISION AGENT STARTED"
    );

    console.log(
      "================================"
    );


    // ==========================================
    // VALIDATE FILE
    // ==========================================

    if (!state.file) {

      console.log(
        "⚠️ No image uploaded"
      );

      return {
        ...state,

        aiResponse:
          "Please upload an image so I can analyze it.",

        images: [],

        artifacts: [],
      };
    }


    // ==========================================
    // VALIDATE IMAGE TYPE
    // ==========================================

    const mimeType =
      state.file.mimetype || "";


    if (
      !mimeType.startsWith("image/")
    ) {

      console.log(
        "⚠️ Invalid file for VisionAgent:",
        mimeType
      );

      return {
        ...state,

        aiResponse:
          "Vision Agent can analyze image files only. Please upload PNG, JPG, JPEG, WEBP, or another supported image.",

        images: [],

        artifacts: [],
      };
    }


    // ==========================================
    // FILE INFORMATION
    // ==========================================

    console.log(
      "📷 File:",
      state.file.originalname
    );

    console.log(
      "📦 Mime:",
      state.file.mimetype
    );

    console.log(
      "📍 Path:",
      state.file.path
    );

    console.log(
      "📏 Size:",
      state.file.size
    );


    // ==========================================
    // CHECK AGENT LIMIT
    // ==========================================

    
    
    
    


    // ==========================================
    // DEDUCT CREDITS
    // ==========================================

    
    
    
    


    console.log(
      "💳 Vision credits processed"
    );


    // ==========================================
    // GET VISION MODEL
    // ==========================================

    const llm =
      getModel("vision");


    if (!llm) {

      throw new Error(
        "Vision model could not be loaded."
      );
    }


    console.log(
      "🧠 Vision model loaded"
    );


    // ==========================================
    // READ IMAGE
    // ==========================================

    const imageBuffer =
      await fs.readFile(
        state.file.path
      );


    console.log(
      "📖 Image file read successfully"
    );


    // ==========================================
    // CONVERT TO BASE64
    // ==========================================

    const base64Image =
      imageBuffer.toString(
        "base64"
      );


    console.log(
      "🔄 Image converted to Base64"
    );


    // ==========================================
    // SYSTEM PROMPT
    // ==========================================

    const systemMessage =
      new SystemMessage(`

You are BrainMesh Vision Agent.

Your job is to analyze the image uploaded by the user.

Rules:

1. Analyze only the uploaded image.

2. Answer the user's question accurately.

3. If text is visible, extract and explain it.

4. If code is visible, explain the code and identify errors.

5. If an error message is visible, explain:
   - what the error means
   - why it happens
   - how to fix it

6. If a chart or graph is visible, explain the important information.

7. If a table is visible, summarize its contents.

8. If a UI or website screenshot is visible, explain the relevant UI elements.

9. If a diagram is visible, explain its structure and meaning.

10. If the image contains a programming error screenshot, identify the likely cause and provide a fix.

11. If something is unreadable or unclear, explicitly say that.

12. Never invent information that cannot be determined from the image.

13. Use Markdown when it improves readability.

14. Keep the answer directly related to the user's question.

15. Do not claim to see information that is not visible in the uploaded image.

You are part of BrainMesh, an AI multi-agent platform.

`);


    // ==========================================
    // USER MESSAGE
    // ==========================================

    const userMessage =
      new HumanMessage({

        content: [

          {
            type: "text",

            text:
              state.prompt?.trim() ||
              "Describe and analyze this image."
          },


          {
            type: "image_url",

            image_url: {

              url:
                `data:${mimeType};base64,${base64Image}`

            }

          }

        ]

      });


    // ==========================================
    // MULTIMODAL MESSAGES
    // ==========================================

    const messages = [

      systemMessage,

      userMessage,

    ];


    // ==========================================
    // SEND TO GEMINI
    // ==========================================

    console.log(
      "🚀 Sending image to Vision model..."
    );


    const response =
      await llm.invoke(
        messages
      );


    // ==========================================
    // NORMALIZE RESPONSE
    // ==========================================

    let aiResponse = "";


    if (
      typeof response?.content ===
      "string"
    ) {

      aiResponse =
        response.content;

    } else if (
      Array.isArray(
        response?.content
      )
    ) {

      aiResponse =
        response.content
          .map((item) => {

            if (
              typeof item ===
              "string"
            ) {
              return item;
            }

            if (
              item?.text
            ) {
              return item.text;
            }

            return "";

          })
          .join("\n")
          .trim();

    } else {

      aiResponse =
        JSON.stringify(
          response?.content || ""
        );
    }


    // ==========================================
    // RESPONSE VALIDATION
    // ==========================================

    if (!aiResponse) {

      aiResponse =
        "I couldn't generate a response for this image.";
    }


    // ==========================================
    // LOG RESPONSE
    // ==========================================

    console.log(
      "================================"
    );

    console.log(
      "👁️ VISION RESPONSE:"
    );

    console.log(
      aiResponse
    );

    console.log(
      "================================"
    );


    // ==========================================
    // RETURN GRAPH STATE
    // ==========================================

    return {

      ...state,

      aiResponse,

      images: [],

      artifacts: [],

      directResponse: true,

    };


  } catch (error) {

    // ==========================================
    // ERROR
    // ==========================================

    console.error(
      "================================"
    );

    console.error(
      "🔥 VISION AGENT ERROR"
    );

    console.error(
      "Message:",
      error?.message
    );

    console.error(
      "Stack:",
      error?.stack
    );

    console.error(
      "================================"
    );


    return {

      ...state,

      aiResponse:
        `Vision Agent error: ${error?.message || "Unknown error"}`,

      images: [],

      artifacts: [],

    };


  } finally {

    // ==========================================
    // DELETE TEMPORARY IMAGE
    // ==========================================

    if (
      state.file?.path
    ) {

      try {

        await fs.unlink(
          state.file.path
        );


        console.log(
          "🗑️ Deleted temporary image:",
          state.file.path
        );


      } catch (error) {

        console.log(
          "⚠️ Could not delete temporary image:",
          error?.message
        );

      }

    }

  }

};