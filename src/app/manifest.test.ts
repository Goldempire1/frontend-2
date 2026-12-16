import { existsSync } from "node:fs";
import path from "node:path";
import manifest from "./manifest";

describe("web app manifest", () => {
  it("provides standalone MergeFi install metadata and app icons", () => {
    expect(manifest()).toMatchObject({
      name: "MergeFi",
      short_name: "MergeFi",
      start_url: "/",
      display: "standalone",
      background_color: "#0a0a0f",
      theme_color: "#0a0a0f",
      icons: expect.arrayContaining([
        expect.objectContaining({ src: "/icon-192.png", sizes: "192x192" }),
        expect.objectContaining({ src: "/icon.png", sizes: "512x512" }),
        expect.objectContaining({ src: "/icon-maskable.png", purpose: "maskable" }),
        expect.objectContaining({ src: "/apple-icon.png", sizes: "180x180" }),
      ]),
    });
  });

  // #1077 — every icon the manifest advertises must resolve to a real file,
  // either in public/ (served as /…) or as a Next.js app icon in src/app/.
  it("references icon files that exist on disk", () => {
    const root = path.join(__dirname, "..", "..", "..");
    const icons = manifest().icons ?? [];
    expect(icons.length).toBeGreaterThan(0);
    for (const icon of icons) {
      const name = icon.src.replace(/^\//, "");
      const candidates = [
        path.join(root, "public", name),
        path.join(root, "src", "app", name),
      ];
      expect(
        candidates.some((file) => existsSync(file)),
        `manifest icon ${icon.src} missing from public/ and src/app/`,
      ).toBe(true);
    }
  });
});
