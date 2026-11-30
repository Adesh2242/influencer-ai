import { describe, expect, it } from "vitest";
import { creators } from "../test/creatorFixtures";
import { HEAVY_SPONSORSHIP, sponsorshipLoad } from "./sponsorship";
import type { Creator } from "../types";

const base = creators[0]!;
const withDisclosure = (count: number, sampleSize: number): Creator => ({ ...base, sponsoredDisclosure: { count, sampleSize } });

describe("sponsorship load", () => {
  it("reports the real counts, not a percentage on its own", () => {
    // कोकणचा कॉमेडी पोर, live in the catalogue: 24 of 25.
    const load = sponsorshipLoad(withDisclosure(24, 25));
    expect(load.summary).toBe("24 of their last 25 videos carried a disclosed paid placement");
    expect(load.heavy).toBe(true);
  });

  it("stays quiet when nothing was disclosed", () => {
    const load = sponsorshipLoad(withDisclosure(0, 25));
    expect(load.summary).toBeNull();
    expect(load.heavy).toBe(false);
  });

  it("is not heavy for an occasional paid post", () => {
    // 50 of the 59 creators who disclose anything are under 20%.
    expect(sponsorshipLoad(withDisclosure(3, 25)).heavy).toBe(false);
    expect(sponsorshipLoad(withDisclosure(Math.ceil(25 * HEAVY_SPONSORSHIP), 25)).heavy).toBe(true);
  });

  it("does not divide by zero, or invent a load, when no videos were sampled", () => {
    const load = sponsorshipLoad(withDisclosure(0, 0));
    expect(load.share).toBe(0);
    expect(load.summary).toBeNull();
  });

  it("handles a record stored before the field existed", () => {
    const { sponsoredDisclosure: _omitted, ...without } = base;
    const load = sponsorshipLoad(without as Creator);
    expect(load.count).toBe(0);
    expect(load.summary).toBeNull();
  });
});
