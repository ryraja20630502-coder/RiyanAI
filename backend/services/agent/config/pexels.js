import "dotenv/config";

export const imageSearchTool = {
  invoke: async ({ query }) => {
    console.log("🖼️ PEXELS QUERY:", query);

    if (!query || !query.trim()) {
      return [];
    }

    if (!process.env.PEXELS_API_KEY) {
      console.warn("⚠️ PEXELS_API_KEY is not set; skipping Pexels search.");
      return [];
    }

    console.log(
      "🔑 PEXELS KEY EXISTS:",
      !!process.env.PEXELS_API_KEY
    );

    const response = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(
        query
      )}&per_page=5`,
      {
        headers: {
          Authorization: process.env.PEXELS_API_KEY,
        },
      }
    );

    console.log("🖼️ PEXELS STATUS:", response.status);

    if (!response.ok) {
      const errorText = await response.text();

      console.log("❌ PEXELS ERROR:", errorText);

      throw new Error(`Pexels API error: ${response.status}`);
    }

    const data = await response.json();

    console.log(
      "🖼️ PEXELS PHOTOS:",
      data.photos?.length
    );

    return (
      data.photos?.map((photo) => ({
        id: photo.id,
        title: photo.alt || "",
        imageUrl: photo.src.large,
        thumbnailUrl: photo.src.medium,
        photographer: photo.photographer,
        sourceUrl: photo.url,
      })) || []
    );
  },
};