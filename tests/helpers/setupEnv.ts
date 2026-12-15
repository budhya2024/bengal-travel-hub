import { getTestDatabaseUrl } from "./testDb";

// Every test process talks to the test database in "test" mode.
process.env.DATABASE_URL = getTestDatabaseUrl();
Object.assign(process.env, { NODE_ENV: "test" });
