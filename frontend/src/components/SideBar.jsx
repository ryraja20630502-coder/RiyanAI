import React, { useEffect, useState } from "react";

import {
  PanelLeftIcon,
  PanelRight,
  PenBoxIcon,
  Plus,
  MessageSquare,
  User,
  Coins,
  LogOut,
  Menu,
  X,
  Trash2,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";

import {
  addConversation,
  setConversations,
  setSelectedConversation,
  removeConversation,
} from "../redux/conversationSlice";

import { setUserdata } from "../redux/userSlice";

import { createConversation } from "../features/createConversation";
import { getConversations } from "../features/getConversations";
import { deleteConversation } from "../features/deleteConversation";
import logOut from "../features/logOut.js";

function SideBar({ onBillingOpen }) {
  // ==========================================
  // STATE
  // ==========================================

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const dispatch = useDispatch();

  // ==========================================
  // REDUX
  // ==========================================

  const { conversations = [], selectedConversation } = useSelector(
    (state) => state.conversation,
  );

  const { userData } = useSelector((state) => state.user);

  // ==========================================
  // LOAD CONVERSATIONS
  // ==========================================

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const data = await getConversations();

        dispatch(setConversations(data || []));
      } catch (error) {
        console.log("❌ Get Conversations Error:", error);
      }
    };

    if (userData) {
      loadConversations();
    }
  }, [userData, dispatch]);

  // ==========================================
  // MOBILE BODY SCROLL LOCK
  // ==========================================

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // ==========================================
  // ESC KEY
  // ==========================================

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [mobileOpen]);

  // ==========================================
  // SCREEN RESIZE
  // ==========================================

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // ==========================================
  // CREATE CONVERSATION
  // ==========================================

  const handleCreateConversation = async () => {
    try {
      const data = await createConversation();

      if (!data) return;

      dispatch(addConversation(data));
      dispatch(setSelectedConversation(data));

      // Close mobile drawer after creating chat
      setMobileOpen(false);
    } catch (error) {
      console.log("❌ Create Conversation Error:", error);
    }
  };

  // ==========================================
  // SELECT CONVERSATION
  // ==========================================

  const handleSelectConversation = (conversation) => {
    dispatch(setSelectedConversation(conversation));

    // Automatically close mobile drawer
    setMobileOpen(false);
  };

  const handleDeleteConversation = async (event, conversationId) => {
    event.stopPropagation();
    if (!conversationId) return;

    try {
      await deleteConversation(conversationId);
      dispatch(removeConversation(conversationId));
    } catch (error) {
      console.error("❌ Delete Conversation Error:", error);
    }
  };

  // ==========================================
  // BILLING
  // ==========================================

  const handleBillingClick = () => {
    console.log("💰 BILLING BUTTON CLICKED");

    if (onBillingOpen) {
      onBillingOpen();
    } else {
      console.log("❌ onBillingOpen prop missing");
    }

    // Close mobile sidebar
    setMobileOpen(false);
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    try {
      await logOut();

      dispatch(setUserdata(null));

      setMobileOpen(false);

      console.log("✅ Logged out");
    } catch (error) {
      console.log("❌ Logout Error:", error);
    }
  };

  // ==========================================
  // RESET AVATAR ERROR
  // ==========================================

  useEffect(() => {
    setImageError(false);
  }, [userData?.avatar]);

  // ==========================================
  // USER AVATAR
  // ==========================================

  const renderAvatar = (size = "normal") => {
    const imageClass = size === "small" ? "w-9 h-9" : "w-9 h-9";

    if (userData?.avatar && !imageError) {
      return (
        <img
          src={userData.avatar}
          alt="Profile"
          className={`${imageClass} rounded-[10px] object-cover border-2 border-indigo-500/25 shrink-0`}
          onError={() => setImageError(true)}
        />
      );
    }

    return (
      <div
        className={`${imageClass} rounded-[10px] bg-white/[0.06] flex items-center justify-center shrink-0`}
      >
        <User size={15} className="text-slate-400" />
      </div>
    );
  };

  // ==========================================
  // CONVERSATION LIST
  // ==========================================

  const renderConversations = () => {
    if (!conversations.length) {
      return (
        <div className="px-4 py-8 text-center">
          <MessageSquare size={20} className="mx-auto text-slate-700 mb-2" />

          <p className="text-[12px] text-slate-600">No conversations yet</p>
        </div>
      );
    }

    return conversations.map((conversation) => {
      const isActive = selectedConversation?._id === conversation?._id;

      return (
        <div
          key={conversation?._id}
          onClick={() => handleSelectConversation(conversation)}
          title={conversation?.title || "New Chat"}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleSelectConversation(conversation);
            }
          }}
          className={`group w-full flex items-center gap-2.5 mb-0.5 px-3 py-2.5 rounded-[10px] border text-left transition-all duration-150 cursor-pointer ${
            isActive
              ? "bg-indigo-500/10 border-indigo-500/[0.18]"
              : "bg-transparent border-transparent hover:bg-white/[0.04]"
          }`}
        >
          <div
            className={`flex items-center justify-center shrink-0 w-7 h-7 rounded-lg ${
              isActive
                ? "bg-indigo-500/15 text-indigo-400"
                : "bg-white/[0.05] text-slate-500"
            }`}
          >
            <MessageSquare size={13} />
          </div>

          <span
            className={`min-w-0 flex-1 truncate text-[13px] font-medium ${
              isActive ? "text-slate-100" : "text-slate-300"
            }`}
          >
            {conversation?.title || "New Chat"}
          </span>

          <button
            type="button"
            title="Delete chat"
            aria-label="Delete chat"
            onClick={(e) => handleDeleteConversation(e, conversation?._id)}
            className="opacity-0 group-hover:opacity-100 focus:opacity-100 flex items-center justify-center w-6 h-6 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all shrink-0"
          >
            <Trash2 size={13} />
          </button>
        </div>
      );
    });
  };

  // ==========================================
  // MOBILE MENU BUTTON
  // ==========================================

  const MobileMenuButton = () => (
    <button
      type="button"
      aria-label="Open sidebar"
      aria-expanded={mobileOpen}
      onClick={() => setMobileOpen(true)}
      className="lg:hidden fixed left-3 top-3 z-[60] w-10 h-10 rounded-xl flex items-center justify-center bg-[#13151c]/95 backdrop-blur-xl border border-white/[0.08] text-slate-300 shadow-xl hover:bg-white/[0.08] transition-all"
    >
      <Menu size={19} />
    </button>
  );

  // ==========================================
  // MOBILE SIDEBAR
  // ==========================================

  const MobileSidebar = () => (
    <>
      {/* BACKDROP */}

      <div
        onClick={() => setMobileOpen(false)}
        className={`lg:hidden fixed inset-0 z-[70] bg-black/60 backdrop-blur-[2px] transition-opacity duration-200 ${
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
      />

      {/* DRAWER */}

      <aside
        aria-label="Sidebar"
        className={`lg:hidden fixed left-0 top-0 bottom-0 z-[80] w-[min(86vw,320px)] bg-[#0d0f14] border-r border-white/[0.08] shadow-2xl transform transition-transform duration-200 ease-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-[100dvh]">
          {/* MOBILE HEADER */}

          <div className="flex items-center gap-2.5 px-4 py-4 border-b border-white/[0.06]">
            <span className="flex-1 text-[16px] font-semibold text-slate-100">
              RiyanAI
            </span>

            <span className="text-[10px] font-medium text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
              free
            </span>

            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-all"
            >
              <X size={18} />
            </button>
          </div>

          {/* NEW CHAT */}

          <div className="px-4 pt-4 pb-1">
            <button
              type="button"
              onClick={handleCreateConversation}
              className="w-full flex items-center justify-center gap-2 text-sm font-medium text-white bg-linear-to-br from-indigo-500 to-violet-700 rounded-xl py-[11px] border-none cursor-pointer active:scale-[0.98] transition-transform"
            >
              <Plus size={15} />
              New Chat
            </button>
          </div>

          {/* RECENTS */}

          <div className="px-5 pt-5 pb-2 text-[10.5px] font-semibold uppercase tracking-widest text-slate-600">
            Recents
          </div>

          {/* CONVERSATIONS */}

          <div className="flex-1 min-h-0 overflow-y-auto px-2.5 pb-3 overscroll-contain [scrollbar-width:thin]">
            {renderConversations()}
          </div>

          <div className="mx-2.5 h-px bg-white/[0.06] shrink-0" />

          {/* MOBILE USER */}

          <div className="px-3.5 py-3.5 shrink-0">
            {userData ? (
              <div className="flex items-center gap-2.5 rounded-xl px-2.5 py-2.5">
                {renderAvatar("small")}

                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-slate-100 truncate">
                    {userData?.name || "User"}
                  </p>

                  <p className="text-[11px] text-slate-600 mt-px">Free Plan</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    title="Billing"
                    aria-label="Open billing"
                    onClick={handleBillingClick}
                    className="flex items-center justify-center w-9 h-9 rounded-lg text-yellow-500 hover:bg-yellow-500/10 hover:text-yellow-300 transition-all"
                  >
                    <Coins size={18} />
                  </button>

                  <button
                    type="button"
                    title="Logout"
                    aria-label="Logout"
                    onClick={handleLogout}
                    className="flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:bg-white/[0.06] hover:text-slate-300 transition-all"
                  >
                    <LogOut size={17} />
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-center text-sm text-slate-600">Please login</p>
            )}
          </div>
        </div>
      </aside>
    </>
  );

  // ==========================================
  // DESKTOP COLLAPSED SIDEBAR
  // ==========================================

  const DesktopCollapsedSidebar = () => (
    <aside className="hidden lg:flex flex-col items-center w-[56px] h-screen bg-[#0d0f14] border-r border-white/[0.06] py-4 gap-2 shrink-0">
      {/* EXPAND */}

      <button
        type="button"
        title="Expand Sidebar"
        aria-label="Expand sidebar"
        onClick={() => setCollapsed(false)}
        className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-all"
      >
        <PanelRight size={18} />
      </button>

      {/* NEW CHAT */}

      <button
        type="button"
        title="New Chat"
        aria-label="New chat"
        onClick={handleCreateConversation}
        className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-all"
      >
        <Plus size={18} />
      </button>

      {/* CONVERSATIONS */}

      <div className="flex-1 w-full min-h-0 overflow-y-auto px-2 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {conversations.map((conversation) => {
          const isActive = selectedConversation?._id === conversation?._id;

          return (
            <button
              key={conversation?._id}
              type="button"
              title={conversation?.title || "New Chat"}
              onClick={() => handleSelectConversation(conversation)}
              className={`w-full flex items-center justify-center mb-1 p-2.5 rounded-[10px] border transition-all cursor-pointer ${
                isActive
                  ? "bg-indigo-500/10 border-indigo-500/[0.18]"
                  : "bg-transparent border-transparent hover:bg-white/[0.04]"
              }`}
            >
              <MessageSquare
                size={14}
                className={isActive ? "text-indigo-400" : "text-slate-500"}
              />
            </button>
          );
        })}
      </div>

      {/* BILLING */}

      <button
        type="button"
        title="Billing"
        aria-label="Open billing"
        onClick={handleBillingClick}
        className="flex items-center justify-center w-9 h-9 rounded-xl text-yellow-500 hover:text-yellow-300 hover:bg-yellow-500/10 transition-all"
      >
        <Coins size={17} />
      </button>

      {/* LOGOUT */}

      <button
        type="button"
        title="Logout"
        aria-label="Logout"
        onClick={handleLogout}
        className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-300 hover:bg-white/[0.05] transition-all"
      >
        <LogOut size={17} />
      </button>
    </aside>
  );

  // ==========================================
  // DESKTOP NORMAL SIDEBAR
  // ==========================================

  const DesktopSidebar = () => (
    <aside className="hidden lg:flex w-[270px] h-screen shrink-0 bg-[#0d0f14] border-r border-white/[0.06]">
      <div className="flex flex-col w-full h-full">
        {/* HEADER */}

        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-white/[0.06]">
          <button
            type="button"
            title="Collapse Sidebar"
            aria-label="Collapse sidebar"
            onClick={() => setCollapsed(true)}
            className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-all"
          >
            <PanelLeftIcon size={18} />
          </button>

          <span className="text-[16px] font-semibold text-slate-100 tracking-tight flex-1">
            RiyanAI
          </span>

          <span className="text-[10px] font-medium text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full tracking-wide">
            free
          </span>

          <button
            type="button"
            title="New Chat"
            aria-label="New chat"
            onClick={handleCreateConversation}
            className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-all"
          >
            <PenBoxIcon size={14} />
          </button>
        </div>

        {/* NEW CHAT */}

        <div className="px-4 pt-4 pb-1">
          <button
            type="button"
            onClick={handleCreateConversation}
            className="w-full flex items-center justify-center gap-2 text-sm font-medium text-white bg-linear-to-br from-indigo-500 to-violet-700 rounded-xl py-[10px] border-none cursor-pointer hover:opacity-90 active:scale-[0.99] transition-all"
          >
            <Plus size={15} />
            New Chat
          </button>
        </div>

        {/* RECENTS */}

        <div className="px-5 pt-4 pb-1.5 text-[10.5px] font-semibold uppercase tracking-widest text-slate-600 shrink-0">
          Recents
        </div>

        {/* CONVERSATIONS */}

        <div className="flex-1 min-h-0 overflow-y-auto px-2.5 pb-2 overscroll-contain [scrollbar-width:thin]">
          {renderConversations()}
        </div>

        {/* DIVIDER */}

        <div className="mx-2.5 h-px bg-white/[0.06] shrink-0" />

        {/* USER */}

        <div className="px-3.5 py-3.5 shrink-0">
          {userData ? (
            <div className="flex items-center gap-2.5 rounded-xl px-2.5 py-2.5">
              {/* AVATAR */}

              {renderAvatar()}

              {/* USER INFO */}

              <div className="flex-1 min-w-0">
                <p className="text-[13.5px] font-semibold text-slate-100 truncate">
                  {userData?.name || "User"}
                </p>

                <p className="text-[11px] text-slate-600 mt-px">Free Plan</p>
              </div>

              {/* BILLING */}

              <button
                type="button"
                title="Billing"
                aria-label="Open billing"
                onClick={handleBillingClick}
                className="flex items-center justify-center w-8 h-8 rounded-lg text-yellow-500 hover:bg-yellow-500/10 hover:text-yellow-300 transition-all shrink-0"
              >
                <Coins size={18} />
              </button>

              {/* LOGOUT */}

              <button
                type="button"
                title="Logout"
                aria-label="Logout"
                onClick={handleLogout}
                className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:bg-white/[0.06] hover:text-slate-300 transition-all shrink-0"
              >
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <div className="text-center text-slate-600 text-sm">
              Please login
            </div>
          )}
        </div>
      </div>
    </aside>
  );

  // ==========================================
  // FINAL RENDER
  // ==========================================

  return (
    <>
      {/* MOBILE */}

      <MobileMenuButton />

      <MobileSidebar />

      {/* DESKTOP */}

      {collapsed ? <DesktopCollapsedSidebar /> : <DesktopSidebar />}
    </>
  );
}

export default SideBar;
