import type { Page } from "@playwright/test";
import { expect, pendingAdminRequests } from "./fixtures";

/** Opens a dashboard tab from the sidebar (labels come from NAV_ITEMS). */
export async function openTab(page: Page, label: string) {
  // Match from the start: some items carry a count badge (e.g. "Leads / Enquiries 8").
  const escaped = label.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  await page.locator("aside").getByRole("button", { name: new RegExp(`^\\s*${escaped}(\\s+\\d+)?\\s*$`) }).click();
}

/** Input/textarea that follows a visible <label> with this text (labels aren't linked by id). */
export function fieldByLabel(page: Page, label: string) {
  return page
    .locator("label", { hasText: new RegExp(`^\\s*${label}\\s*$`) })
    .locator("xpath=following-sibling::*[self::input or self::textarea or self::select][1]");
}

/** Waits until the admin store has flushed every pending save to the API. */
export async function waitForSaves(page: Page) {
  await page.waitForTimeout(800); // auto-save debounce window
  await expect
    .poll(() => pendingAdminRequests.get(page)?.count ?? 0, { message: "pending admin saves", timeout: 15_000 })
    .toBe(0);
}

export async function gotoDashboard(page: Page) {
  await page.goto("/admin");
  await expect(page.locator("aside").getByRole("button", { name: "Overview", exact: true })).toBeVisible();
}
