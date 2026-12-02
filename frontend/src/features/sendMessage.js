import api from "../utils/axios";

async function sendMessage(payload) {
  try {
    const { data } = await api.post("/api/agent/chat", payload);

    return data;
  } catch (error) {
    console.error("🔥 SEND MESSAGE API ERROR");

    console.error("Message:", error?.message);

    console.error("Status:", error?.response?.status);

    console.error("Response:", error?.response?.data);

    throw error;
  }
}

export default sendMessage;
