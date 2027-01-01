"use client";

import { useState } from "react";

/** Reviewer's Google photo, falling back to the initials badge if there is none or it fails to load. */
export default function ReviewAvatar({ photoUrl, initials, name }: { photoUrl?: string | null; initials: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (photoUrl && !failed) {
    return (
      // Plain <img>: avatars come from Google's servers and are already tiny.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoUrl}
        alt={name}
        width={36}
        height={36}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-9 w-9 shrink-0 rounded-full bg-slate-100 object-cover"
      />
    );
  }
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-xs font-semibold text-white">
      {initials}
    </span>
  );
}
