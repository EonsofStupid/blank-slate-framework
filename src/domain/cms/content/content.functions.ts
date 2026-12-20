// What the browser may call. A page is public; everything else asks who is signed in first
// and hands that account to the service, which refuses anyone without an editing role.
import { type QueryClient, queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { type } from "arktype";
import { AuthRefusedError } from "@/adapters/auth";
import { getAuth } from "@/lib/auth.server";
import { assertInput } from "@/lib/schemas/shared";
import {
  canEdit,
  claimFirstAdmin,
  closeSession,
  currentAccount,
  openSession,
  requireEditor,
  rolesOf,
  siteHasOwner,
} from "@/lib/session.server";
import { content } from "./content.server";
import {
  type AccountView,
  Credentials,
  EntryDraft,
  EntryKind,
  LayoutSections,
  MenuView,
  PageRequest,
  type Saved,
  SiteSettings,
  TopicDraft,
  TopicKind,
} from "./schema";

const { operations } = content;
const Nothing = type("undefined | null | object");
const Id = type({ id: "string > 0" });
const Kind = type({ kind: EntryKind });
const EditorRequest = type({ kind: EntryKind, "id?": "string" });
const Topics = type({ kind: TopicKind });
const Draft = type({ draft: EntryDraft });
const TopicInput = type({ draft: TopicDraft });
const MenuInput = type({ menu: MenuView });
const SettingsInput = type({ settings: SiteSettings });
const LayoutInput = type({ pageType: "string", sections: LayoutSections });

/** A whole public page. One that is not there comes back as the not-found layout, marked not found. */
export const getPage = createServerFn({ method: "GET" })
  .inputValidator(assertInput(PageRequest))
  .handler(({ data }) => operations.page(data));

/** How a route reads a page: the same key and call in its loader and in its component. */
export const pageQuery = (request: PageRequest) =>
  queryOptions({ queryKey: ["page", request], queryFn: () => getPage({ data: request }) });

/** What a not-found page is read as, whatever address was asked for. */
export const missingPage = pageQuery({ type: "not-found" });

/**
 * What a public route's loader does: read the page. When it is the not-found layout, keep it
 * for the not-found screen and answer not-found, which makes the server's answer a 404.
 */
export async function loadPage(queryClient: QueryClient, request: PageRequest) {
  const page = await queryClient.ensureQueryData(pageQuery(request));
  if (page.found) return page;
  queryClient.setQueryData(missingPage.queryKey, page);
  throw notFound();
}

/** Who is signed in, or null. */
export const getAccount = createServerFn({ method: "GET" })
  .inputValidator(assertInput(Nothing))
  .handler(async (): Promise<AccountView | null> => {
    const account = await currentAccount();
    return account
      ? { email: account.email, canEdit: canEdit(account), hasOwner: await siteHasOwner() }
      : null;
  });

/** True once the site has an owner. Until then the sign-in screen offers to create the first account. */
export const getHasOwner = createServerFn({ method: "GET" })
  .inputValidator(assertInput(Nothing))
  .handler(() => siteHasOwner());

const refused = (message: string): Saved => ({ ok: false, message, id: "" });

export const signIn = createServerFn({ method: "POST" })
  .inputValidator(assertInput(Credentials))
  .handler(async ({ data }): Promise<Saved> => {
    const session = await getAuth().signIn(data.email, data.password);
    if (!session) return refused("That email and password do not match an account.");
    openSession(session);
    // The first person to sign in to a site nobody owns becomes its admin.
    await claimFirstAdmin(session.user.id);
    const roles = await rolesOf(session.user.id, session.accessToken);
    return canEdit({ roles })
      ? { ok: true, message: "", id: session.user.id }
      : {
          ok: true,
          message: "You are signed in, but this account may not change the site.",
          id: "",
        };
  });

/** Makes the site's first account. Once the site has an owner, new accounts are not made here. */
export const signUp = createServerFn({ method: "POST" })
  .inputValidator(assertInput(Credentials))
  .handler(async ({ data }): Promise<Saved> => {
    if (await siteHasOwner()) return refused("This site already has an owner. Sign in instead.");
    try {
      const result = await getAuth().signUp(data.email, data.password);
      if (result.status === "confirm-email")
        return refused("Check your email and follow the link, then sign in here.");
      openSession(result.session);
      await claimFirstAdmin(result.session.user.id);
      return { ok: true, message: "", id: result.session.user.id };
    } catch (error) {
      if (error instanceof AuthRefusedError) return refused(error.message);
      throw error;
    }
  });

export const signOut = createServerFn({ method: "POST" })
  .inputValidator(assertInput(Nothing))
  .handler(async () => {
    await closeSession();
    return { ok: true };
  });

export const getOverview = createServerFn({ method: "GET" })
  .inputValidator(assertInput(Nothing))
  .handler(async () => operations.overview({ account: await requireEditor() }));

export const getEntries = createServerFn({ method: "GET" })
  .inputValidator(assertInput(Kind))
  .handler(async ({ data }) => operations.entries({ account: await requireEditor(), ...data }));

export const getEditor = createServerFn({ method: "GET" })
  .inputValidator(assertInput(EditorRequest))
  .handler(async ({ data }) => operations.editor({ account: await requireEditor(), ...data }));

export const saveEntry = createServerFn({ method: "POST" })
  .inputValidator(assertInput(Draft))
  .handler(async ({ data }) => operations.saveEntry({ account: await requireEditor(), ...data }));

export const removeEntry = createServerFn({ method: "POST" })
  .inputValidator(assertInput(Id))
  .handler(async ({ data }) => operations.removeEntry({ account: await requireEditor(), ...data }));

export const getTopics = createServerFn({ method: "GET" })
  .inputValidator(assertInput(Topics))
  .handler(async ({ data }) => operations.topics({ account: await requireEditor(), ...data }));

export const saveTopic = createServerFn({ method: "POST" })
  .inputValidator(assertInput(TopicInput))
  .handler(async ({ data }) => operations.saveTopic({ account: await requireEditor(), ...data }));

export const removeTopic = createServerFn({ method: "POST" })
  .inputValidator(assertInput(Id))
  .handler(async ({ data }) => operations.removeTopic({ account: await requireEditor(), ...data }));

export const getMenus = createServerFn({ method: "GET" })
  .inputValidator(assertInput(Nothing))
  .handler(async () => operations.menus({ account: await requireEditor() }));

export const saveMenu = createServerFn({ method: "POST" })
  .inputValidator(assertInput(MenuInput))
  .handler(async ({ data }) => operations.saveMenu({ account: await requireEditor(), ...data }));

export const getSettings = createServerFn({ method: "GET" })
  .inputValidator(assertInput(Nothing))
  .handler(async () => operations.settings({ account: await requireEditor() }));

export const saveSettings = createServerFn({ method: "POST" })
  .inputValidator(assertInput(SettingsInput))
  .handler(async ({ data }) =>
    operations.saveSettings({ account: await requireEditor(), ...data }),
  );

export const getLayouts = createServerFn({ method: "GET" })
  .inputValidator(assertInput(Nothing))
  .handler(async () => operations.layouts({ account: await requireEditor() }));

export const saveLayout = createServerFn({ method: "POST" })
  .inputValidator(assertInput(LayoutInput))
  .handler(async ({ data }) => operations.saveLayout({ account: await requireEditor(), ...data }));
