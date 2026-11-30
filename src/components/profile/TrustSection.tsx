import { CircleAlert, CircleCheck, Clock, Reply } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/Card";
import { ScoreRing } from "@/components/ui/Score";
import { authenticityBand, BAND_LABEL, isBrandSafetyAssessed } from "@/lib/ingest/estimate";
import { sponsorshipLoad } from "@/lib/sponsorship";
import { formatPercent, formatShare } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Creator } from "@/types";
import { plural } from "./helpers";

function Flags({ flags, clean }: { flags: string[]; clean: string }) {
  if (flags.length === 0) {
    return (
      <p className="flex items-start gap-1.5 text-sm text-emerald-700">
        <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {clean}
      </p>
    );
  }
  return (
    <ul className="space-y-1.5">
      {flags.map((flag) => (
        <li key={flag} className="flex items-start gap-1.5 text-sm text-amber-800">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {flag}
        </li>
      ))}
    </ul>
  );
}

export function TrustSection({ creator }: { creator: Creator }) {
  const { authenticity, brandSafety } = creator;
  const assessed = isBrandSafetyAssessed(brandSafety);
  const sponsorship = sponsorshipLoad(creator);

  return (
    <Card>
      <CardHeader>
        <h2 className="text-base font-semibold text-slate-900">Trust and reliability</h2>
        <CardDescription>Modelled signals: worth a human check before you sign.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-start gap-4">
          <ScoreRing score={authenticity.score} size={64} label="Authenticity" />
          <div className="min-w-0 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Audience authenticity</h3>
            <p className="text-sm text-slate-600">
              {BAND_LABEL[authenticityBand(authenticity.score)]}.{" "}
              {authenticity.dormantSubscriberPct > 0 ? (
                <>
                  About <span className="font-semibold text-slate-900">{formatPercent(authenticity.dormantSubscriberPct, 0)}</span> of
                  subscribers did not watch a typical recent video. That can mean lapsed followers,
                  a change of subject or inflated counts; it does not distinguish between them.
                </>
              ) : (
                <>Views, subscribers and comments move together the way a real audience&rsquo;s do.</>
              )}
            </p>
            <Flags flags={authenticity.flags} clean="No unusual follower patterns." />
          </div>
        </div>

        <div className="flex items-start gap-4">
          {assessed ? (
            <ScoreRing score={brandSafety.score} size={64} label="Brand safety" />
          ) : (
            <div
              className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-slate-300 text-xs font-semibold text-slate-400"
              aria-label="Brand safety not assessed"
            >
              n/a
            </div>
          )}
          <div className="min-w-0 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Brand safety</h3>
            {assessed ? (
              <Flags flags={brandSafety.flags} clean="No brand-safety concerns in recent content." />
            ) : (
              <p className="text-sm text-slate-600">
                Not assessed. Nothing here has watched this creator&rsquo;s videos or read their comments, so
                treat brand safety as an open question and review a few recent uploads before you sign.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex size-16 shrink-0 flex-col items-center justify-center rounded-full border-2 text-sm font-bold",
              sponsorship.sampleSize === 0
                ? "border-dashed border-slate-300 text-slate-400"
                : sponsorship.heavy
                  ? "border-amber-400 text-amber-700"
                  : "border-slate-300 text-slate-700",
            )}
          >
            {sponsorship.sampleSize === 0 ? "n/a" : `${sponsorship.count}/${sponsorship.sampleSize}`}
          </div>
          <div className="min-w-0 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Sponsored content</h3>
            {sponsorship.sampleSize === 0 ? (
              <p className="text-sm text-slate-600">No videos were sampled for this creator.</p>
            ) : (
              <p className="text-sm text-slate-600">
                {sponsorship.count === 0 ? (
                  <>None of their last {sponsorship.sampleSize} videos declared a paid placement.</>
                ) : (
                  <>
                    <span className={cn("font-semibold", sponsorship.heavy ? "text-amber-800" : "text-slate-900")}>
                      {sponsorship.count} of their last {sponsorship.sampleSize} videos
                    </span>{" "}
                    carried a paid placement the creator declared on YouTube.
                    {sponsorship.heavy ? " A feed that is mostly advertising earns less trust for the next brand in it." : ""}
                  </>
                )}{" "}
                <span className="text-slate-500">
                  Which brands is not available: no platform exposes the advertiser behind a placement.
                </span>
              </p>
            )}
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Reply className="size-3.5" aria-hidden="true" />
              Response rate
            </dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-slate-900">{formatShare(creator.responseRate)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Clock className="size-3.5" aria-hidden="true" />
              Turnaround
            </dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-slate-900">{plural(creator.avgTurnaroundDays, "day")}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
