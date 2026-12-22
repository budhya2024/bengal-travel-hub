"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  CONTENT_SECTIONS,
  DEFAULT_SITE_DATA,
  LEAD_KINDS,
  type ContentSection,
  type LeadKind,
  type SiteContent,
  type SiteData,
} from "./siteData";

export * from "./siteData";

/*
 * Client data layer.
 *
 * Public pages: <SiteDataProvider> (root layout) receives server-rendered,
 * cached public content and exposes it through `useSiteData()`.
 *
 * Admin pages: <AdminDataProvider> loads the full data set (content + leads)
 * from `/api/admin/data` and overrides the context. Its setter keeps the
 * existing `setData({...data, section: next})` call style used across the
 * admin UI, diffs the change and persists it via the admin API (content
 * edits are debounced so typing does not send a request per keystroke).
 */

// ── HTTP helpers ─────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
  }
}

async function api<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, headers, ...rest } = init ?? {};
  let res: Response;
  try {
    res = await fetch(path, {
      credentials: "same-origin",
      cache: "no-store",
      ...rest,
      headers: json !== undefined ? { "Content-Type": "application/json", ...headers } : headers,
      body: json !== undefined ? JSON.stringify(json) : rest.body,
    });
  } catch {
    throw new ApiError(0, "Network error. Please check your connection and try again.");
  }
  const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) {
    if (res.status === 401 && path.startsWith("/api/admin") && !path.startsWith("/api/admin/auth/login")) {
      adminStore.markUnauthorized();
    }
    throw new ApiError(res.status, body?.error ?? "Something went wrong. Please try again.");
  }
  return body as T;
}

export const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : "Something went wrong. Please try again.";

// ── Public form submissions ──────────────────────────────────────────────────

export function submitEnquiry(input: {
  source: "Hero" | "Modal" | "Car Details";
  fullName: string;
  phone: string;
  carSlug: string;
  pickupDate: string;
  pickupLocation: string;
}): Promise<{ id: string; carName: string }> {
  return api("/api/enquiries", { method: "POST", json: input });
}

export function submitContactMessage(input: {
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ id: string }> {
  return api("/api/contact", { method: "POST", json: input });
}

export function subscribeEmail(email: string, source: "Footer" | "Blog"): Promise<{ ok: true }> {
  return api("/api/subscribe", { method: "POST", json: { email, source } });
}

// ── Admin API ────────────────────────────────────────────────────────────────

export function adminLogin(email: string, password: string): Promise<{ email: string }> {
  return api("/api/admin/auth/login", { method: "POST", json: { email, password } });
}

export function getAdminSession(): Promise<{ email: string }> {
  return api("/api/admin/auth/session");
}

// ── Forgotten password (no session needed) ───────────────────────────────────

export const requestPasswordReset = (email: string) =>
  api<{ ok: true; message: string }>("/api/admin/auth/forgot-password", { method: "POST", json: { email } });

/** Resolves if the reset link still works; rejects with a readable message otherwise. */
export const checkResetToken = (token: string) =>
  api<{ ok: true }>("/api/admin/auth/reset-password", { method: "POST", json: { token } });

export const resetPassword = (token: string, password: string) =>
  api<{ ok: true }>("/api/admin/auth/reset-password", { method: "POST", json: { token, password } });

export interface ReviewSettingsStatus {
  widgetId: string;
  /** Masked saved key, e.g. "••••1a2b"; null when none is saved. */
  apiKeyHint: string | null;
  lastSync: { fetchedAt: string; count: number } | null;
}

export const getReviewSettings = () => api<ReviewSettingsStatus>("/api/admin/reviews");

/** Checks the widget with Featurable and saves it. API key is optional (empty keeps a saved one); empty widgetId turns reviews off. */
export const saveReviewSettings = (input: { widgetId: string; apiKey?: string; removeApiKey?: boolean }) =>
  api<ReviewSettingsStatus>("/api/admin/reviews", { method: "PUT", json: input });

export async function adminLogout(): Promise<void> {
  await adminStore.flushAll();
  try {
    await api("/api/admin/auth/logout", { method: "POST" });
  } finally {
    adminStore.clear();
  }
}

export function changeAdminPassword(currentPassword: string, newPassword: string): Promise<{ ok: true }> {
  return api("/api/admin/auth/password", { method: "POST", json: { currentPassword, newPassword } });
}

/** Uploads an image to the configured storage provider and returns its public URL. */
export async function uploadImage(file: File, folder: "cars" | "blog"): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  const { url } = await api<{ url: string }>("/api/admin/upload", { method: "POST", body: form });
  return url;
}

// ── Admin store (module singleton, survives client-side navigation) ─────────

type AdminStatus = "idle" | "loading" | "ready" | "unauthorized" | "error";

interface AdminSnapshot {
  data: SiteData | null;
  status: AdminStatus;
  /** Last save/load error, shown through the admin toast. */
  error: string | null;
  /** True while changes are waiting to be saved. */
  saving: boolean;
}

interface PendingWrite {
  value: unknown;
  timer: ReturnType<typeof setTimeout> | null;
  waiters: ((ok: boolean) => void)[];
}

