import axios from "axios";
import redis from "../../../shared/redis/redis.js";
import { graph } from "../graph/graph.js";
import { addMessage } from "../config/memory.js";

export const agent = async (req, res) => {
  try {
    // ==========================================
    // REQUEST DATA
    // ==========================================

    const {
      prompt,
      conversationId,
      agent,
    } = req.body;

    // ==========================================
    // USER + FILE
    // ==========================================

    const userId =
      req.headers["x-user-id"] ||
      req.user?._id ||
      req.user?.id;

    const file = req.file;

    const finalPrompt =
      prompt?.trim() ||
      (
        file
          ? "Analyze this image."
          : ""
      );

    // ==========================================
    // LOGS
    // ==========================================

    console.log(
      "================================"
    );

    console.log(
      "🚀 AGENT REQUEST"
    );

    console.log(
      "Prompt:",
      finalPrompt
    );

    console.log(
      "Conversation ID:",
      conversationId
    );

    console.log(
      "Agent:",
      agent
    );

    console.log(
      "User ID:",
      userId
    );

    if (file) {
      console.log(
        "📷 UPLOADED FILE"
      );

      console.log(
        "Name:",
        file.originalname
      );

      console.log(
        "Mime:",
        file.mimetype
      );

      console.log(
        "Path:",
        file.path
      );

      console.log(
        "Size:",
        file.size
      );
    }

    console.log(
      "================================"
    );

    // ==========================================
    // CLEAR REDIS MEMORY
    // ==========================================

    try {
      await redis.del(`messages-${conversationId}`);
    } catch (redisErr) {
      console.warn("⚠️ Redis del skipped:", redisErr.message);
    }

    // ==========================================
    // SAVE USER MESSAGE
    // ==========================================

    const chatServiceUrl =
      process.env.CHAT_SERVICE || "http://localhost:8002";

    await axios.post(
      `${chatServiceUrl}/save-message`,
      {
        conversationId,

        role: "user",

        content: finalPrompt,

        // Save uploaded image metadata
        // if available
        ...(file && {
          file: {
            name: file.originalname,
            mimetype: file.mimetype,
          },
        }),
      }
    );

    console.log(
      "✅ User message saved"
    );

    // ==========================================
    // RUN AGENT GRAPH
    // ==========================================

    const result =
      await graph.invoke({
        prompt: finalPrompt,

        conversationId,

        agent,

        userId,

        file,
      });

    // ==========================================
    // GRAPH RESULT
    // ==========================================

    console.log(
      "🔥 GRAPH RESULT"
    );

    console.dir(
      result,
      {
        depth: null,
      }
    );

    // ==========================================
    // ARTIFACTS
    // ==========================================

    const artifacts =
      result?.artifacts || [];

    console.log(
      "🔥 GRAPH ARTIFACTS:"
    );

    console.dir(
      artifacts,
      {
        depth: null,
      }
    );

    console.log(
      "🔥 ARTIFACT COUNT:",
      artifacts.length
    );

    // ==========================================
    // RESPONSE
    // ==========================================

    const response =
      result?.aiResponse || "";

    const images =
      result?.images || [];

    console.log(
      "🔥 AI RESPONSE:",
      response
    );

    console.log(
      "🔥 IMAGES:",
      images
    );

    // ==========================================
    // SAVE USER MESSAGE TO MEMORY
    // ==========================================

    try {
      await addMessage(conversationId, "user", finalPrompt);
      await addMessage(
        conversationId,
        "assistant",
        response,
        images,
        artifacts
      );
    } catch (memErr) {
      console.warn("⚠️ Redis memory save skipped:", memErr.message);
    }

    // ==========================================
    // SAVE ASSISTANT MESSAGE
    // ==========================================

    await axios.post(
      `${chatServiceUrl}/save-message`,
      {
        conversationId,

        role: "assistant",

        content: response,

        images,

        artifacts,
      }
    );

    console.log(
      "✅ Assistant message saved"
    );

    // ==========================================
    // RESPONSE TO FRONTEND
    // ==========================================

    return res.status(200).json({
      response,

      images,

      artifacts,
    });

  } catch (error) {

    // ==========================================
    // ERROR
    // ==========================================

    console.error(
      "================================"
    );

    console.error(
      "🔥 AGENT ERROR"
    );

    console.error(
      "Message:",
      error?.message
    );

    if (error?.response) {

      console.error(
        "Status:",
        error.response.status
      );

      console.error(
        "Response:",
        error.response.data
      );
    }

    console.error(
      "Stack:",
      error?.stack
    );

    console.error(
      "================================"
    );

    return res.status(500).json({
      message:
        `Agent error: ${error?.message}`,
    });
  }
};