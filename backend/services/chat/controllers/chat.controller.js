import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";

export const createConversation = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];

    console.log("userId:", userId);

    const conversation = await Conversation.create({
      userId,
    });

    return res.status(200).json(conversation);
  } catch (error) {
    return res.status(500).json({
      message: `create conversation error ${error}`,
    });
  }
};

export const getConversations = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];

    console.log("userId:", userId);

    const conversations = await Conversation
      .find({ userId })
      .sort({ updatedAt: -1 });

    return res.status(200).json(conversations);
  } catch (error) {
    return res.status(500).json({
      message: `get conversation error ${error}`,
    });
  }
};

export const updateConversation = async (req, res) => {
  try {
    const { id, title } = req.body;

    const conversation = await Conversation.findByIdAndUpdate(
      id,
      { title },
      { new: true }
    );

    return res.status(200).json(conversation);
  } catch (error) {
    return res.status(500).json({
      message: `update conversation error ${error}`,
    });
  }
};

export const saveMessage = async (req, res) => {
  try {
    const {
      conversationId,
      role,
      content,
      images,
      artifacts
    } = req.body;

    if (!conversationId || conversationId === "undefined") {
      return res.status(400).json({
        message: "Valid conversationId is required",
      });
    }

    const message = await Message.create({
      conversationId,
      content,
      role,
      images,
      artifacts
    });

    await Conversation.findByIdAndUpdate(conversationId, {
      updatedAt: new Date(),
    });

    return res.status(200).json(message);
  } catch (error) {
    return res.status(500).json({
      message: `create message error ${error}`,
    });
  }
};

export const deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.headers["x-user-id"];

    if (!conversationId) {
      return res.status(400).json({ message: "conversationId is required" });
    }

    const filter = userId
      ? { _id: conversationId, userId }
      : { _id: conversationId };

    const deleted = await Conversation.findOneAndDelete(filter);

    if (!deleted) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    await Message.deleteMany({ conversationId });

    return res.status(200).json({
      message: "Conversation deleted successfully",
      conversationId,
    });
  } catch (error) {
    return res.status(500).json({
      message: `delete conversation error ${error}`,
    });
  }
};

export const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      conversationId: req.params.conversationId,
    });

    return res.status(200).json(messages);
  } catch (error) {
    return res.status(500).json({
      message: `get message error ${error}`,
    });
  }
};


/* ================================
   UPDATE ARTIFACT
================================ */

export const updateArtifact = async (req, res) => {
  try {
    const { artifactId } = req.params;
    const { files } = req.body;

    if (!files || !Array.isArray(files)) {
      return res.status(400).json({
        message: "files must be an array",
      });
    }

    const message = await Message.findOne({
      "artifacts.id": Number(artifactId),
    });

    if (!message) {
      return res.status(404).json({
        message: "Artifact not found",
      });
    }

    const artifact = message.artifacts.find(
      (item) => item.id === Number(artifactId)
    );

    if (!artifact) {
      return res.status(404).json({
        message: "Artifact not found",
      });
    }

    artifact.files = files;

    await message.save();

    return res.status(200).json({
      message: "Artifact updated successfully",
      artifact,
    });

  } catch (error) {
    console.error("UPDATE ARTIFACT ERROR:", error);

    return res.status(500).json({
      message: `update artifact error ${error.message}`,
    });
  }
};