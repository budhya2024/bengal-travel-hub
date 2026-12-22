import { adminRoute } from "@/lib/server/adminRoute";
import { invalidateReviews } from "@/lib/server/content";
import { getDb } from "@/lib/server/db";
import {
  clearReviewSettings,
  fetchFeaturableWidget,
  getReviewSettings,
  getReviewSnapshot,
  maskKey,
  ReviewsError,
  saveReviewSettings,
  toSnapshot,
} from "@/lib/server/googleReviews";
import { HttpError, json, readJson } from "@/lib/server/http";
import { reviewSettingsSchema } from "@/lib/server/validation";

/** Current Google reviews setup. The API key is only ever returned masked. */
export const GET = adminRoute(async () => {
  const db = getDb();
  const [settings, snapshot] = await Promise.all([getReviewSettings(db), getReviewSnapshot(db)]);
  return json({
    widgetId: settings?.widgetId ?? "",
    apiKeyHint: settings ? maskKey(settings.apiKey) : null,
    lastSync: settings && snapshot ? { fetchedAt: snapshot.fetchedAt, count: snapshot.reviews.length } : null,
  });
});

/**
 * Saves the Featurable widget ID + API key after checking them with Featurable
 * (so a typo is reported here, not discovered on the live site). Saving the
 * same ID again refreshes the reviews; an empty ID switches real reviews off.
 */
export const PUT = adminRoute(async (request) => {
  const body = await readJson(request, reviewSettingsSchema, 4 * 1024);
  const db = getDb();

  if (!body.widgetId) {
    await clearReviewSettings(db);
    invalidateReviews();
    return json({ widgetId: "", apiKeyHint: null, lastSync: null });
  }

  const saved = await getReviewSettings(db);
  const apiKey = body.apiKey || saved?.apiKey;
  if (!apiKey) throw new HttpError(400, "Enter the API key from Featurable.");
  const settings = { widgetId: body.widgetId, apiKey };

  let widget;
  try {
    widget = await fetchFeaturableWidget(settings);
  } catch (err) {
    if (err instanceof ReviewsError) throw new HttpError(400, err.message);
    throw err;
  }
  if (widget.isExampleReviews) {
    throw new HttpError(
      400,
      "This widget is still showing Featurable's example reviews. Connect your Google Business Profile to it in Featurable, then save again."
    );
  }
  const snapshot = toSnapshot(widget);
  if (!snapshot.reviews.length) {
    throw new HttpError(400, "This widget has no Google reviews with text yet, so there is nothing to show.");
  }

  await saveReviewSettings(db, settings, snapshot);
  invalidateReviews();
  return json({
    widgetId: settings.widgetId,
    apiKeyHint: maskKey(apiKey),
    lastSync: { fetchedAt: snapshot.fetchedAt, count: snapshot.reviews.length },
  });
});
