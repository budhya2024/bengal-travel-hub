"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Save } from "lucide-react";
import {
  errorMessage,
  getReviewSettings,
  saveReviewSettings,
  type ReviewSettingsStatus,
} from "@/lib/adminStore";

interface Props {
  surface: string;
  inputCls: string;
  headingText: string;
  mutedText: string;
}

/** Home Page → Google Reviews: Featurable widget ID + API key. */
export default function AdminReviewsSettings({ surface, inputCls, headingText, mutedText }: Props) {
  const [status, setStatus] = useState<ReviewSettingsStatus | null>(null);
  const [widgetId, setWidgetId] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    getReviewSettings()
      .then((s) => {
        setStatus(s);
        // Don't overwrite anything the admin typed while this was loading.
        setWidgetId((typed) => typed || s.widgetId);
      })
      .catch((err) => setMessage({ ok: false, text: errorMessage(err) }));
  }, []);

  const save = async (input: { widgetId: string; apiKey?: string; removeApiKey?: boolean }, success: (s: ReviewSettingsStatus) => string) => {
    setBusy(true);
    setMessage(null);
    try {
      const next = await saveReviewSettings(input);
      setStatus(next);
      setWidgetId(next.widgetId);
      setApiKey("");
      setMessage({ ok: true, text: success(next) });
    } catch (err) {
      setMessage({ ok: false, text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  const live = Boolean(status?.widgetId);
  const btn =
    "inline-flex items-center gap-1.5 rounded-[4px] px-4 py-2 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
      <div>
        <h2 className={`text-sm font-bold ${headingText}`}>Google Reviews (Featurable)</h2>
        <p className={`mt-1 text-xs ${mutedText}`}>
          Shows your real Google reviews in the reviews section of the Home and About pages. Paste the widget ID
          from your Featurable account (Widgets → your widget). Reviews refresh automatically about every hour.
        </p>
      </div>

      <form
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!widgetId.trim()) return;
          void save({ widgetId: widgetId.trim(), apiKey: apiKey.trim() }, (s) => `Saved. ${s.lastSync?.count ?? 0} reviews are now live.`);
        }}
      >
        <div>
          <label htmlFor="featurable-widget-id" className={`mb-1 block text-xs font-semibold ${mutedText}`}>
            Featurable Widget ID
          </label>
          <input
            id="featurable-widget-id"
            className={`${inputCls} font-mono text-xs`}
            placeholder="e.g. 4b3f8c1e-…"
            value={widgetId}
            maxLength={64}
            autoComplete="off"
            onChange={(e) => setWidgetId(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="featurable-api-key" className={`mb-1 block text-xs font-semibold ${mutedText}`}>
            Featurable API Key <span className="font-normal">(optional)</span>
          </label>
          <input
            id="featurable-api-key"
            type="password"
            className={`${inputCls} font-mono text-xs`}
            placeholder={status?.apiKeyHint ? `Saved (${status.apiKeyHint}) — leave empty to keep` : "Not needed for most widgets"}
            value={apiKey}
            maxLength={256}
            autoComplete="new-password"
            onChange={(e) => setApiKey(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 md:col-span-2">
          <button type="submit" disabled={busy || !widgetId.trim()} className={`${btn} bg-amber-400 text-neutral-950 hover:bg-amber-300`}>
            <Save className="h-3.5 w-3.5" />
            <span>{busy ? "Checking with Featurable…" : "Save & Fetch Reviews"}</span>
          </button>
          {live && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => void save({ widgetId: status!.widgetId }, (s) => `Refreshed. ${s.lastSync?.count ?? 0} reviews are live.`)}
                className={`${btn} border border-slate-300 text-current hover:bg-slate-500/10`}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh Now</span>
              </button>
              {status?.apiKeyHint && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void save({ widgetId: status.widgetId, removeApiKey: true }, () => "API key removed. Reviews still load with the widget ID.")}
                  className={`${btn} text-current hover:bg-slate-500/10`}
                >
                  Remove API Key
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!window.confirm("Stop showing real Google reviews? The section will show its sample reviews again.")) return;
                  void save({ widgetId: "" }, () => "Real reviews turned off.");
                }}
                className={`${btn} text-red-600 hover:bg-red-500/10`}
              >
                Turn Off
              </button>
            </>
          )}
        </div>
      </form>

      <p className={`text-xs ${mutedText}`} data-testid="reviews-status">
        {status === null
          ? "Loading…"
          : live && status.lastSync
            ? `Live: ${status.lastSync.count} Google reviews, last fetched ${new Date(status.lastSync.fetchedAt).toLocaleString()}.`
            : "Not connected: the site shows its built-in sample reviews."}
      </p>

      {message && (
        <p role={message.ok ? "status" : "alert"} className={`text-xs font-semibold ${message.ok ? "text-green-600" : "text-red-600"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
