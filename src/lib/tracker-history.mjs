import { buildPromptBreakdown, eligibleMentions, isEligibleResponse, mentionCounts } from './report-ranking.mjs';
import { isoDate } from './seo.mjs';

export function previousDatedRun(runs, selected) {
  const selectedDate = isoDate(selected.run_date)?.slice(0, 10);
  if (!selectedDate) return undefined;

  return runs
    .flatMap(run => {
      const date = isoDate(run.run_date)?.slice(0, 10);
      return date && date < selectedDate ? [{ run, date }] : [];
    })
    .sort((a, b) => b.date.localeCompare(a.date) || Number(b.run.id) - Number(a.run.id))[0]?.run;
}

const cell = row => JSON.stringify([row.agent_name.toLowerCase(), Number(row.prompt_number)]);

function summarize({ mentions, prompts, responses }) {
  const cells = new Map(responses.map(response => [cell(response), response]));
  const usable = [...cells.values()].filter(isEligibleResponse);
  const usableCells = new Set(usable.map(cell));
  const matchingMentions = eligibleMentions(
    mentions.filter(mention => usableCells.has(cell(mention))),
    usable,
  );
  const counts = mentionCounts(matchingMentions);
  const comparativePrompt = prompts.find(prompt => Number(prompt.prompt_number) === 3);
  const ranked = comparativePrompt
    ? buildPromptBreakdown([comparativePrompt], matchingMentions, usable)[0]
      .agentBrands.filter(row => row.hasResponse && row.rankedBrands.length)
    : [];
  const firstPlaces = new Map();
  for (const row of ranked) {
    for (const { name, rank } of row.rankedBrands) {
      if (rank === 1) firstPlaces.set(name, (firstPlaces.get(name) ?? 0) + 1);
    }
  }

  return {
    leaders: counts.filter(brand => brand.mentionCount === counts[0].mentionCount),
    counts: new Map(counts.map(brand => [brand.name, brand.mentionCount])),
    firstPlaces,
    usableAnswers: usable.length,
    rankedAnswers: ranked.length,
    promptSignature: JSON.stringify(prompts.map(prompt =>
      [Number(prompt.prompt_number), prompt.prompt_text.trim()],
    ).sort((a, b) => a[0] - b[0])),
    coverageSignature: JSON.stringify([[...usableCells].sort(), ranked.map(row => row.agent)]),
  };
}

export function compareTrackerSnapshots(previous, current) {
  const earlier = summarize(previous);
  const later = summarize(current);
  const snapshots = [earlier, later];
  if (snapshots.some(snapshot => !snapshot.usableAnswers)) return null;

  const names = new Set([later, earlier].flatMap(snapshot => [
    ...snapshot.leaders.map(brand => brand.name),
    ...[...snapshot.firstPlaces.keys()].sort((a, b) => a.localeCompare(b)),
  ]));
  if (!names.size) return null;

  return {
    promptsChanged: earlier.promptSignature !== later.promptSignature,
    coverageChanged: earlier.coverageSignature !== later.coverageSignature,
    rows: [...names].map(name => ({
      name,
      values: snapshots.map(snapshot => ({
        mentions: snapshot.counts.get(name) ?? 0,
        usableAnswers: snapshot.usableAnswers,
        firstPlaces: snapshot.firstPlaces.get(name) ?? 0,
        rankedAnswers: snapshot.rankedAnswers,
      })),
    })),
  };
}
