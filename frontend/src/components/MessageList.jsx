import React from "react";
import MessageBubble from "./MessageBubble";
import { useSelector } from "react-redux";

function MessageList({ onSuggestion }) {
  const { selectedConversation } = useSelector((state) => state.conversation);

  const { messages, loading } = useSelector((state) => state.message);

  console.log("🔥 REDUX MESSAGES:", messages);
  console.log("🔥 SELECTED CONVERSATION:", selectedConversation);
  console.log("⏳ LOADING:", loading);

  // ==========================================
  // QUICK ACTIONS
  // ==========================================

  const suggestions = [
    {
      label: "Build a Netflix clone",
      prompt:
        "Help me build a Netflix clone. Start by defining the requirements, core features, tech stack, system architecture, database schema, APIs, and implementation roadmap.",
    },
    {
      label: "Analyze my data",
      prompt:
        "I want to analyze some data. Explain what insights, patterns, trends, anomalies, and visualizations I should look for. I will provide the data next.",
    },
    {
      label: "Build & Ship an Idea",
      prompt:
        "I have a product idea. Help me turn it into a production-ready application by defining requirements, architecture, database design, APIs, frontend, backend, testing, CI/CD, and deployment steps.",
    },
  ];

  return (
    <div
      className="
        flex-1
        min-h-0
        h-0
        overflow-y-auto
        overflow-x-hidden
        overscroll-contain
        px-4
        sm:px-6
        py-6
        [scrollbar-width:none]
        [&::-webkit-scrollbar]:hidden
      "
    >
      {messages.length === 0 ? (
        // ==========================================
        // EMPTY CHAT
        // ==========================================

        <div className="h-full flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[20px] font-semibold text-slate-200 tracking-tight">
              RiyanAI
            </h1>

            <p className="text-[15px] font-semibold text-slate-400 tracking-tight">
              Think it. Ask it. Build it.
            </p>

            <p className="text-[13px] text-slate-600 max-w-[280px] leading-relaxed">
              Your ideas, one conversation away.
            </p>
          </div>

          {/* ==========================================
              QUICK ACTION BUTTONS
          ========================================== */}

          <div className="flex flex-wrap justify-center gap-2 mt-1 max-w-[700px] px-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion.label}
                type="button"
                disabled={loading}
                onClick={() => {
                  console.log("⚡ QUICK ACTION:", suggestion.label);

                  onSuggestion?.(suggestion.prompt);
                }}
                className="
                  text-[12px]
                  text-slate-400
                  bg-white/[0.04]
                  border
                  border-white/[0.07]
                  px-3
                  py-2
                  rounded-lg
                  hover:bg-indigo-500/[0.10]
                  hover:border-indigo-500/[0.20]
                  hover:text-indigo-300
                  active:scale-[0.98]
                  transition-all
                  duration-150
                  cursor-pointer
                  disabled:opacity-50
                  disabled:cursor-not-allowed
                "
              >
                {suggestion.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        // ==========================================
        // MESSAGES
        // ==========================================

        <div className="flex flex-col gap-5 min-w-0 pb-4">
          {messages.map((msg, index) => (
            <div
              key={msg._id || `${msg.role}-${msg.content}-${index}`}
              className="min-w-0"
            >
              <MessageBubble
                role={msg.role}
                content={msg.content}
                images={msg.images || []}
                artifacts={msg.artifacts || []}
              />
            </div>
          ))}

          {/* ==========================================
              THINKING
          ========================================== */}

          {loading && (
            <div className="flex justify-start">
              <div
                className="
                  bg-white/[0.04]
                  border
                  border-white/[0.07]
                  text-slate-200
                  rounded-2xl
                  rounded-tl-sm
                  px-4
                  py-3
                "
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="
                      w-2
                      h-2
                      rounded-full
                      bg-slate-400
                      animate-bounce
                    "
                  />

                  <span
                    className="
                      w-2
                      h-2
                      rounded-full
                      bg-slate-400
                      animate-bounce
                    "
                    style={{
                      animationDelay: "150ms",
                    }}
                  />

                  <span
                    className="
                      w-2
                      h-2
                      rounded-full
                      bg-slate-400
                      animate-bounce
                    "
                    style={{
                      animationDelay: "300ms",
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default MessageList;
