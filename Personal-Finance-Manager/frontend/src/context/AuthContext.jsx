import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { fetchCurrentUser, loginUser, registerUser } from "../api/auth.js";
import { clearStoredToken, readStoredToken, setUnauthorizedHandler, storeToken } from "../api/client.js";

const DEMO_USERNAME = "demo";
const DEMO_PASSWORD = "Demo2026";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  const signOut = useCallback(() => {
    clearStoredToken();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(signOut);
  }, [signOut]);

  useEffect(() => {
    if (!readStoredToken()) {
      setIsRestoringSession(false);
      return;
    }

    let isCancelled = false;
    fetchCurrentUser()
      .then((currentUser) => {
        if (!isCancelled) setUser(currentUser);
      })
      .catch(() => {})
      .finally(() => {
        if (!isCancelled) setIsRestoringSession(false);
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  async function signIn(username, password) {
    const session = await loginUser(username, password);
    storeToken(session.access_token);
    setUser(session.user);
  }

  function signInToDemo() {
    return signIn(DEMO_USERNAME, DEMO_PASSWORD);
  }

  async function signUp(username, password) {
    await registerUser(username, password);
    await signIn(username, password);
  }

  const value = { user, isRestoringSession, signIn, signInToDemo, signUp, signOut };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
