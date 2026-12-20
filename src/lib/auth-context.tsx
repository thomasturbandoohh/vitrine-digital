import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { demoAuth } from "@/lib/demo-auth";
import type { AccountType, DemoUser } from "@/lib/demo-auth";

type AuthStatus = "loading" | "guest" | "authenticated";
type AuthContextValue = {
  user: DemoUser | null;
  status: AuthStatus;
  signUp: (input: {
    tipo: AccountType;
    nome: string;
    email: string;
    password: string;
  }) => Promise<DemoUser>;
  signIn: (email: string, password: string) => Promise<DemoUser>;
  signInWithGoogleDemo: (email: string) => Promise<DemoUser>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<DemoUser | null>;
  updateProfile: (patch: Parameters<typeof demoAuth.updateProfile>[0]) => Promise<DemoUser>;
  completeOnboarding: (
    patch: Parameters<typeof demoAuth.completeOnboarding>[0],
  ) => Promise<DemoUser>;
  changePassword: (current: string, next: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const refreshSession = useCallback(async () => {
    setStatus("loading");
    try {
      const current = await demoAuth.getSession();
      setUser(current);
      setStatus(current ? "authenticated" : "guest");
      return current;
    } catch {
      setUser(null);
      setStatus("guest");
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    demoAuth
      .getSession()
      .then((current) => {
        if (!active) return;
        setUser(current);
        setStatus(current ? "authenticated" : "guest");
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setStatus("guest");
      });
    return () => {
      active = false;
    };
  }, []);

  const signUp = useCallback(
    async (input: { tipo: AccountType; nome: string; email: string; password: string }) => {
      return demoAuth.signUp(input);
    },
    [],
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const next = await demoAuth.signIn(email, password);
    setUser(next);
    setStatus("authenticated");
    return next;
  }, []);

  const signInWithGoogleDemo = useCallback(async (email: string) => {
    const next = await demoAuth.signInWithGoogleDemo(email);
    setUser(next);
    setStatus("authenticated");
    return next;
  }, []);

  const signOut = useCallback(async () => {
    await demoAuth.signOut();
    setUser(null);
    setStatus("guest");
  }, []);

  const updateProfile = useCallback(async (patch: Parameters<typeof demoAuth.updateProfile>[0]) => {
    const next = await demoAuth.updateProfile(patch);
    setUser(next);
    return next;
  }, []);

  const completeOnboarding = useCallback(
    async (patch: Parameters<typeof demoAuth.completeOnboarding>[0]) => {
      const next = await demoAuth.completeOnboarding(patch);
      setUser(next);
      return next;
    },
    [],
  );

  const changePassword = useCallback(
    (current: string, next: string) => demoAuth.changePassword(current, next),
    [],
  );
  const deleteAccount = useCallback(async () => {
    await demoAuth.deleteAccount();
    setUser(null);
    setStatus("guest");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      signUp,
      signIn,
      signInWithGoogleDemo,
      signOut,
      refreshSession,
      updateProfile,
      completeOnboarding,
      changePassword,
      deleteAccount,
    }),
    [
      user,
      status,
      signUp,
      signIn,
      signInWithGoogleDemo,
      signOut,
      refreshSession,
      updateProfile,
      completeOnboarding,
      changePassword,
      deleteAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return context;
}
