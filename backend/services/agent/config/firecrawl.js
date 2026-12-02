import Firecrawl from "@mendable/firecrawl-js";
import "dotenv/config";

let firecrawlInstance = null;

function getFirecrawl() {
  if (!process.env.FIRECRAWL_API_KEY) {
    throw new Error("FIRECRAWL_API_KEY is not configured.");
  }
  if (!firecrawlInstance) {
    firecrawlInstance = new Firecrawl({
      apiKey: process.env.FIRECRAWL_API_KEY,
    });
  }
  return firecrawlInstance;
}

export const searchTool = {
  invoke: async ({ query, imageSearch = false }) => {
    console.log("🔎 FIRECRAWL QUERY:", query);
    console.log("🖼️ IMAGE SEARCH:", imageSearch);

    const firecrawl = getFirecrawl();

    const results = await firecrawl.search(query, {
      limit: 10,
      sources: imageSearch ? ["images"] : ["web"],
      ...(imageSearch
        ? {}
        : {
            scrapeOptions: {
              includeImages: true,
            },
          }),
    });

    console.log("🌐 WEB COUNT:", results?.web?.length || 0);
    console.log("🖼️ IMAGE COUNT:", results?.images?.length || 0);

    return results;
  },
};
