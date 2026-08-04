import { describe, expect, it } from "vitest";
import config from "./vite.config";

describe("Vite development server", () => {
  it("uses the exact origin allowed by the iframe CSP", () => {
    expect(config).toMatchObject({
      server: {
        host: "localhost",
        port: 5176,
        strictPort: true,
      },
    });
  });
});
