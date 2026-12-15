import { describe, expect, it } from "vitest";
import { getDummyHash, hashPassword, verifyPassword } from "@/lib/server/password";

describe("password hashing (scrypt)", () => {
  it("hashes in the documented format with a random salt", async () => {
    const a = await hashPassword("correct horse");
    const b = await hashPassword("correct horse");
    expect(a).toMatch(/^scrypt\$16384\$8\$1\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+$/);
    expect(a).not.toBe(b); // different salts
  });

  it("verifies the right password and rejects wrong ones", async () => {
    const hash = await hashPassword("s3cret-pass");
    expect(await verifyPassword("s3cret-pass", hash)).toBe(true);
    expect(await verifyPassword("s3cret-pasS", hash)).toBe(false);
    expect(await verifyPassword("", hash)).toBe(false);
  });

  it("normalises unicode (NFKC) so equivalent input matches", async () => {
    const hash = await hashPassword("café");
    expect(await verifyPassword("café", hash)).toBe(true);
  });

  it.each([["plain-text"], ["bcrypt$x$y"], ["scrypt$1$2$3"], [""]])("rejects malformed stored hash %j", async (stored) => {
    expect(await verifyPassword("anything", stored)).toBe(false);
  });

  it("provides a stable dummy hash for constant-time logins", async () => {
    const dummy = await getDummyHash();
    expect(dummy).toBe(await getDummyHash());
    expect(await verifyPassword("whatever", dummy)).toBe(false);
  });
});
