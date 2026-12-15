import { adminRoute } from "@/lib/server/adminRoute";
import { getEnv } from "@/lib/server/env";
import { HttpError, json } from "@/lib/server/http";
import { RATE_LIMITS, rateLimit } from "@/lib/server/rateLimit";
import { storeImage, type UploadFolder } from "@/lib/server/storage";

/** multipart/form-data: `file` (image) + `folder` ("cars" | "blog"). Returns { url }. */
export const POST = adminRoute(async (request, _context, session) => {
  rateLimit(`upload:${session.userId}`, RATE_LIMITS.upload);

  const maxBytes = getEnv().MAX_UPLOAD_MB * 1024 * 1024;
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes + 64 * 1024) {
    throw new HttpError(413, `Images must be ${getEnv().MAX_UPLOAD_MB} MB or smaller.`);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new HttpError(400, "Upload must be sent as multipart/form-data.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) throw new HttpError(400, "No image file was provided.");
  const folder: UploadFolder = form.get("folder") === "blog" ? "blog" : "cars";

  const stored = await storeImage(file, folder);
  return json({ url: stored.url }, { status: 201 });
});
