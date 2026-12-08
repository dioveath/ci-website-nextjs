'use client';

import { createContext, useState, useContext, useEffect, useCallback, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut, type User } from "firebase/auth";

import { firebaseAuth } from "./firebase";
import { PROTECTED_PATHS, type SessionResponse } from "./session/shared";
import type { UserData } from "../types";

export interface AuthContextValue {
  user: User | null;
  userData: UserData | null;
  isLoggedIn: boolean;
  error: string | null;
  fetching: boolean;
  loading: boolean;
  signingOut: boolean;
  isAdmin: boolean;
  getIdToken: () => Promise<string | null>;
  loginWithGoogle: () => Promise<void>;
  retrySignIn: () => void;
  logout: () => Promise<void>;
}

const authContext = createContext<AuthContextValue | null>(null);

export default function useAuth(): AuthContextValue {
  const context = useContext(authContext);
  if (!context) throw new Error("useAuth must be used within an <AuthProvider>");
  return context;
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

async function openServerSession(idToken: string): Promise<SessionResponse> {
  try {
    const response = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken })
    });
    return (await response.json()) as SessionResponse;
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

async function closeServerSession(): Promise<void> {
  await fetch("/api/session", { method: "DELETE" }).catch(() => undefined);
}

export function AuthProvider(props: { children?: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [hasSession, setHasSession] = useState(false);
  const [loading, setLoading] = useState(() => firebaseAuth() !== null);
  const [fetching, setFetching] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signInAttempt, setSignInAttempt] = useState(0);
  const wasSignedIn = useRef(false);

  const handleError = (err: unknown) => {
    setError(messageOf(err));
    setTimeout(() => setError(null), 5000);
  };

  const loginWithGoogle = async () => {
    setError(null);
    const auth = firebaseAuth();
    if (!auth) {
      handleError(new Error("Sign-in is unavailable: Firebase is not configured."));
      return;
    }
    setFetching(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider).catch((err) => {
      handleError(err);
      setFetching(false);
    });
  };

  const retrySignIn = () => {
    setError(null);
    setFetching(true);
    // A new listener replays the current Firebase user, including after a failed profile write.
    setSignInAttempt((attempt) => attempt + 1);
  };

  const logout = async () => {
    setError(null);
    setFetching(true);
    setSigningOut(true);
    wasSignedIn.current = false;
    await closeServerSession();
    const auth = firebaseAuth();
    if (auth) await signOut(auth).catch(handleError);

    if (PROTECTED_PATHS.some((path) => path.test(pathname))) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full page load is the point
      window.location.assign("/");
      return;
    }

    setUser(null);
    setUserData(null);
    setHasSession(false);
    setIsAdmin(false);
    setFetching(false);
    setSigningOut(false);
    router.refresh();
  };

  const getIdToken = useCallback(async () => {
    const current = firebaseAuth()?.currentUser;
    return current ? current.getIdToken() : null;
  }, []);

  useEffect(() => {
    const auth = firebaseAuth();

    if (!auth) return undefined;

    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      const isCurrent = () => active && auth.currentUser?.uid === authUser?.uid;
      if (!isCurrent()) return;
      setFetching(true);

      if (authUser) {
        const session = await authUser.getIdToken().then(openServerSession, () => null);

        if (!isCurrent()) return;

        if (session && !session.ok && (session.error === "stale" || session.error === "invalid")) {
          wasSignedIn.current = false;
          await signOut(auth).catch(() => undefined);
          return;
        }

        wasSignedIn.current = true;
        setUser(authUser);
        setUserData((profile) => profile?.id === authUser.uid ? profile : null);
        setHasSession(session?.ok === true);

        if (session?.ok) {
          setIsAdmin(session.isAdmin);
        } else {
          const claims = await authUser.getIdTokenResult().then((result) => result.claims, () => null);
          if (!isCurrent()) return;
          setIsAdmin(claims?.admin === true);
        }

        try {
          const { loadOrCreateProfile } = await import("./users");
          const profile = await loadOrCreateProfile(authUser);
          if (!isCurrent()) return;
          setUserData(profile);
        } catch (e) {
          if (!isCurrent()) return;
          handleError(e);
        }
      } else {
        if (wasSignedIn.current) {
          wasSignedIn.current = false;
          await closeServerSession();
          if (!isCurrent()) return;
          router.refresh();
        }
        setUser(null);
        setUserData(null);
        setHasSession(false);
        setIsAdmin(false);
      }

      setFetching(false);
      setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router, signInAttempt]);

  const value: AuthContextValue = {
    user,
    userData,
    isLoggedIn: !!userData && hasSession,
    error,
    fetching,
    loading,
    signingOut,
    isAdmin,
    getIdToken,
    loginWithGoogle,
    retrySignIn,
    logout
  };

  return <authContext.Provider value={value} {...props} />;
}
