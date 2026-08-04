import { describe, expect, it } from "vitest";
import { portalApps } from "./apps";

describe("local iframe targets", () => {
  it("uses the three locally running application origins", () => {
    expect(portalApps.map((app) => app.url)).toEqual([
      "http://localhost:5174/",
      "http://localhost:3000/",
      "http://localhost:5173/",
    ]);
  });
});
