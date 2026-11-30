// How often a creator runs sponsored content — and the limits of knowing that.
//
// YouTube lets a creator flag a video as carrying a paid product placement, and that flag is the
// only commercial fact about a creator here that is neither modelled nor inferred: they declared
// it themselves. 59 of the first 707 creators had declared at least one.
//
// It answers how often, never with whom. No API exposes the brand behind a placement, and a brand
// name in a creator's own text is almost always topical rather than commercial: measured against
// the live catalogue, a scan for about a hundred well-known Indian brands matched 9% of creators,
// of which roughly a third were the word "lifestyle" used as a niche, and the genuine hits were
// car channels discussing Mahindra, a Maruti dealership, and a coaching channel named after its
// own parent. A competitor cooling-off check cannot be built on that, so the product does not
// pretend to offer one.
import type { Creator } from "../types";

/** Above this share of sampled videos, the feed reads as an ad channel rather than a creator's. */
export const HEAVY_SPONSORSHIP = 0.4;

export interface SponsorshipLoad {
  count: number;
  sampleSize: number;
  share: number;
  heavy: boolean;
  /** One sentence for a profile or a warning list; null when there is nothing to report. */
  summary: string | null;
}

export function sponsorshipLoad(creator: Creator): SponsorshipLoad {
  const disclosed = creator.sponsoredDisclosure;
  const count = disclosed?.count ?? 0;
  const sampleSize = disclosed?.sampleSize ?? 0;
  const share = sampleSize > 0 ? count / sampleSize : 0;
  const heavy = share >= HEAVY_SPONSORSHIP;
  return {
    count,
    sampleSize,
    share,
    heavy,
    summary:
      count > 0 && sampleSize > 0
        ? `${count} of their last ${sampleSize} videos carried a disclosed paid placement`
        : null,
  };
}
