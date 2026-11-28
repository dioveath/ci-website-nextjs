'use client';

/*
 * Sign-in state for the browser.
 *
 * Google is the only sign-in method, and there is no separate sign-up: the
 * first sign-in creates the user's profile document.
 *
 * There are two halves to being signed in, and this keeps them in step:
 *
 *   Firebase Auth (browser)   who the visitor is, and the ID token that every
 *                             server action is handed and verifies.
 *   Session cookie (server)   what lets /dashboard and /admin know who is
 *                             asking before they render (POST /api/session).
 *
 * Whenever Firebase reports a user, the session is opened or confirmed. If
 * the server will not open one (the sign-in is too old to start a session
 * from), the browser is signed out too, so the two never disagree.
 */

import { createContext, useState, useContext, useEffect, useCallback, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { deleteUser, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut, type User } from "firebase/auth";

import { firebaseAuth } from "./firebase";
import { createUser, getUser } from "./users";
import { PROTECTED_PREFIXES, type SessionResponse } from "./session/shared";
import type { UserData } from "../types";

export interface AuthContextValue {
  user: User | null;
  userData: UserData | null;
  /** Signed in, with a profile and a server session: safe to open /dashboard. */
  isLoggedIn: boolean;
  error: string | null;
  fetching: boolean;
  loading: boolean;
  /** True from the moment sign-out is asked for until the page has moved on. */
  signingOut: boolean;
  /** From the `admin` claim, as the server session sees it. UI only: the server re-checks. */
  isAdmin: boolean;
  /** A fresh ID token for server actions, or null when signed out. */
  getIdToken: () => Promise<string | null>;
  loginWithGoogle: () => Promise<void>;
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

// Loads the profile for a signed-in user, creating it on their first sign-in.
async function loadOrCreateProfile(authUser: User): Promise<UserData | null> {
  const existing = await getUser(authUser.uid);
  if (existing) return existing;

  const profile = authUser.providerData[0];
  const names = profile?.displayName ? profile.displayName.split(" ") : null;
  try {
    await createUser({
      id: authUser.uid,
      firstName: names && names[0],
      lastName: names && names.length > 1 ? names[names.length - 1] : "",
      email: authUser.email,
      photoURL: profile?.photoURL,
      phoneNumber: profile?.phoneNumber
    });
  } catch (e) {
    // A sign-in without a profile is unusable, so undo the new account.
    deleteUser(authUser);
    throw e;
  }
  return getUser(authUser.uid);
}

/** Opens or confirms the server session for this ID token. */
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
  // Resolved in the browser only: reading `currentUser` at module scope ran
  // getAuth() during prerender, where there are no credentials.
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [hasSession, setHasSession] = useState(false);
  // Only "loading" if there is actually an auth state to wait for. The
  // NEXT_PUBLIC_ Firebase config is inlined at build time, so this resolves
  // the same on the server and in the browser.
  const [loading, setLoading] = useState(() => firebaseAuth() !== null);
  const [fetching, setFetching] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  // Whether Firebase last reported a user, to tell "signed out just now"
  // (the server session must go too) from "was never signed in".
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
    // On success the listener below takes over: it opens the server session
    // and loads the profile, and only then is `isLoggedIn` true.
    await signInWithPopup(auth, provider).catch((err) => {
      handleError(err);
      setFetching(false);
    });
  };

  const logout = async () => {
    setError(null);
    setFetching(true);
    setSigningOut(true);
    // The cookie goes first, so no page can be rendered for a visitor whose
    // browser has already forgotten them.
    wasSignedIn.current = false;
    await closeServerSession();
    const auth = firebaseAuth();
    if (auth) await signOut(auth).catch(handleError);

    // Someone who signs out of their dashboard is done there: take them to
    // the home page (a full navigation, so nothing signed-in stays on screen)
    // rather than to a sign-in form asking them to come straight back.
    if (PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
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

  // getIdToken() returns the cached token and only refreshes it when it is
  // about to expire, so calling this before every server action is cheap.
  const getIdToken = useCallback(async () => {
    const current = firebaseAuth()?.currentUser;
    return current ? current.getIdToken() : null;
  }, []);

  useEffect(() => {
    const auth = firebaseAuth();

    // No Firebase configuration: the marketing pages still render and the
    // visitor is simply treated as signed out rather than seeing a crash.
    // `loading` already started false in that case, so there is nothing to
    // settle here.
    if (!auth) return undefined;

    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setFetching(true);

      if (authUser) {
        const session = await authUser.getIdToken().then(openServerSession, () => null);

        if (session && !session.ok && (session.error === "stale" || session.error === "invalid")) {
          // Signed in here, but the server will not start a session from a
          // sign-in this old. Sign out, so the visitor is asked to sign in
          // again instead of seeing a dashboard link that bounces them.
          wasSignedIn.current = false;
          await signOut(auth).catch(() => undefined);
          return;
        }

        wasSignedIn.current = true;
        setUser(authUser);
        setHasSession(session?.ok === true);

        // The server session decides which pages open, so its view of the
        // admin claim is the one the UI follows. Without a session (the
        // server is not configured) fall back to the token's own claim.
        if (session?.ok) {
          setIsAdmin(session.isAdmin);
        } else {
          const claims = await authUser.getIdTokenResult().then((result) => result.claims, () => null);
          setIsAdmin(claims?.admin === true);
        }

        try {
          setUserData(await loadOrCreateProfile(authUser));
        } catch (e) {
          handleError(e);
        }
      } else {
        // Signed out from elsewhere (another tab, a revoked session): the
        // server session must not outlive it.
        if (wasSignedIn.current) {
          wasSignedIn.current = false;
          await closeServerSession();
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

    return () => unsubscribe();
  }, [router]);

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
    logout
  };

  return <authContext.Provider value={value} {...props} />;
}
