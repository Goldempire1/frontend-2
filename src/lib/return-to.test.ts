import { sanitizeReturnTo, storeReturnTo, takeReturnTo } from "./return-to";

describe("sanitizeReturnTo", () => {
  it("accepts same-origin paths", () => {
    expect(sanitizeReturnTo("/issues/42?tab=claims#top")).toBe("/issues/42?tab=claims#top");
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "issues/1",
    "/connect",
    "/auth/callback",
    "/a\nb",
    "",
    null,
    // #1044 — control-character injection beyond \n
    "/a\rb",
    "/a\tb",
    "/a\u0000b",
    "/a\u007fb",
  ])("rejects %p", (value) => {
    expect(sanitizeReturnTo(value as string | null)).toBeNull();
  });

  // #1044 — explicit security-focused bypass cases
  it("rejects protocol-relative URLs", () => {
    expect(sanitizeReturnTo("//evil.com")).toBeNull();
    expect(sanitizeReturnTo("//evil.com/path")).toBeNull();
    expect(sanitizeReturnTo("///evil.com")).toBeNull();
  });

  it("rejects backslash bypasses", () => {
    expect(sanitizeReturnTo("/\\evil.com")).toBeNull();
    expect(sanitizeReturnTo("\\\\evil.com")).toBeNull();
  });

  it("treats URL-encoded slashes as a same-origin path, not a redirect", () => {
    // /%2F%2Fevil.com is a literal path on this origin — not an open redirect.
    expect(sanitizeReturnTo("/%2F%2Fevil.com")).toBe("/%2F%2Fevil.com");
    // But a value that does not start with "/" is rejected outright.
    expect(sanitizeReturnTo("%2F%2Fevil.com")).toBeNull();
  });

  it("rejects values over the 2048-char length limit", () => {
    expect(sanitizeReturnTo(`/${"a".repeat(2048)}`)).toBeNull();
    expect(sanitizeReturnTo(`/${"a".repeat(2047)}`)).toBe(`/${"a".repeat(2047)}`);
  });
});

describe("returnTo storage", () => {
  afterEach(() => window.sessionStorage.clear());

  it("round-trips once and then clears", () => {
    storeReturnTo("/issues/7");
    expect(takeReturnTo()).toBe("/issues/7");
    expect(takeReturnTo()).toBeNull();
  });

  it("does not store an unsafe value", () => {
    storeReturnTo("//evil.example");
    expect(takeReturnTo()).toBeNull();
  });
});
