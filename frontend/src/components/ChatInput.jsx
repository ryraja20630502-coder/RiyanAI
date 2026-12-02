import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  setSelectedConversation,
  addConversation,
  setConvTitle,
} from "../redux/conversationSlice.js";

import { updateConversation } from "../features/updateConversation.js";
import { createConversation } from "../features/createConversation.js";

import {
  Paperclip,
  Mic,
  Send,
  Zap,
  MessageSquare,
  Code2,
  FileText,
  Presentation,
  ImageIcon,
  Globe,
  X,
} from "lucide-react";

import {
  addMessage,
  setLoading,
} from "../redux/messageSlice";

import sendMessage from "../features/sendMessage";

import {
  useSelector,
  useDispatch,
} from "react-redux";

function ChatInput({ suggestedPrompt,
  onSuggestionConsumed,}) {
  const [value, setValue] = useState("");
// ==========================================
// QUICK ACTION PROMPT
// ==========================================

useEffect(() => {
  if (!suggestedPrompt) {
    return;
  }

  setValue(suggestedPrompt);

  // Tell parent that prompt has been consumed
  onSuggestionConsumed?.();
}, [suggestedPrompt, onSuggestionConsumed]);
  const [selectedAgent, setSelectedAgent] =
    useState("Auto");

  const [selectedFile, setSelectedFile] =
    useState(null);

  const fileInputRef = useRef(null);

  const { selectedConversation } =
    useSelector(
      (state) => state.conversation
    );

  const {
    messages,
    loading,
  } = useSelector(
    (state) => state.message
  );

  const dispatch = useDispatch();

  let conversation =
    selectedConversation;

  // =====================================================
  // FILE SELECT
  // =====================================================

  const handleFileSelect = (event) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    console.log(
      "================================"
    );

    console.log(
      "📷 FILE SELECTED"
    );

    console.log(
      "Name:",
      file.name
    );

    console.log(
      "Type:",
      file.type
    );

    console.log(
      "Size:",
      file.size
    );

    console.log(
      "================================"
    );

    // Only allow images
    if (!file.type.startsWith("image/")) {
      alert(
        "Please select an image file."
      );

      event.target.value = "";

      return;
    }

    // Optional size limit: 10 MB
    if (file.size > 10 * 1024 * 1024) {
      alert(
        "Image size should be less than 10 MB."
      );

      event.target.value = "";

      return;
    }

    setSelectedFile(file);

    // Automatically select Vision agent
    setSelectedAgent("Vision");
  };

  // =====================================================
  // REMOVE FILE
  // =====================================================

  const handleRemoveFile = () => {
    console.log(
      "🗑️ IMAGE REMOVED"
    );

    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    // Return to Auto after removing image
    setSelectedAgent("Auto");
  };

  // =====================================================
  // SEND MESSAGE
  // =====================================================

  const handleSendMessage = async () => {
    const message = value.trim();

    // Allow:
    // 1. Normal text
    // 2. Image only
    // 3. Image + text
    if (
      (!message && !selectedFile) ||
      loading
    ) {
      return;
    }

    console.log(
      "================================"
    );

    console.log(
      "🚀 SEND MESSAGE STARTED"
    );

    console.log(
      "SELECTED:",
      selectedConversation
    );

    console.log(
      "CONVERSATION ID:",
      selectedConversation?._id
    );

    console.log(
      "SELECTED AGENT:",
      selectedAgent
    );

    console.log(
      "SELECTED FILE:",
      selectedFile
    );

    try {
      // =================================================
      // CREATE CONVERSATION
      // =================================================

      if (!conversation) {
        console.log(
          "🆕 Creating conversation..."
        );

        const conv =
          await createConversation();

        if (!conv?._id) {
          throw new Error(
            "Could not create conversation. Please log in and ensure backend services are running."
          );
        }

        dispatch(
          setSelectedConversation(
            conv
          )
        );

        dispatch(
          addConversation(conv)
        );

        conversation = conv;
      }

      // =================================================
      // UPDATE TITLE
      // =================================================

      if (
        conversation.title ===
        "New Chat"
      ) {
        const title =
          message ||
          selectedFile?.name?.slice(
            0,
            40
          ) ||
          "Image Analysis";

        await updateConversation({
          id: conversation._id,
          title: title,
        });

        dispatch(
          setConvTitle({
            conversationId:
              conversation._id,

            title: title,
          })
        );
      }

      // =================================================
      // FORM DATA
      // =================================================

      const payload =
        new FormData();

      payload.append(
        "prompt",
        message
      );

      payload.append(
        "conversationId",
        conversation._id
      );

      payload.append(
        "agent",
        selectedAgent.toLowerCase()
      );

      // Attach image
      if (selectedFile) {
        payload.append(
          "file",
          selectedFile
        );
      }

      console.log(
        "================================"
      );

      console.log(
        "📦 FORM DATA"
      );

      console.log(
        "Prompt:",
        message
      );

      console.log(
        "Conversation:",
        conversation._id
      );

      console.log(
        "Agent:",
        selectedAgent.toLowerCase()
      );

      console.log(
        "File:",
        selectedFile
      );

      console.log(
        "================================"
      );

      // =================================================
      // ADD USER MESSAGE
      // =================================================

      dispatch(
        addMessage({
          role: "user",

          content:
            message ||
            (
              selectedFile
                ? `📷 ${selectedFile.name}`
                : ""
            ),
        })
      );

      // =================================================
      // CLEAR INPUT
      // =================================================

      setValue("");

      // Do NOT remove selectedFile
      // until request has been sent.
      // We clear it after API call.

      // =================================================
      // START LOADING
      // =================================================

      dispatch(
        setLoading(true)
      );

      console.log(
        "⏳ LOADING STARTED"
      );

      // =================================================
      // API REQUEST
      // =================================================

      const data =
        await sendMessage(
          payload
        );

      console.log(
        "🔥 API RESPONSE:",
        data
      );

      console.log(
        "🔥 RESPONSE TYPE:",
        typeof data
      );

      // =================================================
      // ADD AI MESSAGE
      // =================================================

      dispatch(
        addMessage({
          role: "assistant",

          content:
            data?.response || "",

          images:
            data?.images || [],

          artifacts:
            data?.artifacts || [],
        })
      );

      console.log(
        "✅ AI MESSAGE ADDED"
      );

      // =================================================
      // CLEAR FILE AFTER SUCCESS
      // =================================================

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (error) {
      // =================================================
      // ERROR
      // =================================================

      console.error(
        "❌ SEND MESSAGE ERROR:",
        error
      );

      console.error(
        "❌ ERROR MESSAGE:",
        error?.message
      );

      console.error(
        "❌ ERROR RESPONSE:",
        error?.response?.data
      );

      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong. Please try again.";

      dispatch(
        addMessage({
          role: "assistant",

          content: errorMessage,
        })
      );

    } finally {
      // =================================================
      // STOP LOADING
      // =================================================

      dispatch(
        setLoading(false)
      );

      console.log(
        "✅ LOADING STOPPED"
      );

      console.log(
        "================================"
      );
    }
  };

  // =====================================================
  // HANDLE ENTER
  // =====================================================

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();

      handleSendMessage();
    }
  };

  // =====================================================
  // AGENTS
  // =====================================================

  const agents = [
    {
      id: "auto",
      icon: Zap,
      label: "Auto",
    },

    {
      id: "chat",
      icon: MessageSquare,
      label: "Chat",
    },

    {
      id: "coding",
      icon: Code2,
      label: "Coding",
    },

    {
      id: "pdf",
      icon: FileText,
      label: "PDF",
    },

    {
      id: "ppt",
      icon: Presentation,
      label: "PPT",
    },

    {
      id: "image",
      icon: ImageIcon,
      label: "Image",
    },

    {
      id: "search",
      icon: Globe,
      label: "Search",
    },

    {
      id: "vision",
      icon: ImageIcon,
      label: "Vision",
    },
  ];

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="w-full overflow-hidden px-3 md:px-5 py-4 border-t border-white/[0.06] bg-[#0d0f14]">

      <div className="flex flex-col gap-2 bg-white/[0.03] border border-white/[0.07] rounded-2xl px-4 pt-3.5 pb-3">

        {/* ================================================= */}
        {/* SELECTED FILE PREVIEW */}
        {/* ================================================= */}

        {selectedFile && (
          <div className="
            flex
            items-center
            justify-between
            gap-3
            px-3
            py-2
            rounded-xl
            bg-indigo-500/[0.08]
            border
            border-indigo-500/[0.15]
          ">

            <div className="
              flex
              items-center
              gap-2
              min-w-0
            ">

              <ImageIcon
                size={16}
                className="text-indigo-400 shrink-0"
              />

              <div className="min-w-0">

                <p className="
                  text-xs
                  text-slate-200
                  truncate
                ">
                  {selectedFile.name}
                </p>

                <p className="
                  text-[10px]
                  text-slate-500
                ">
                  {(
                    selectedFile.size /
                    (1024 * 1024)
                  ).toFixed(2)}{" "}
                  MB
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={
                handleRemoveFile
              }
              disabled={loading}
              className="
                flex
                items-center
                justify-center
                w-7
                h-7
                rounded-lg
                text-slate-500
                hover:text-white
                hover:bg-white/[0.08]
                transition-all
                shrink-0
                disabled:opacity-40
              "
            >
              <X size={14} />
            </button>

          </div>
        )}

        {/* ================================================= */}
        {/* AGENTS */}
        {/* ================================================= */}

        <div className="flex w-[80%] gap-2 pr-2 flex-wrap">

          {agents.map((agent) => {

            const isActive =
              selectedAgent ===
              agent.label;

            const Icon =
              agent.icon;

            return (
              <div
                key={agent.id}
                onClick={() => {

                  if (loading) {
                    return;
                  }

                  setSelectedAgent(
                    agent.label
                  );

                  // If user manually changes
                  // away from Vision,
                  // keep image but let backend
                  // receive selected agent.
                }}
                className={`
                  flex-shrink-0
                  inline-flex
                  items-center
                  gap-1.5
                  px-3
                  py-2
                  rounded-full
                  text-xs
                  font-medium
                  border
                  transition-all

                  ${
                    loading
                      ? "opacity-50 cursor-not-allowed"
                      : "cursor-pointer"
                  }

                  ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white border-indigo-500/30"
                      : "bg-white/[0.03] text-slate-400 border-white/[0.06] hover:bg-white/[0.05]"
                  }
                `}
              >

                <Icon
                  size={14}
                  className={
                    isActive
                      ? "text-white"
                      : "text-slate-500"
                  }
                />

                <span>
                  {agent.label}
                </span>

              </div>
            );
          })}

        </div>

        {/* ================================================= */}
        {/* TEXTAREA */}
        {/* ================================================= */}

        <textarea
          placeholder={
            loading
              ? "RiyanAI is thinking..."
              : selectedFile
                ? "Ask something about this image..."
                : "Ask Anything..."
          }

          onChange={(e) =>
            setValue(
              e.target.value
            )
          }

          onKeyDown={
            handleKeyDown
          }

          value={value}

          disabled={loading}

          className="
            w-full
            bg-transparent
            outline-none
            resize-none
            text-[14px]
            text-slate-200
            placeholder:text-slate-600
            leading-relaxed
            [scrollbar-width:none]
            [&::-webkit-scrollbar]:hidden
            disabled:opacity-50
          "

          rows={3}
        />

        {/* ================================================= */}
        {/* BOTTOM BUTTONS */}
        {/* ================================================= */}

        <div className="flex items-center justify-between">

          {/* ================================================= */}
          {/* LEFT BUTTONS */}
          {/* ================================================= */}

          <div className="flex items-center gap-1">

            {/* ========================= */}
            {/* FILE UPLOAD */}
            {/* ========================= */}

            <button
              type="button"
              disabled={loading}
              onClick={() => {

                if (
                  fileInputRef.current
                ) {
                  fileInputRef.current.click();
                }

              }}
              className="
                flex
                items-center
                justify-center
                w-8
                h-8
                rounded-lg
                text-slate-600
                hover:text-slate-400
                hover:bg-white/[0.05]
                border
                border-transparent
                hover:border-white/[0.06]
                transition-all
                duration-150
                bg-transparent
                disabled:opacity-40
                disabled:cursor-not-allowed
              "
            >

              <Paperclip size={16} />

            </button>

            {/* Hidden file input */}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={
                handleFileSelect
              }
              className="hidden"
            />

            {/* ========================= */}
            {/* MICROPHONE */}
            {/* ========================= */}

            <button
              type="button"
              disabled={loading}
              className="
                flex
                items-center
                justify-center
                w-8
                h-8
                rounded-lg
                text-slate-600
                hover:text-slate-400
                hover:bg-white/[0.05]
                border
                border-transparent
                hover:border-white/[0.06]
                transition-all
                duration-150
                bg-transparent
                disabled:opacity-40
                disabled:cursor-not-allowed
              "
            >

              <Mic size={16} />

            </button>

          </div>

          {/* ================================================= */}
          {/* SEND BUTTON */}
          {/* ================================================= */}

          <button
            type="button"

            disabled={
              (
                !value.trim() &&
                !selectedFile
              ) ||
              loading
            }

            onClick={
              handleSendMessage
            }

            className={`
              flex
              items-center
              justify-center
              w-8
              h-8
              rounded-lg
              border-none
              transition-all
              duration-150

              ${
                loading
                  ? "bg-gradient-to-br from-indigo-500 to-violet-700 text-white cursor-wait"

                  : (
                    value.trim() ||
                    selectedFile
                  )
                    ? "bg-gradient-to-br from-indigo-500 to-violet-700 hover:opacity-90 text-white cursor-pointer"

                    : "bg-white/[0.05] text-slate-600 cursor-not-allowed"
              }
            `}
          >

            {loading ? (

              <div className="flex items-center gap-[2px]">

                <span
                  className="
                    w-1
                    h-1
                    rounded-full
                    bg-white
                    animate-bounce
                  "
                />

                <span
                  className="
                    w-1
                    h-1
                    rounded-full
                    bg-white
                    animate-bounce
                  "
                  style={{
                    animationDelay:
                      "150ms",
                  }}
                />

                <span
                  className="
                    w-1
                    h-1
                    rounded-full
                    bg-white
                    animate-bounce
                  "
                  style={{
                    animationDelay:
                      "300ms",
                  }}
                />

              </div>

            ) : (

              <Send size={15} />

            )}

          </button>

        </div>

      </div>

    </div>
  );
}

export default ChatInput;