import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenRouter } from "@langchain/openrouter";

let groqInstance = null;
let geminiInstance = null;
let openrouterInstance = null;

function getGroq() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured.");
  }
  if (!groqInstance) {
    groqInstance = new ChatGroq({
      model: "openai/gpt-oss-120b",
      apiKey: process.env.GROQ_API_KEY,
      temperature: 0,
      maxTokens: 3000,
    });
  }
  return groqInstance;
}

function getGemini() {
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error("GOOGLE_API_KEY is not configured.");
  }
  if (!geminiInstance) {
    geminiInstance = new ChatGoogleGenerativeAI({
      model: "gemini-3.6-flash",
      apiKey: process.env.GOOGLE_API_KEY,
      temperature: 0,
    });
  }
  return geminiInstance;
}

function getOpenRouter() {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not configured.");
  }
  if (!openrouterInstance) {
    openrouterInstance = new ChatOpenRouter({
      model: "deepseek/deepseek-chat",
      apiKey: process.env.OPENROUTER_API_KEY,
      temperature: 0,
      maxTokens: 2500,
    });
  }
  return openrouterInstance;
}

export const getModel = (agent) => {
  switch (agent) {
    case "chat":
    case "search":
      return getGroq();

    case "coding":
      return getOpenRouter();

    case "vision":
      return getGemini();

    default:
      return getGroq();
  }
};
