import test from 'node:test';
import assert from 'node:assert/strict';
import { compareTrackerSnapshots, previousDatedRun } from '../tracker-history.mjs';

const prompts = [{ prompt_number: 3, prompt_text: 'Compare the brands.' }];
const reply = (agent_name, raw_response = 'Captured answer') => ({ agent_name, prompt_number: 3, raw_response });
const mention = (agent_name, brand_name_normalized, mention_rank = null) => ({
  agent_name, brand_name_normalized, mention_rank, prompt_number: 3, mentioned: true,
});

test('history finds the closest earlier published date from the provided run list', () => {
  const runs = [
    { id: 4, run_date: '2026-12-02' },
    { id: 1, run_date: '2026-11-17' },
    { id: 3, run_date: '2026-11-24T00:00:00.000Z' },
    { id: 2, run_date: '2026-11-24' },
  ];
  assert.equal(previousDatedRun(runs, { id: 5, run_date: '2026-12-02' }), runs[2]);
  assert.equal(previousDatedRun(runs, runs[1]), undefined);
});

test('history counts supported ties, ignores orphan and excluded mentions, and separates ranking from visibility', () => {
  const previous = {
    prompts,
    responses: [reply('Claude'), reply('Gemini'), reply('ChatGPT', '[UNAVAILABLE]')],
    mentions: [
      mention('Claude', 'Branch'),
      mention('Claude', 'Branch'),
      mention('Gemini', 'Branch', 2),
      mention('Gemini', 'Steelcase', 1),
      mention('Gemini', 'Herman Miller', 1),
      mention('ChatGPT', 'Excluded brand', 1),
      mention('Perplexity', 'Missing response', 1),
    ],
  };
  const current = {
    prompts,
    responses: previous.responses,
    mentions: [mention('Claude', 'Branch'), mention('Gemini', 'Branch')],
  };
  const result = compareTrackerSnapshots(previous, current);
  assert.deepEqual(result, {
    promptsChanged: false,
    coverageChanged: true,
    rows: [
      { name: 'Branch', values: [
        { mentions: 2, usableAnswers: 2, firstPlaces: 0, rankedAnswers: 1 },
        { mentions: 2, usableAnswers: 2, firstPlaces: 0, rankedAnswers: 0 },
      ] },
      ...['Herman Miller', 'Steelcase'].map(name => ({ name, values: [
        { mentions: 1, usableAnswers: 2, firstPlaces: 1, rankedAnswers: 1 },
        { mentions: 0, usableAnswers: 2, firstPlaces: 0, rankedAnswers: 0 },
      ] })),
    ],
  });
});

test('history flags changed prompt text and a changed assistant even when counts are equal', () => {
  const previous = { prompts, responses: [reply('Gemini')], mentions: [mention('Gemini', 'Branch', 1)] };
  const current = {
    prompts: [{ prompt_number: 3, prompt_text: 'Compare other brands.' }],
    responses: [reply('Claude')],
    mentions: [mention('Claude', 'Branch', 1)],
  };
  const result = compareTrackerSnapshots(previous, current);
  assert.equal(result.promptsChanged, true);
  assert.equal(result.coverageChanged, true);
  assert.equal(compareTrackerSnapshots(previous, { ...current, responses: [] }), null);
});