const SAVE_DEBOUNCE_MS = 600;

/** @internal Exported for unit tests; components use the hooks below. */
export const adminStore = (() => {
  let snapshot: AdminSnapshot = { data: null, status: "idle", error: null, saving: false };
  const listeners = new Set<() => void>();
  const pending = new Map<ContentSection, PendingWrite>();
  let inflight = 0;
  let loadPromise: Promise<void> | null = null;

  let errorTimer: ReturnType<typeof setTimeout> | null = null;

  const emit = (patch: Partial<AdminSnapshot>) => {
    snapshot = { ...snapshot, ...patch, saving: pending.size > 0 || inflight > 0 };
    if (patch.error) {
      // Errors are transient notifications; clear them after a few seconds.
      if (errorTimer) clearTimeout(errorTimer);
      errorTimer = setTimeout(() => emit({ error: null }), 5000);
    }
    listeners.forEach((l) => l());
  };

  const track = async <T,>(promise: Promise<T>): Promise<T> => {
    inflight += 1;
    emit({});
    try {
      return await promise;
    } finally {
      inflight -= 1;
      emit({});
    }
  };

  /** Merge fresh server data, keeping sections that still have unsaved local edits. */
  const mergeServer = (server: SiteData) => {
    const current = snapshot.data;
    if (!current) return server;
    const merged = { ...server } as SiteData;
    for (const section of pending.keys()) {
      (merged as unknown as Record<string, unknown>)[section] = current[section];
    }
    return merged;
  };

  async function load(force = false): Promise<void> {
    if (loadPromise && !force) return loadPromise;
    if (!snapshot.data) emit({ status: "loading" });
    loadPromise = (async () => {
      try {
        const server = await api<SiteData>("/api/admin/data");
        emit({ data: mergeServer(server), status: "ready" });
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return; // markUnauthorized already ran
        if (!snapshot.data) emit({ status: "error", error: errorMessage(err) });
      } finally {
        loadPromise = null;
      }
    })();
    return loadPromise;
  }

  async function saveSection(section: ContentSection, keepalive = false): Promise<void> {
    const entry = pending.get(section);
    if (!entry) return;
    pending.delete(section);
    if (entry.timer) clearTimeout(entry.timer);
    let ok = true;
    try {
      await track(
        api(`/api/admin/content/${section}`, { method: "PUT", json: entry.value, keepalive })
      );
    } catch (err) {
      ok = false;
      emit({ error: `Could not save changes: ${errorMessage(err)}` });
      // Re-sync with the server so the UI never shows unsaved data as saved.
      void load(true);
    }
    entry.waiters.forEach((resolve) => resolve(ok));
  }

  function queueSection(section: ContentSection, value: unknown): Promise<boolean> {
    const entry = pending.get(section) ?? { value, timer: null, waiters: [] };
    entry.value = value;
    if (entry.timer) clearTimeout(entry.timer);
    entry.timer = setTimeout(() => void saveSection(section), SAVE_DEBOUNCE_MS);
    pending.set(section, entry);
    emit({});
    return new Promise((resolve) => entry.waiters.push(resolve));
  }

  async function persistLeads(kind: LeadKind, prev: SiteData, next: SiteData): Promise<boolean> {
    type Lead = { id: string; status?: string };
    const before = new Map((prev[kind] as Lead[]).map((l) => [l.id, l]));
    const after = new Map((next[kind] as Lead[]).map((l) => [l.id, l]));
    const removed = [...before.keys()].filter((id) => !after.has(id));
    const changed = [...after.values()].filter((l) => before.has(l.id) && before.get(l.id)!.status !== l.status);

    const jobs: Promise<unknown>[] = [];
    if (removed.length === 1) {
      jobs.push(api(`/api/admin/leads/${kind}/${encodeURIComponent(removed[0])}`, { method: "DELETE" }));
    } else if (removed.length > 1) {
      jobs.push(api(`/api/admin/leads/${kind}`, { method: "DELETE", json: { refs: removed } }));
    }
    for (const lead of changed) {
      jobs.push(
        api(`/api/admin/leads/${kind}/${encodeURIComponent(lead.id)}`, {
          method: "PATCH",
          json: { status: lead.status },
        })
      );
    }
    if (!jobs.length) return true;
    try {
      await track(Promise.all(jobs));
      return true;
    } catch (err) {
      emit({ error: `Could not update leads: ${errorMessage(err)}` });
      void load(true);
      return false;
    }
  }

  function setData(next: SiteData): Promise<boolean> {
    const prev = snapshot.data;
    if (!prev) return Promise.resolve(false);
    emit({ data: next });

    const jobs: Promise<boolean>[] = [];
    for (const section of CONTENT_SECTIONS) {
      if (prev[section] !== next[section]) jobs.push(queueSection(section, next[section]));
    }
    for (const kind of LEAD_KINDS) {
      if (prev[kind] !== next[kind]) jobs.push(persistLeads(kind, prev, next));
    }
    return Promise.all(jobs).then((results) => results.every(Boolean));
  }

  async function flushAll(keepalive = false): Promise<void> {
    await Promise.all([...pending.keys()].map((section) => saveSection(section, keepalive)));
  }

  async function resetContent(): Promise<boolean> {
    // Drop queued edits: they would overwrite the reset.
    for (const entry of pending.values()) {
      if (entry.timer) clearTimeout(entry.timer);
      entry.waiters.forEach((resolve) => resolve(false));
    }
    pending.clear();
    try {
      const content = await track(api<SiteContent>("/api/admin/content/reset", { method: "POST" }));
      if (snapshot.data) {
        // Only content sections come back from a reset; leads stay as they are.
        const next = { ...snapshot.data };
        for (const section of CONTENT_SECTIONS) {
          if (content[section] !== undefined) (next as Record<string, unknown>)[section] = content[section];
        }
        emit({ data: next });
      }
      return true;
    } catch (err) {
      emit({ error: `Could not reset content: ${errorMessage(err)}` });
      return false;
    }
  }

  function markUnauthorized() {
    emit({ status: "unauthorized" });
  }

  function clear() {
    for (const entry of pending.values()) if (entry.timer) clearTimeout(entry.timer);
    pending.clear();
    snapshot = { data: null, status: "idle", error: null, saving: false };
    listeners.forEach((l) => l());
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    load,
    setData,
    flushAll,
    resetContent,
    markUnauthorized,
    clear,
    clearError: () => emit({ error: null }),
  };
})();

