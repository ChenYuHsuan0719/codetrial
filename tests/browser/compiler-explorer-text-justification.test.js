import assert from "node:assert/strict";
import { test } from "node:test";
import { assertSolves, rejectingLabels } from "./compiler-explorer-fixture.js";

const problem = "text-justification";

// Every program here packs the lines the same way. `gap(s, g, k)` is the width
// of gap k on a stretched line whose g gaps share s spaces.
const layout = (gap) => (words, lineWidth) => {
  const lines = [];
  for (let i = 0; i < words.length;) {
    let end = i + 1;
    let letters = words[i].length;
    while (
      end < words.length &&
      letters + words[end].length + (end - i) <= lineWidth
    )
      letters += words[end++].length;
    const line = words.slice(i, end);
    const gaps = line.length - 1;
    const spaces = lineWidth - letters;
    lines.push(
      end === words.length || gaps === 0
        ? line.join(" ").padEnd(lineWidth)
        : line
            .map((word, k) =>
              k < gaps ? word + " ".repeat(gap(spaces, gaps, k)) : word,
            )
            .join(""),
    );
    i = end;
  }
  return lines;
};

// Gives every gap but the last `width` spaces and the last one what is left.
const lastTakesRest = (width) => (s, g, k) =>
  k < g - 1 ? width(s / g) : Math.max(0, s - width(s / g) * (g - 1));

test("text-justification cases reject spare spaces in the wrong gaps", () => {
  for (const [name, gap] of [
    [
      "all spare spaces in the first gap",
      (s, g, k) => Math.floor(s / g) + (k === 0 ? s % g : 0),
    ],
    [
      "at most one spare space placed",
      (s, g, k) => Math.floor(s / g) + (k === 0 && s % g ? 1 : 0),
    ],
    ["gaps rounded up", lastTakesRest(Math.ceil)],
    ["gaps rounded to nearest", lastTakesRest(Math.round)],
  ])
    assert.deepEqual(
      rejectingLabels(problem, layout(gap)),
      ["two spare spaces over four gaps"],
      `the cases that reject "${name}"`,
    );
});

test("text-justification cases accept spare spaces over the leftmost gaps", () => {
  const dealt = (s, g, k) => {
    const widths = Array(g).fill(0);
    for (let space = 0; space < s; space++) widths[space % g]++;
    return widths[k];
  };
  for (const [name, gap] of [
    [
      "remainder to the left",
      (s, g, k) => Math.floor(s / g) + (k < s % g ? 1 : 0),
    ],
    ["spaces dealt one at a time", dealt],
  ])
    assertSolves(
      problem,
      layout(gap),
      (caseLabel) => `${name} must pass "${caseLabel}"`,
    );
});
