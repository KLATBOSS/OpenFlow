"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createClient, type User } from "@supabase/supabase-js";
import Link from "next/link";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const auth = url && key ? createClient(url, key, { auth: { flowType: "pkce" } }) : null;

const Account = createContext<{ user: User | null; loading: boolean }>({ user: null, loading: true });
export const useAccount = () => useContext(Account);

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(auth));
  useEffect(() => {
    if (!auth) return;
    const { data } = auth.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return <Account.Provider value={{ user, loading }}><IdentityBoundary key={user?.id ?? "guest"}>{children}</IdentityBoundary></Account.Provider>;
}

function IdentityBoundary({ children }: { children: React.ReactNode }) { return <>{children}</>; }

export function AccountLink() {
  const { user } = useAccount();
  return auth ? <Link href="/account">{user ? "My account" : "Sign in"}</Link> : null;
}