const SERVER_SNAPSHOT: AdminSnapshot = { data: null, status: "idle", error: null, saving: false };

// ── React bindings ───────────────────────────────────────────────────────────

type SetSiteData = (next: SiteData) => Promise<boolean>;

interface SiteDataContextValue {
  data: SiteData;
  setData: SetSiteData;
}

const readOnlySetter: SetSiteData = async () => {
  if (process.env.NODE_ENV !== "production") {
    console.warn("useSiteData(): setData is only available inside <AdminDataProvider>.");
  }
  return false;
};

const SiteDataContext = createContext<SiteDataContextValue>({
  data: DEFAULT_SITE_DATA,
  setData: readOnlySetter,
});

/** Provides server-rendered public site data to client components. */
export function SiteDataProvider({ initialData, children }: { initialData: SiteData; children: ReactNode }) {
  const value = useMemo(() => ({ data: initialData, setData: readOnlySetter }), [initialData]);
  return createElement(SiteDataContext.Provider, { value }, children);
}

/** `[data, setData]` — setData persists changes when used inside the admin panel. */
export function useSiteData(): [SiteData, SetSiteData] {
  const { data, setData } = useContext(SiteDataContext);
  return [data, setData];
}

function useAdminSnapshot(): AdminSnapshot {
  return useSyncExternalStore(adminStore.subscribe, adminStore.getSnapshot, () => SERVER_SNAPSHOT);
}

/** Admin-only helpers: save status/errors, reset, logout. */
export function useAdminSync() {
  const snap = useAdminSnapshot();
  return {
    saving: snap.saving,
    error: snap.error,
    /** The current error (read after a failed save, without waiting for a re-render). */
    lastError: () => adminStore.getSnapshot().error,
    clearError: adminStore.clearError,
    resetContent: adminStore.resetContent,
    flush: adminStore.flushAll,
    reload: () => adminStore.load(true),
  };
}

/**
 * Wraps admin pages: loads admin data, redirects to the login page when the
 * session is missing/expired, and saves pending edits before the tab closes.
 */
export function AdminDataProvider({
  children,
  onUnauthorized,
  fallbackClassName = "min-h-screen bg-[#F8FAFC]",
}: {
  children: ReactNode;
  onUnauthorized: () => void;
  fallbackClassName?: string;
}) {
  const snap = useAdminSnapshot();

  useEffect(() => {
    void adminStore.load(true);
    const onVisible = () => {
      if (document.visibilityState === "visible") void adminStore.load(true);
    };
    const onHide = () => void adminStore.flushAll(true);
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (adminStore.getSnapshot().saving) {
        void adminStore.flushAll(true);
        e.preventDefault();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pagehide", onHide);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pagehide", onHide);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  useEffect(() => {
    if (snap.status === "unauthorized") {
      adminStore.clear();
      onUnauthorized();
    }
  }, [snap.status, onUnauthorized]);

  const setData = useCallback<SetSiteData>((next) => adminStore.setData(next), []);
  const value = useMemo(
    () => (snap.data ? { data: snap.data, setData } : null),
    [snap.data, setData]
  );

  if (!value) {
    if (snap.status === "error") {
      return createElement(
        "div",
        { className: `${fallbackClassName} flex items-center justify-center p-6` },
        createElement(
          "div",
          { className: "max-w-sm rounded-[4px] border border-slate-200 bg-white p-5 text-center text-sm text-slate-600" },
          createElement("p", null, snap.error ?? "Could not load admin data."),
          createElement(
            "button",
            {
              type: "button",
              onClick: () => void adminStore.load(true),
              className:
                "mt-4 rounded-[4px] bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer",
            },
            "Retry"
          )
        )
      );
    }
    return createElement("div", { className: fallbackClassName });
  }
  return createElement(SiteDataContext.Provider, { value }, children);
}
