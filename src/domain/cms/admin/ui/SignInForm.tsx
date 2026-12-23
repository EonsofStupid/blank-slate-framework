import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import {
  Button,
  Heading,
  Link,
  Notice,
  Page,
  Region,
  SecretField,
  Text,
  TextField,
} from "@/lib/coldlight/components";
import { Callback } from "../schema";

const Props = type({
  /** False while nobody owns the site: the form then makes the first account. */
  hasOwner: "boolean",
  /** What went wrong, or what to do next. */
  message: "string",
  busy: "boolean",
  onSubmit: Callback.as<(entry: { email: string; password: string; create: boolean }) => void>(),
  /** Drawn inside another screen: no page landmark. */
  "embedded?": "boolean",
});

function SignInView({ hasOwner, message, busy, onSubmit, embedded }: typeof Props.infer) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [create, setCreate] = useState(!hasOwner);
  return (
    <Page {...(embedded ? { embedded } : {})}>
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <Region label="Sign in" sectionStyle="flat">
          <Heading level="display">{create ? "Set up this site" : "Sign in"}</Heading>
          <Text>
            {create
              ? "Nobody owns this site yet. The first account made here becomes its admin."
              : "Sign in to write and manage this site."}
          </Text>
          <TextField label="Email" value={email} onChange={setEmail} />
          <SecretField label="Password" value={password} onChange={setPassword} />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              tone="accent"
              isDisabled={busy}
              onPress={() => onSubmit({ email: email.trim(), password, create })}
            >
              {create ? "Create the first account" : "Sign in"}
            </Button>
            {hasOwner ? null : (
              <Button onPress={() => setCreate(!create)}>
                {create ? "I already have an account" : "Create the first account instead"}
              </Button>
            )}
          </div>
          {message ? (
            <Notice title="Update" tone="info">
              {message}
            </Notice>
          ) : null}
        </Region>
        <Link href="/">Back to the site</Link>
      </div>
    </Page>
  );
}

/** The sign-in form. On a site nobody owns yet it offers to make the first account. */
export const SignInForm = defineUi({
  name: "SignInForm",
  props: Props,
  render: SignInView,
  examples: [
    { hasOwner: true, message: "", busy: false, onSubmit: () => {}, embedded: true },
    {
      hasOwner: false,
      message: "Check your email.",
      busy: true,
      onSubmit: () => {},
      embedded: true,
    },
  ],
});
