import { expect, isoDay, test, uid } from "./support/fixtures";
import { gotoDashboard, openTab, waitForSaves } from "./support/admin";
import type { APIRequestContext } from "@playwright/test";

type Data = {
  enquiries: { id: string; fullName: string; status: string }[];
  contactMessages: { id: string; fullName: string; status: string }[];
  subscribers: { id: string; email: string; status: string }[];
};
const getData = async (api: APIRequestContext) => (await (await api.get("/api/admin/data")).json()) as Data;

async function seedLeads(request: APIRequestContext) {
  const tag = uid();
  const enquiry = await (
    await request.post("/api/enquiries", {
      data: { source: "Hero", fullName: `Lead E ${tag}`, phone: "9830012345", carSlug: "", pickupDate: isoDay(6), pickupLocation: "Howrah" },
    })
  ).json();
  const message = await (
    await request.post("/api/contact", { data: { fullName: `Lead M ${tag}`, phone: "9830012346", message: "Hello desk" } })
  ).json();
  const email = `lead-${tag}@reader.test`;
  await request.post("/api/subscribe", { data: { email } });
  return { tag, enquiryRef: enquiry.id as string, messageRef: message.id as string, email };
}

test.describe("admin leads", () => {
  test("new leads appear in the table with details", async ({ page, admin, request }) => {
    const { tag, enquiryRef, messageRef, email } = await seedLeads(request);
    await admin.login();
    await gotoDashboard(page);
    await openTab(page, "Leads / Enquiries");
    const e = page.locator("tr", { hasText: enquiryRef });
    await expect(e).toContainText(`Lead E ${tag}`);
    await expect(e).toContainText("Howrah");
    await expect(page.locator("tr", { hasText: messageRef })).toContainText("Hello desk");
    await expect(page.locator("tr", { hasText: email })).toContainText("Subscribe (Footer)");
  });

  test("filters by lead type with correct counts", async ({ page, admin, request }) => {
    await seedLeads(request);
    await admin.login();
    const data = await getData(admin.api);
    await gotoDashboard(page);
    await openTab(page, "Leads / Enquiries");
    await expect(page.getByRole("button", { name: `Booking Leads (${data.enquiries.length})` })).toBeVisible();
    await expect(page.getByRole("button", { name: `Contact Leads (${data.contactMessages.length})` })).toBeVisible();
    await page.getByRole("button", { name: /^Subscribe Leads/ }).click();
    const rows = page.locator("tbody tr");
    await expect(rows).toHaveCount(data.subscribers.length);
    await expect(rows.first()).toContainText("Subscribe (");
  });

  test("status toggles persist for every lead type", async ({ page, admin, request }) => {
    const { enquiryRef, messageRef, email } = await seedLeads(request);
    await admin.login();
    await gotoDashboard(page);
    await openTab(page, "Leads / Enquiries");
    await page.locator("tr", { hasText: enquiryRef }).getByRole("switch").click();
    await page.locator("tr", { hasText: messageRef }).getByRole("switch").click();
    await page.locator("tr", { hasText: email }).getByRole("switch").click();
    await waitForSaves(page);

    let data = await getData(admin.api);
    expect(data.enquiries.find((x) => x.id === enquiryRef)?.status).toBe("Confirmed");
    expect(data.contactMessages.find((x) => x.id === messageRef)?.status).toBe("Replied");
    expect(data.subscribers.find((x) => x.email === email)?.status).toBe("Unsubscribed");

    await page.reload();
    await openTab(page, "Leads / Enquiries");
    await expect(page.locator("tr", { hasText: enquiryRef }).getByRole("switch")).toHaveAttribute("aria-checked", "true");
    await page.locator("tr", { hasText: enquiryRef }).getByRole("switch").click();
    await waitForSaves(page);
    data = await getData(admin.api);
    expect(data.enquiries.find((x) => x.id === enquiryRef)?.status).toBe("New");
  });

  test("delete asks for confirmation; Cancel keeps the lead", async ({ page, admin, request }) => {
    const { tag, enquiryRef } = await seedLeads(request);
    await admin.login();
    await gotoDashboard(page);
    await openTab(page, "Leads / Enquiries");
    await page.getByRole("button", { name: `Delete Lead E ${tag}` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Cancel" }).click();
    await expect(page.locator("tr", { hasText: enquiryRef })).toBeVisible();

    await page.getByRole("button", { name: `Delete Lead E ${tag}` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.locator("tr", { hasText: enquiryRef })).toHaveCount(0);
    await waitForSaves(page);
    expect((await getData(admin.api)).enquiries.some((x) => x.id === enquiryRef)).toBe(false);
  });

  test("Clear All Leads removes bookings and messages, keeps subscribers", async ({ page, admin, request }) => {
    const { email } = await seedLeads(request);
    await admin.login();
    await gotoDashboard(page);
    await openTab(page, "Leads / Enquiries");
    await page.getByRole("button", { name: "Clear All Leads" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await waitForSaves(page);
    const data = await getData(admin.api);
    expect(data.enquiries).toEqual([]);
    expect(data.contactMessages).toEqual([]);
    expect(data.subscribers.some((s) => s.email === email)).toBe(true);
  });

  test("a lead submitted while the dashboard is open shows up when the tab regains focus", async ({ page, admin, request }) => {
    await admin.login();
    await gotoDashboard(page);
    await openTab(page, "Leads / Enquiries");
    const { enquiryRef } = await seedLeads(request);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(page.locator("tr", { hasText: enquiryRef })).toBeVisible();
  });

  test("overview counts match the database", async ({ page, admin, request }) => {
    await seedLeads(request);
    await admin.login();
    const data = await getData(admin.api);
    await gotoDashboard(page);
    const card = page.locator("main div", { has: page.getByText("Enquiries", { exact: true }) }).last();
    await expect(card).toContainText(String(data.enquiries.length + data.contactMessages.length));
  });
});

