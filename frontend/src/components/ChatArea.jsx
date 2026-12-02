import React, { useEffect, useState } from "react";
import Nav from "./Nav";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import { setMessages } from "../redux/messageSlice";
import { useDispatch, useSelector } from "react-redux";
import getMessages from "../features/getMessages";

function ChatArea() {
  const { selectedConversation } = useSelector(
    (state) => state.conversation
  );
  const [suggestedPrompt, setSuggestedPrompt] = useState("");

  const dispatch = useDispatch();

  useEffect(() => {
    const getMesg = async () => {
      if (!selectedConversation) {
        dispatch(setMessages([]));
        return;
      }

      if (selectedConversation.title === "New Chat") {
        dispatch(setMessages([]));
        return;
      }

      try {
        const data = await getMessages(selectedConversation._id);
        dispatch(setMessages(data || []));
      } catch (error) {
        console.error("Error getting messages:", error);
        dispatch(setMessages([]));
      }
    };

    getMesg();
  }, [selectedConversation?._id, dispatch]);

  return (
    <main className="flex flex-col flex-1 min-w-0 min-h-0 h-full overflow-hidden bg-[#0d0f14]">
      
      {/* NAVBAR */}
      <div className="shrink-0 w-full">
        <Nav />
      </div>

      {/* MESSAGES */}
      <MessageList onSuggestion={setSuggestedPrompt} />

      {/* INPUT */}
      <div className="shrink-0 w-full">
        <ChatInput
          suggestedPrompt={suggestedPrompt}
          onSuggestionConsumed={() => setSuggestedPrompt("")}
        />
      </div>

    </main>
  );
}

export default ChatArea;