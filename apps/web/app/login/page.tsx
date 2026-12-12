import type { Metadata } from "next";
import { supabaseServer } from "@/lib/supabase-server";
import { sendMagicLink, signOut } from "./actions";

export const metadata: Metadata = { title: "Sign in · Imperium" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const params = await searchParams;
  const supabase = await supabaseServer();

  if (!supabase) {
    return (
      <section className="max-w-lg space-y-3">
        <h1 className="font-display text-3xl tracking-wider">Sign in</h1>
        <p>Sign-in isn&apos;t connected on this deployment yet: the Supabase settings are missing here.</p>
      </section>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return (
      <section className="max-w-lg space-y-4">
        <h1 className="font-display text-3xl tracking-wider">Welcome</h1>
        <p>You are signed in as {user.email}.</p>
        <form action={signOut}>
          <button className="rounded border border-imperial px-4 py-2 text-imperial hover:bg-parchment-dark">Sign out</button>
        </form>
      </section>
    );
  }

  return (
    <section className="max-w-lg space-y-4">
      <h1 className="font-display text-3xl tracking-wider">Sign in</h1>
      <p>Enter your email and we&apos;ll send you a sign-in link. No password needed.</p>
      {params.sent && <p className="rounded bg-green-100 p-3">Check your inbox for the sign-in link.</p>}
      {params.error && <p className="rounded bg-red-100 p-3">{params.error}</p>}
      <form action={sendMagicLink} className="flex gap-2">
        <input
          type="email"
          name="email"
          required
          placeholder="you@example.com"
          className="flex-1 rounded border border-parchment-dark bg-white px-3 py-2"
        />
        <button className="rounded bg-imperial px-4 py-2 text-parchment hover:bg-imperial/90">Send link</button>
      </form>
    </section>
  );
}
