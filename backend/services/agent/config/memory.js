import redis from "../../../shared/redis/redis.js";
import { getMessages } from "../utils/getMessages.js";

export const getMemory = async (conversationId) => {
  const key = `messages-${conversationId}`;

  try {
    const cached = await redis.get(key);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (error) {
    console.warn("⚠️ Redis getMemory failed, falling back to Chat service:", error.message);
  }

  const messages = (await getMessages(conversationId)) || [];

  try {
    await redis.set(key, JSON.stringify(messages), "EX", 24 * 60 * 60);
  } catch (error) {
    console.warn("⚠️ Redis setMemory failed:", error.message);
  }

  return messages;
};

export const addMessage = async (
  conversationId,
  role,
  content,
  images = [],
  artifacts = []
) => {
  const key = `messages-${conversationId}`;

  try {
    const rawMessages = await redis.get(key);
    const messages = rawMessages ? JSON.parse(rawMessages) || [] : [];

    messages.push({
      role,
      content,
      images,
      artifacts,
    });

    if (messages.length > 20) {
      messages.shift();
    }

    await redis.set(key, JSON.stringify(messages));
  } catch (error) {
    console.warn("⚠️ Redis addMessage failed:", error.message);
  }
};
