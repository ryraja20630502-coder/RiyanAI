import express from "express";
import {
  createConversation,
  getConversations,
  saveMessage,
  updateConversation,
  getMessages,
  updateArtifact,
  deleteConversation,
} from "../controllers/chat.controller.js";

const router = express.Router();

router.get("/create-conversation", createConversation);

router.get("/get-conversations", getConversations);
router.post("/update-conversation", updateConversation);
router.post("/update-conversations", updateConversation);
router.delete("/delete-conversation/:conversationId", deleteConversation);

router.post("/save-message", saveMessage);

router.put("/artifacts/:artifactId", updateArtifact);
router.post("/get-messages/:conversationId",getMessages);

export default router;