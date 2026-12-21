import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

export default function useDemoSignIn() {
  const { signInToDemo } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const [isOpeningDemo, setIsOpeningDemo] = useState(false);

  async function openDemo() {
    if (isOpeningDemo) return;
    setIsOpeningDemo(true);
    try {
      await signInToDemo();
      navigate("/", { replace: true });
    } catch (error) {
      setIsOpeningDemo(false);
      showToast({
        message: error?.message ? `Could not open the demo: ${error.message}` : "Could not open the demo. Try again in a moment.",
        tone: "error",
      });
    }
  }

  return { openDemo, isOpeningDemo };
}
