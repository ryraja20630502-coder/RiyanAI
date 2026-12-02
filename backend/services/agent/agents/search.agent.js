import crypto from "crypto";

import { getModel } from "../config/llmModels.js";
import { searchTool } from "../config/firecrawl.js";
import { imageSearchTool } from "../config/pexels.js";

export const searchAgent = async (state) => {
  console.log("🚨 SEARCH AGENT RUNNING");
  console.log("🚨 PROMPT =", state.prompt);

  const originalPrompt = state.prompt || "";
  const prompt = originalPrompt.toLowerCase().trim();

  let cleanedResults = [];
  let images = [];

  console.log("🔥 SEARCH AGENT PROMPT:", prompt);

  // =====================================================
  // CURRENT TIME
  // =====================================================

  const isTimeQuery =
    prompt.includes("current time") ||
    prompt.includes("what time") ||
    prompt.includes("time right now") ||
    prompt.includes("time in delhi") ||
    prompt.includes("time in india");

  if (isTimeQuery) {
    const currentTime = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "full",
      timeStyle: "medium",
    }).format(new Date());

    console.log("⏰ TIME QUERY:", currentTime);

    return {
      ...state,
      aiResponse: `The current time in Delhi is **${currentTime}**.`,
      directResponse: true,
      searchResults: [],
      images: [],
    };
  }

  // =====================================================
  // IMAGE INTENT
  // =====================================================

  const wantsImages =
    prompt.includes("image") ||
    prompt.includes("images") ||
    prompt.includes("photo") ||
    prompt.includes("photos") ||
    prompt.includes("picture") ||
    prompt.includes("pictures") ||
    prompt.includes("तस्वीर") ||
    prompt.includes("तस्वीरें") ||
    prompt.includes("फोटो") ||
    prompt.includes("चित्र");

  console.log("🖼️ WANTS IMAGES:", wantsImages);

  // =====================================================
  // IMAGE SEARCH
  // =====================================================

  if (wantsImages) {
    try {
      // ===================================================
      // CLEAN IMAGE QUERY
      // ===================================================

      const imageQuery = originalPrompt
        // English
        .replace(
          /\b(show me|show|give me|get me|find me|images?|photos?|pictures?)\b/gi,
          ""
        )

        // Hinglish
        .replace(
          /\b(of|me|ki|ke|ka|de|do|ab|dikhao|dikhado|chahiye)\b/gi,
          ""
        )

        // Hindi
        .replace(
          /\b(तस्वीर|तस्वीरें|फोटो|चित्र|दिखाओ|दिखा|चाहिए|की|के|का|मुझे|अब|दे)\b/gi,
          ""
        )

        // Multiple spaces
        .replace(/\s+/g, " ")

        .trim();

      console.log(
        "🖼️ CLEAN IMAGE QUERY:",
        imageQuery
      );

      // ===================================================
      // LLM IMAGE QUERY CLASSIFICATION
      // ===================================================

      const llm = await getModel("chat");

      const classifierResponse = await llm.invoke([
        {
          role: "system",
          content: `
You are an image-search query classifier.

Classify the user's image query into exactly ONE category:

PERSON
PLACE
OBJECT
GENERIC

PERSON:
A specific identifiable person.

Examples:
Virat Kohli
Virender Sehwag
MS Dhoni
Lionel Messi
Cristiano Ronaldo
Elon Musk
Sachin Tendulkar

PLACE:
A specific identifiable place, landmark, building,
monument, city landmark, etc.

Examples:
Taj Mahal
Eiffel Tower
India Gate
Burj Khalifa

OBJECT:
A specific identifiable object, product, vehicle,
brand/product model, etc.

Examples:
iPhone 17 Pro
Tesla Model S
MacBook Pro

GENERIC:
A general category, concept, activity, animal,
food, nature, sport, etc.

Examples:
cricket
cars
dogs
mountains
sunset
food
nature
football

IMPORTANT:

- A named person should be PERSON.
- A named landmark should be PLACE.
- A specific product/object should be OBJECT.
- General categories should be GENERIC.

Return ONLY one word:

PERSON
PLACE
OBJECT
GENERIC

Do not explain anything.
`,
        },
        {
          role: "user",
          content: imageQuery,
        },
      ]);

      // ===================================================
      // GET CLASSIFICATION
      // ===================================================

      const queryType = classifierResponse.content
        .toString()
        .trim()
        .toUpperCase();

      console.log(
        "🧠 IMAGE QUERY TYPE:",
        queryType
      );

      // ===================================================
      // DECIDE SEARCH ENGINE
      // ===================================================

      const fetchFirecrawlImages = async (q) => {
        const results = await searchTool.invoke({
          query: q,
          imageSearch: true,
        });

        const firecrawlImages = results?.images || [];
        console.log("🔥 FIRECRAWL IMAGES FOUND:", firecrawlImages.length);

        const mapped = firecrawlImages
          .filter((image) => image && image.imageUrl)
          .map((image) => ({
            id: crypto.randomUUID(),
            title: image.title || q,
            imageUrl: image.imageUrl,
            thumbnailUrl: image.imageUrl,
            photographer: "",
            sourceUrl: image.url || "",
          }));

        return mapped.filter(
          (image, index, self) =>
            index === self.findIndex((item) => item.imageUrl === image.imageUrl)
        );
      };

      const hasPexelsKey = Boolean(process.env.PEXELS_API_KEY?.trim());
      const useFirecrawl =
        !hasPexelsKey ||
        queryType === "PERSON" ||
        queryType === "PLACE" ||
        queryType === "OBJECT";

      console.log("🔥 USE FIRECRAWL:", useFirecrawl);

      if (useFirecrawl) {
        console.log("🔎 USING FIRECRAWL IMAGE SEARCH");
        images = await fetchFirecrawlImages(imageQuery);
        console.log("🖼️ EXTRACTED FIRECRAWL IMAGES:", images.length);
      } else {
        console.log("🌄 GENERIC IMAGE QUERY — USING PEXELS");
        if (imageQuery) {
          try {
            images = await imageSearchTool.invoke({ query: imageQuery });
          } catch (pexelsError) {
            console.warn(
              "⚠️ Pexels failed, falling back to Firecrawl:",
              pexelsError.message
            );
            images = await fetchFirecrawlImages(imageQuery);
          }
        }
        console.log("🖼️ PEXELS IMAGES:", images.length);
      }

      // ===================================================
      // FINAL IMAGE RESULT
      // ===================================================

      console.log(
        "===================================="
      );

      console.log(
        "🖼️ FINAL IMAGES COUNT:",
        images.length
      );

      console.dir(
        images,
        { depth: null }
      );

      console.log(
        "===================================="
      );

      // ===================================================
      // RETURN DIRECTLY
      // ===================================================

      return {
        ...state,

        searchResults: [],

        images:
          Array.isArray(images)
            ? images
            : [],

        aiResponse:
          images.length > 0
            ? "Here are the images you requested."
            : "I couldn't find relevant images for that request.",

        directResponse: true,
      };

    } catch (error) {
      console.error(
        "❌ IMAGE SEARCH ERROR:",
        error
      );

      return {
        ...state,

        searchResults: [],

        images: [],

        aiResponse:
          "I couldn't find relevant images for that request.",

        directResponse: true,
      };
    }
  }

  // =====================================================
  // NORMAL WEB SEARCH
  // =====================================================

  try {
    console.log(
      "🔎 NORMAL WEB SEARCH"
    );

    const results =
      await searchTool.invoke({
        query: originalPrompt,
      });

    console.log(
      "🔥 FIRECRAWL RESULTS:"
    );

    console.dir(
      results,
      { depth: null }
    );

    console.log(
      "🔥 RESULTS KEYS:",
      Object.keys(results || {})
    );

    console.log(
      "🔥 WEB RESULT KEYS:",
      results?.web?.map(
        (r) => Object.keys(r)
      )
    );

    cleanedResults =
      results?.web?.map(
        (result) => ({
          title:
            result.title,

          description:
            result.description,

          url:
            result.url,
        })
      ) || [];

  } catch (error) {
    console.error(
      "❌ FIRECRAWL ERROR:",
      error.message
    );
  }

  // =====================================================
  // FINAL NORMAL SEARCH STATE
  // =====================================================

  console.log(
    "🔥 FINAL SEARCH RESULTS:",
    cleanedResults
  );

  return {
    ...state,

    searchResults:
      cleanedResults,

    images: [],

    directResponse: false,
  };
};