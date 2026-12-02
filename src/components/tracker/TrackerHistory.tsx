import { formatSnapshotDate } from "@/lib/discovery.mjs";
import { isoDate } from "@/lib/seo.mjs";
import type { TrackerHistory as History } from "@/lib/tracker-history.mjs";
import type { Run } from "@/lib/types";

export function TrackerHistory({
  slug,
  runs,
  history,
}: {
  slug: string;
  runs: [Run, Run];
  history: History;
}) {
  return (
    <section className="report-card mt-6" aria-labelledby="tracker-history-heading">
      <h2 id="tracker-history-heading" className="report-result-heading">
        What changed since the last benchmark?
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--secondary)]">
        Includes the most-mentioned brands and every first-place pick from either date.
      </p>
      {(history.promptsChanged || history.coverageChanged) && (
        <p className="report-warning mt-3">
          {history.promptsChanged && "Shopper prompts changed between these benchmarks. "}
          {history.coverageChanged && "Usable answer or ranking coverage changed between these benchmarks. "}
          See the collection notes in each report before drawing conclusions.
        </p>
      )}
      <table className="mt-4 w-full table-fixed border-collapse text-left text-sm sm:text-base">
        <caption className="sr-only">Brand mentions and first places in two dated benchmarks</caption>
        <thead>
          <tr className="border-b border-[var(--line)]">
            <th scope="col" className="w-[34%] py-3 pr-2 font-semibold">Brand</th>
            {runs.map(run => {
              const date = isoDate(run.run_date)?.slice(0, 10);
              return (
                <th key={run.id} scope="col" className="py-3 pr-2 font-semibold">
                  <a className="text-[var(--brand)] underline decoration-[var(--line)] underline-offset-4 hover:decoration-current" href={`/tracker/${slug}?${new URLSearchParams({ period: run.period_label })}`}>
                    <time dateTime={date}>{formatSnapshotDate(date ?? run.run_date)}</time>
                  </a>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {history.rows.map(row => (
            <tr key={row.name} className="border-b border-[var(--line)]">
              <th scope="row" className="break-words py-3 pr-2 align-top font-semibold">{row.name}</th>
              {row.values.map((value, index) => (
                <td key={runs[index].id} className="space-y-1 py-3 pr-2 align-top tabular-nums">
                  <div><strong>{value.mentions}/{value.usableAnswers}</strong> mentions</div>
                  <div className="text-[var(--secondary)]">
                    {value.rankedAnswers ? (
                      <><strong>{value.firstPlaces}/{value.rankedAnswers}</strong> first {value.firstPlaces === 1 ? "place" : "places"}</>
                    ) : "No ranked comparisons"}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm leading-relaxed text-[var(--secondary)]">
        Mentions use all usable answers. First places use only explicitly ranked comparisons.
      </p>
    </section>
  );
}
