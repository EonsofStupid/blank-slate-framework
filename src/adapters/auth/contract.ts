/**
 * authAdapter contract: who a person is. It checks an email and password, hands out a
 * session, and says who a session belongs to. What a person may do is not decided here: roles
 * live in the site's own table. Only app-owned types appear in this file.
 */
export interface AuthUser {
  readonly id: string;
  readonly email: string;
}

export interface AuthSession {
  /** Proves who the person is, for a short time. */
  readonly accessToken: string;
  /** Trades for a new session when the access token runs out. */
  readonly refreshToken: string;
  readonly user: AuthUser;
}

export type SignUpResult =
  | { readonly status: "signed-in"; readonly session: AuthSession }
  /** The account exists but its owner must follow the link in an email before signing in. */
  | { readonly status: "confirm-email" };

/** Thrown when an account cannot be made. The message is safe to show the person. */
export class AuthRefusedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthRefusedError";
  }
}

export interface AuthAdapter {
  /** Id of the provider behind this instance. */
  readonly provider: string;
  /** Makes an account. Rejects with AuthRefusedError when the email is taken or the password too weak. */
  signUp(email: string, password: string): Promise<SignUpResult>;
  /** Resolves a session, or null when the email and password do not match an account. */
  signIn(email: string, password: string): Promise<AuthSession | null>;
  /** Resolves who an access token belongs to, or null when it is unknown, ended or run out. */
  verify(accessToken: string): Promise<AuthUser | null>;
  /** Resolves a new session for a refresh token, or null when it is unknown or already used. */
  refresh(refreshToken: string): Promise<AuthSession | null>;
  /** Ends the session an access token belongs to. Never rejects. */
  signOut(accessToken: string): Promise<void>;
}
