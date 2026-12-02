import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { auth, googleProvider } from "../utils/firebase";
import api from "../utils/axios";
import { signInWithPopup } from "firebase/auth";
import { useSelector, useDispatch } from "react-redux";
import { setUserdata } from "../redux/userSlice";

import SideBar from "../components/SideBar";
import ChatArea from "../components/ChatArea";
import Artifact from "../components/Artifact";
import BillingDrawer from "../components/BillingDrawer";

function Home() {
  const { userData } = useSelector((state) => state.user);
  const { messages } = useSelector((state) => state.message);

  const dispatch = useDispatch();

  // ===============================
  // BILLING DRAWER STATE
  // ===============================

  const [billingOpen, setBillingOpen] = useState(false);

  // ===============================
  // ARTIFACTS
  // ===============================

  const artifacts =
    messages?.flatMap((message) => message.artifacts || []) || [];

  console.log("🔥 HOME MESSAGES:", messages);
  console.log("🔥 HOME ARTIFACTS:", artifacts);

  // ===============================
  // LOGIN
  // ===============================

  const handleLogin = async (token) => {
    try {
      const { data } = await api.post(`/api/auth/login`, { token });

      dispatch(setUserdata(data));

      console.log(data);
    } catch (error) {
      console.log(error);
    }
  };

  const [loginError, setLoginError] = useState("");

  const googleLogin = async () => {
    setLoginError("");
    if (!auth || !googleProvider) {
      setLoginError("Firebase is not configured. Use Guest login or add VITE_FIREBASE_API_KEY.");
      return;
    }

    try {
      const data = await signInWithPopup(auth, googleProvider);
      const token = await data.user.getIdToken();
      await handleLogin(token);
    } catch (error) {
      console.error("Google Login Error:", error);
      setLoginError(
        error?.code === "auth/configuration-not-found"
          ? "Firebase project config mismatch or Google Sign-In not enabled in Firebase Console. You can use Guest login below."
          : error?.message || "Google sign-in failed."
      );
    }
  };

  const guestLogin = async () => {
    setLoginError("");
    try {
      const { data } = await api.post(`/api/auth/guest`);
      dispatch(setUserdata(data));
    } catch (error) {
      console.error("Guest Login Error:", error);
      setLoginError(error?.response?.data?.message || "Guest login failed.");
    }
  };

  return (
    <div className="w-full h-screen flex bg-[#0d0f14] text-white overflow-hidden">

      {/* SIDEBAR */}

      <div className="shrink-0 h-full">
        <SideBar
          onBillingOpen={() => setBillingOpen(true)}
        />
      </div>

      {/* CHAT AREA */}

      <div className="flex-1 min-w-0 min-h-0 h-full overflow-hidden">
        <ChatArea />
      </div>

      {/* ARTIFACT PANEL */}

      <Artifact artifacts={artifacts} />

      {/* BILLING DRAWER */}

      <BillingDrawer
        open={billingOpen}
        onClose={() => setBillingOpen(false)}
      />

      {/* LOGIN MODAL */}

      {!userData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur">

          <div className="w-[340px] bg-[#13151c] border border-white/[0.08] rounded-2xl p-7 flex flex-col gap-5">

            <div className="flex flex-col gap-1">

              <h2 className="text-[17px] font-semibold text-slate-100 tracking-tight">
                Welcome to RiyanAI
              </h2>

              <p className="text-[13px] text-slate-500">
                Please login to continue using the app
              </p>

            </div>

            {loginError && (
              <p className="text-[12px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              className="w-full flex items-center justify-center gap-3 py-[11px] rounded-xl text-sm font-medium text-black/90 bg-white hover:bg-gray-200 transition-all duration-150 cursor-pointer"
              onClick={googleLogin}
            >
              <FcGoogle size={20} />
              Continue with Google
            </button>

            <button
              className="w-full flex items-center justify-center gap-2 py-[10px] rounded-xl text-sm font-medium text-slate-200 bg-white/[0.06] hover:bg-white/[0.10] border border-white/[0.08] transition-all duration-150 cursor-pointer"
              onClick={guestLogin}
            >
              Continue as Guest
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default Home;