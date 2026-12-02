import { Annotation } from "@langchain/langgraph";

export const agentState = Annotation.Root({

  prompt: Annotation(),

  aiResponse: Annotation(),

  agent: Annotation(),

  userId: Annotation(),

  conversationId: Annotation(),

  history: Annotation(),

  searchResults: Annotation(),

  images: Annotation(),

  file: Annotation(),

  directResponse: Annotation(),

  artifacts: Annotation(),

});