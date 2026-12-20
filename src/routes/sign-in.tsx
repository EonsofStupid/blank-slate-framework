import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";

import { admin, content } from "@/domain/cms";

const title = "Sign in";

// Where editors sign in. On a site nobody owns yet, the first account made here becomes its admin.
export const Route = createFileRoute("/sign-in")({
  loader: async () => {
    const [account, hasOwner] = await Promise.all([content.getAccount(), content.getHasOwner()]);
    if (account?.canEdit) throw redirect({ to: "/admin" });
    return { email: account?.email ?? "", hasOwner };
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: "Sign in to write and manage this site." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: "Sign in to write and manage this site." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SignIn,
});

function SignIn() {
  const { email, hasOwner } = Route.useLoaderData();
  const router = useRouter();
  const signIn = useServerFn(content.signIn);
  const signUp = useServerFn(content.signUp);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(
    email ? `You are signed in as ${email}, but this account may not change the site.` : "",
  );
  const submit = async (entry: { email: string; password: string; create: boolean }) => {
    setBusy(true);
    try {
      const data = { email: entry.email, password: entry.password };
      const result = await (entry.create ? signUp({ data }) : signIn({ data }));
      setMessage(result.message);
      if (result.ok && result.id) {
        await router.invalidate();
        await router.navigate({ to: "/admin" });
      }
    } catch {
      setMessage("Enter your email and a password, then try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <admin.SignInForm.Component
      hasOwner={hasOwner}
      message={message}
      busy={busy}
      onSubmit={(entry) => void submit(entry)}
    />
  );
}
