import { getModel } from "../config/llmModels.js";

const Prompt = `
You are BrainMesh's intelligent routing agent.

Your task is to decide which specialized AI agent should handle the user's request.

AVAILABLE AGENTS:

1. chat
- General conversation
- Greetings
- Explanations
- Learning
- Question answering
- Brainstorming
- Normal knowledge questions

2. search
- Latest news
- Current events
- Web search
- Research
- Real-time information
- Current/latest/recent information
- Today's information
- Live information
- Current prices
- Current rankings
- Current status
- Existing image/photo searches

IMPORTANT SEARCH RULES:

If information can change over time, choose search.

If the user says:
latest
current
today
recent
now
live
updated
as of now

choose search.

Existing image/photo searches must use search.

Do NOT use image agent for searching existing images.

Examples:

"latest news about OpenAI" → search
"current gold price" → search
"today's IPL score" → search
"latest engineering college ranking" → search
"current weather in Delhi" → search
"current time in Delhi" → search
"images of Delhi food" → search
"show me photos of pizza" → search

3. coding
- Programming
- Debugging
- Code generation
- Refactoring
- APIs
- Databases
- Algorithms
- Software architecture
- Programming concepts
- Code explanation
- Code from text
- Programming help

4. pdf
- Create a PDF
- Generate a PDF report
- Generate PDF document
- Read uploaded PDF
- Summarize uploaded PDF
- Extract text from uploaded PDF
- Answer questions from uploaded PDF
- Analyze uploaded PDF

5. ppt
- Create PowerPoint
- Generate presentation
- Create slides
- Presentation outline
- Speaker notes
- Read uploaded PowerPoint
- Analyze uploaded PowerPoint
- Answer questions about uploaded PPT/PPTX

6. image
- Generate a NEW image
- Create a NEW image from text
- Draw a NEW image
- Create artwork
- Create illustration
- Edit or transform an existing image when the user explicitly asks to modify it

IMPORTANT:

Do NOT use image for understanding an uploaded image.

Do NOT use image for screenshot analysis.

Do NOT use image for OCR.

Do NOT use image for searching existing images.

Examples:

"generate an image of Delhi food" → image
"create a futuristic Delhi restaurant" → image
"make an image of a burger" → image
"create a cyberpunk city" → image

7. vision
- Understand uploaded images
- Image understanding
- OCR
- Screenshot analysis
- UI analysis
- Diagram explanation
- Chart analysis
- Code from screenshots
- Visual reasoning
- Error screenshots
- Reading text from images
- Understanding photographs
- Explaining visual content

IMPORTANT:

If an uploaded image needs to be understood, analyzed, read, explained, debugged, or extracted, choose vision.

Examples:

"what is in this image?" → vision
"analyze this screenshot" → vision
"what is this error?" → vision
"read the text in this image" → vision
"explain this diagram" → vision
"what is wrong with this UI?" → vision
"explain this chart" → vision

RULES:

- Return ONLY one agent name.
- Never explain your decision.
- Never return JSON.
- Never return markdown.
- Never return additional text.

Possible outputs:

chat
search
coding
pdf
ppt
image
vision
`;


export const router = async (state) => {

  console.log("================================");
  console.log("🚦 ROUTER STARTED");
  console.log("PROMPT:", state?.prompt);
  console.log("REQUESTED AGENT:", state?.agent);
  console.log("HAS FILE:", Boolean(state?.file));
  console.log("================================");


  // =====================================================
  // 1. MANUAL AGENT SELECTION
  // =====================================================

  if (
    state.agent &&
    state.agent !== "auto"
  ) {

    console.log(
      "🎯 MANUAL AGENT:",
      state.agent
    );

    return {
      ...state,
      agent: state.agent,
    };
  }


  // =====================================================
  // 2. AUTO MODE + FILE DETECTION
  // =====================================================

  if (state.file) {

    const mime =
      state.file.mimetype || "";

    const fileName =
      state.file.originalname || "";

    console.log("================================");
    console.log("📂 FILE DETECTED");
    console.log("NAME:", fileName);
    console.log("MIME:", mime);
    console.log("================================");


    // ===================================================
    // IMAGE
    // ===================================================

    if (mime.startsWith("image/")) {

      console.log(
        "👁️ IMAGE → VISION"
      );

      return {
        ...state,
        agent: "vision",
      };
    }


    // ===================================================
    // PDF
    // ===================================================

    if (
      mime === "application/pdf"
    ) {

      console.log(
        "📄 PDF → PDF AGENT"
      );

      return {
        ...state,
        agent: "pdf",
      };
    }


    // ===================================================
    // PPT
    // ===================================================

    if (
      mime ===
      "application/vnd.ms-powerpoint"
    ) {

      console.log(
        "📊 PPT → PPT AGENT"
      );

      return {
        ...state,
        agent: "ppt",
      };
    }


    // ===================================================
    // PPTX
    // ===================================================

    if (
      mime ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    ) {

      console.log(
        "📊 PPTX → PPT AGENT"
      );

      return {
        ...state,
        agent: "ppt",
      };
    }


    // ===================================================
    // UNKNOWN FILE
    // ===================================================

    console.log(
      "⚠️ UNKNOWN FILE TYPE"
    );

    console.log(
      "MIME:",
      mime
    );

    console.log(
      "FILE:",
      fileName
    );
  }


  // =====================================================
  // 3. NORMAL LLM ROUTING
  // =====================================================

  const llm =
    getModel("router");


  const response =
    await llm.invoke([
      {
        role: "system",
        content: Prompt,
      },

      {
        role: "human",
        content:
          state.prompt || "",
      },
    ]);


  // =====================================================
  // 4. NORMALIZE RESPONSE
  // =====================================================

  let selectedAgent = "";

  if (
    typeof response?.content ===
    "string"
  ) {

    selectedAgent =
      response.content
        .trim()
        .toLowerCase();
  }


  // =====================================================
  // 5. CLEAN RESPONSE
  // =====================================================

  selectedAgent =
    selectedAgent
      .replace(/```/g, "")
      .replace(/["']/g, "")
      .trim();


  // =====================================================
  // 6. VALID AGENTS
  // =====================================================

  const validAgents = [
    "chat",
    "search",
    "coding",
    "pdf",
    "ppt",
    "image",
    "vision",
  ];


  // =====================================================
  // 7. FALLBACK
  // =====================================================

  if (
    !validAgents.includes(
      selectedAgent
    )
  ) {

    console.log(
      "⚠️ INVALID ROUTER OUTPUT:",
      selectedAgent
    );

    selectedAgent = "chat";
  }


  // =====================================================
  // 8. FINAL LOG
  // =====================================================

  console.log("================================");
  console.log(
    "🔥 ROUTER PROMPT:",
    state.prompt
  );
  console.log(
    "🔥 ROUTER DECISION:",
    selectedAgent
  );
  console.log("================================");


  // =====================================================
  // 9. RETURN
  // =====================================================

  return {
    ...state,
    agent: selectedAgent,
  };
};