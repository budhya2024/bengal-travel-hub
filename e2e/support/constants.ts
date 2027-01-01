export const APP_PORT = 3100;
export const BASE_URL = `http://localhost:${APP_PORT}`;
export const MOCK_URL = "http://localhost:3201";
export const E2E_ADMIN = { email: "e2e-admin@hub.test", password: "e2e-Admin-pass-1" };
export const NOTIFY_EMAIL = "desk@hub.test";
/** The fake Featurable API (e2e/support/mock-services.ts) accepts only this widget + key. */
export const FEATURABLE = {
  widgetId: "e2e-widget-0001",
  exampleWidgetId: "e2e-example-0001",
  apiKey: "e2e-featurable-key-1234",
  reviewer: "Priyanka Ghosh",
};
