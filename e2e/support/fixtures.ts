import { test as base, expect, type APIRequestContext, type Page } from "@playwright/test";
import { E2E_ADMIN, MOCK_URL } from "./constants";

export type CapturedMail = { from: string; to: string[]; raw: string; subject: string };

let ipCounter = 0;
/** A fresh fake client IP per test (the app trusts X-Forwarded-For behind nginx). */
const nextIp = () => {
  ipCounter += 1;
  return `10.${(process.pid % 200) + 1}.${Math.floor(ipCounter / 250)}.${(ipCounter % 250) + 1}`;
};

export const uid = () => Math.random().toString(36).slice(2, 8);

export const isoDay = (offset: number) => {
  const d = new Date(Date.now() + offset * 86_400_000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

type Fixtures = {
  clientIp: string;
  mailbox: {
    all: () => Promise<CapturedMail[]>;
    waitFor: (predicate: (m: CapturedMail) => boolean, label?: string) => Promise<CapturedMail>;
  };
  admin: { login: (page?: Page) => Promise<void>; api: APIRequestContext };
};

/** In-flight /api/admin/* requests per page (lets tests wait for auto-saves). */
export const pendingAdminRequests = new WeakMap<Page, { count: number }>();

function trackAdminRequests(page: Page) {
  if (pendingAdminRequests.has(page)) return;
  const state = { count: 0 };
  pendingAdminRequests.set(page, state);
  const isAdminApi = (url: string) => url.includes("/api/admin/");
  page.on("request", (r) => {
    if (isAdminApi(r.url())) state.count += 1;
  });
  const done = (r: { url: () => string }) => {
    if (isAdminApi(r.url())) state.count = Math.max(0, state.count - 1);
  };
  page.on("requestfinished", done);
  page.on("requestfailed", done);
}

export const test = base.extend<Fixtures>({
  page: async ({ page }, provide) => {
    trackAdminRequests(page);
    page.context().on("page", trackAdminRequests);
    await provide(page);
  },
  clientIp: async ({}, provide) => provide(nextIp()),
  extraHTTPHeaders: async ({ clientIp }, provide) => provide({ "x-forwarded-for": clientIp }),

  mailbox: async ({ request }, provide) => {
    const all = async () => (await (await request.get(`${MOCK_URL}/__test/mails`)).json()) as CapturedMail[];
    await provide({
      all,
      waitFor: async (predicate, label = "email") => {
        let found: CapturedMail | undefined;
        await expect
          .poll(async () => {
            found = (await all()).find(predicate);
            return Boolean(found);
          }, { message: `waiting for ${label}`, timeout: 15_000 })
          .toBe(true);
        return found!;
      },
    });
  },

  admin: async ({ page, playwright, clientIp }, provide) => {
    // Separate API client with its own admin session, for setup/verification.
    const api = await playwright.request.newContext({
      baseURL: test.info().project.use.baseURL,
      extraHTTPHeaders: { "x-forwarded-for": clientIp },
    });
    const res = await api.post("/api/admin/auth/login", { data: E2E_ADMIN });
    expect(res.status(), "admin API login").toBe(200);
    await provide({
      api,
      // Signs the browser page in through the API (fast); UI login has its own test.
      login: async (target = page) => {
        const r = await target.request.post("/api/admin/auth/login", { data: E2E_ADMIN });
        expect(r.status(), "admin page login").toBe(200);
      },
    });
    await api.dispose();
  },
});

export { expect };

/** Restores all website content to defaults through the admin API. */
export async function resetContent(api: APIRequestContext) {
  const res = await api.post("/api/admin/content/reset");
  expect(res.status(), "content reset").toBe(200);
}

/** Collects browser console errors and uncaught exceptions for a page. */
export function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    // Ignore third-party frames (e.g. the embedded Google Map logs its own errors).
    const origin = msg.location().url ? new URL(msg.location().url).origin : "";
    if (origin && origin !== new URL(page.url()).origin) return;
    if (page.frames().length > 1 && msg.location().url === "" && /maps\.googleapis|google\.com/.test(msg.text())) return;
    const text = msg.text();
    // next/image refuses to optimise images from localhost (the fake R2) by design.
    if (/Failed to load resource.*(_next\/image|400 \(Bad Request\))/.test(text)) return;
    errors.push(`console: ${text}`);
  });
  return errors;
}
