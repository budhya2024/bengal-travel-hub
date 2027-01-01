/** A real Google review, shaped for the reviews section (safe to send to the browser). */
export interface GoogleReviewCard {
  id: string;
  name: string;
  /** Reviewer's Google profile photo, when they have one. */
  photoUrl: string | null;
  initials: string;
  /** e.g. "3 weeks ago" */
  timeAgo: string;
  /** 1–5 */
  rating: number;
  text: string;
}

export interface GoogleReviewsData {
  reviews: GoogleReviewCard[];
  /** Google's "write a review" link for the business, when Featurable provides it. */
  writeReviewUrl: string | null;
}
