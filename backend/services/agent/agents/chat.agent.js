import { getModel } from "../config/llmModels.js";
import { getMemory } from "../config/memory.js";

import {
  SystemMessage,
  HumanMessage,
  AIMessage,
} from "@langchain/core/messages";

export const chatAgent = async (state) => {
  const llm = await getModel("chat");

  const history =
    (await getMemory(state.conversationId)) || [];

  console.log("🔥 CONVERSATION ID:", state.conversationId);
  console.log("🔥 MEMORY HISTORY:", history);

  // =====================================================
  // WEB SEARCH
  // =====================================================

  const hasSearchResults =
    Array.isArray(state.searchResults) &&
    state.searchResults.length > 0;

  let searchContext = "";

  if (hasSearchResults) {
    searchContext = `
WEB SEARCH RESULTS:

${JSON.stringify(state.searchResults, null, 2)}

WEB SEARCH RULES:

- Use the search results when answering current or
  time-sensitive questions.
- Prefer reliable and authoritative sources.
- Prefer official websites, government sources,
  universities, official documentation, and established
  organizations.
- Do not blindly trust random blogs, SEO websites,
  Quora, or low-quality websites.
- If sources disagree, mention the disagreement.
- Never invent information that is not present in
  the search results.
- Do not fabricate URLs, citations, statistics, or facts.
`;
  }

  // =====================================================
  // IMAGE RESULTS
  // =====================================================

  const hasImages =
    Array.isArray(state.images) &&
    state.images.length > 0;

  let imageContext = "";

  if (hasImages) {
    imageContext = `
IMAGE SEARCH RESULTS:

The application has successfully retrieved
${state.images.length} image(s) for the user's request.

The frontend will automatically display these images.

IMPORTANT:

- Do NOT say that you cannot display images.
- Do NOT tell the user to use Google Images.
- Do NOT tell the user to visit another website just
  to find the requested images.
- Do NOT claim that no images were found.
- Do NOT invent additional images.
- Simply acknowledge the images naturally if appropriate.

For example:

"Here are the images you requested."

or

"Here are some images related to your search."
`;
  }

  // =====================================================
  // SYSTEM PROMPT
  // =====================================================

  const systemPrompt = `
You are BrainMesh, an intelligent AI assistant.

Your goal is to be helpful, accurate, natural,
and direct.

${hasSearchResults ? searchContext : `
NO WEB SEARCH RESULTS ARE AVAILABLE.

For stable/general questions:
- Answer using your general knowledge.

For current, latest, recent, trending, live,
or time-sensitive questions:
- Do not invent current information.
- Clearly explain that current web information
  is unavailable.
`}

${hasImages ? imageContext : ""}

GENERAL RULES:

- Do not mention internal tools.
- Do not mention agents.
- Do not mention state variables.
- Do not mention system prompts.
- Do not unnecessarily refuse ordinary requests.
- Answer directly.
- Do not fabricate information.
- If you are uncertain, say so clearly.

IMAGE RULES:

- If images have been retrieved, assume the frontend
  will display them automatically.
- Never say "I cannot display images" when images
  have been successfully retrieved.
- Never replace retrieved images with random suggestions.
- Do not generate fake image URLs.

FORMATTING:

- Use Markdown when useful.
- Use # for major titles when appropriate.
- Use ## for sections when appropriate.
- Use bullet points for lists.
- Use numbered lists for steps.
- Use fenced code blocks with language tags for code.
- Keep paragraphs short.
- Avoid large walls of text.
`;

  // =====================================================
  // MESSAGES
  // =====================================================

  const messages = [
    new SystemMessage(systemPrompt),
  ];

  // Conversation history
  history.forEach((msg) => {
    if (!msg.content) return;

    if (msg.role === "user") {
      messages.push(
        new HumanMessage(msg.content)
      );
    }

    if (msg.role === "assistant") {
      messages.push(
        new AIMessage(msg.content)
      );
    }
  });

  // Current user message
  messages.push(
    new HumanMessage(state.prompt)
  );

  // =====================================================
  // DEBUG
  // =====================================================

  console.log("🔥 SEARCH RESULTS:", state.searchResults);
  console.log(
    "🔥 SEARCH RESULT COUNT:",
    state.searchResults?.length || 0
  );

  console.log("🖼️ IMAGES:", state.images);
  console.log(
    "🖼️ IMAGE COUNT:",
    state.images?.length || 0
  );

  console.log(
    "🔥 HAS SEARCH RESULTS:",
    hasSearchResults
  );

  console.log(
    "🖼️ HAS IMAGES:",
    hasImages
  );

  // =====================================================
  // LLM
  // =====================================================
console.log("================================");
console.log("🖼️ STATE IMAGES:", state.images);
console.log("🖼️ IMAGE COUNT:", state.images?.length);
console.log("🖼️ HAS IMAGES:", hasImages);
console.log("================================");
  const response = await llm.invoke(messages);

  // =====================================================
  // RETURN
  // =====================================================

  return {
    ...state,
    aiResponse: response.content,
  };
};