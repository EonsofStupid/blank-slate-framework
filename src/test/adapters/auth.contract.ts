import { describe, expect, it } from "vitest";

import { type AuthAdapter, AuthRefusedError } from "@/adapters/auth";

/** Every authAdapter provider must pass this suite. */
export function describeAuthContract(provider: string, create: () => AuthAdapter) {
  describe(`authAdapter contract: ${provider}`, () => {
    const join = async (
      auth: AuthAdapter,
      email = "ada@example.com",
      password = "correct horse",
    ) => {
      const result = await auth.signUp(email, password);
      if (result.status !== "signed-in")
        throw new Error("the suite needs a provider that signs in at once");
      return result.session;
    };

    it("reports its provider id", () => {
      expect(create().provider).toBe(provider);
    });

    it("makes an account, and knows whose session it handed out", async () => {
      const auth = create();
      const session = await join(auth);
      expect(session.user.email).toBe("ada@example.com");
      expect(session.user.id).toMatch(/^[0-9a-f-]{36}$/);
      expect(await auth.verify(session.accessToken)).toEqual(session.user);
    });

    it("signs in with the right password only, as the same person", async () => {
      const auth = create();
      const first = await join(auth);
      expect(await auth.signIn("ada@example.com", "wrong horse")).toBeNull();
      expect(await auth.signIn("nobody@example.com", "correct horse")).toBeNull();
      const again = await auth.signIn("ada@example.com", "correct horse");
      expect(again?.user).toEqual(first.user);
      expect(again?.accessToken).not.toBe(first.accessToken);
    });

    it("refuses a second account for an email and a password that is too short", async () => {
      const auth = create();
      await join(auth);
      await expect(auth.signUp("ada@example.com", "another horse")).rejects.toBeInstanceOf(
        AuthRefusedError,
      );
      await expect(auth.signUp("bo@example.com", "short")).rejects.toBeInstanceOf(AuthRefusedError);
    });

    it("knows nobody for a token it did not hand out, or one whose session ended", async () => {
      const auth = create();
      const session = await join(auth);
      expect(await auth.verify("made-up-token")).toBeNull();
      await auth.signOut(session.accessToken);
      expect(await auth.verify(session.accessToken)).toBeNull();
      await expect(auth.signOut("made-up-token")).resolves.toBeUndefined();
    });

    it("trades a refresh token for a new session, once", async () => {
      const auth = create();
      const session = await join(auth);
      const renewed = await auth.refresh(session.refreshToken);
      expect(renewed?.user).toEqual(session.user);
      expect(await auth.verify(renewed?.accessToken ?? "")).toEqual(session.user);
      expect(await auth.refresh(session.refreshToken)).toBeNull();
      expect(await auth.refresh("made-up-token")).toBeNull();
    });

    it("gives each instance its own accounts", async () => {
      await join(create());
      expect(await create().signIn("ada@example.com", "correct horse")).toBeNull();
    });
  });
}
