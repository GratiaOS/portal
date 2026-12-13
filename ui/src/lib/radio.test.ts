import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AHEAD_MIN_S, SEEK_REST_MS, BAND, DRIFT_MAX_S, DRIFT_SEEK_S, DRIFT_SETTLED_S, NUDGE, SEEK_COST_MAX_MS, TAPE_URL, driftFrom, isAnotherTape, isDue, seekCostOf, seekTargetAt, steerFor, tapeAddress, tapePositionAt } from './radio.ts';

const near = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} is not ${b}`);

test('the clock: the tape is where the epoch says, round and round', () => {
  near(tapePositionAt(0, 100), 0);
  near(tapePositionAt(25_000, 100), 25);
  near(tapePositionAt(100_000, 100), 0);
  near(tapePositionAt(1_700_000_000_000 + 30_500, 100), tapePositionAt(1_700_000_000_000 + 30_500 + 100_000 * 7, 100));
  assert.ok(tapePositionAt(1_700_000_012_345, 61.5) < 61.5);
});

test('the clock: no length, no position; a time before the epoch still lands inside the tape', () => {
  assert.equal(tapePositionAt(123_456, 0), 0);
  assert.equal(tapePositionAt(123_456, NaN), 0);
  assert.equal(tapePositionAt(123_456, Infinity), 0);
  const p = tapePositionAt(-30_000, 100);
  assert.ok(p >= 0 && p < 100);
  near(p, 70);
});

test('drift: the shortest way round, positive when the tape is behind', () => {
  near(driftFrom(50_000, 49, 100), 1);
  near(driftFrom(50_000, 52, 100), -2);
  near(driftFrom(1_000, 99, 100), 2); // the clock just came round, the tape has not
  near(driftFrom(99_000, 1, 100), -2); // the tape came round, the clock has not
  assert.equal(driftFrom(50_000, 10, 0), 0);
});

test('steering: inside the tolerance nothing is done; past it the tape is sped up or slowed, the right way; only a far one is a seek', () => {
  assert.deepEqual(steerFor(0, false), { rate: 1, seek: false });
  assert.deepEqual(steerFor(DRIFT_MAX_S, false), { rate: 1, seek: false });
  assert.deepEqual(steerFor(-DRIFT_MAX_S, false), { rate: 1, seek: false });
  assert.deepEqual(steerFor(DRIFT_MAX_S + 0.1, false), { rate: 1 + NUDGE, seek: false }); // behind: faster
  assert.deepEqual(steerFor(-DRIFT_MAX_S - 0.1, false), { rate: 1 - NUDGE, seek: false }); // ahead: slower
  assert.deepEqual(steerFor(DRIFT_SEEK_S, false), { rate: 1 + NUDGE, seek: false });
  assert.deepEqual(steerFor(DRIFT_SEEK_S + 0.01, false), { rate: 1, seek: true });
  assert.deepEqual(steerFor(-DRIFT_SEEK_S - 0.01, true), { rate: 1, seek: true });
  // across the seam of the tape, 0.2 s apart is the same second; 1.5 s apart is steered
  assert.deepEqual(steerFor(driftFrom(100, 99.9, 100), false), { rate: 1, seek: false });
  assert.deepEqual(steerFor(driftFrom(1_000, 99.5, 100), false), { rate: 1 + NUDGE, seek: false });
  assert.deepEqual(steerFor(driftFrom(50_000, 10, NaN), false), { rate: 1, seek: false }); // length not known: nothing to steer
});

test('steering: a tape being steered is let go at the settled edge, not at the one it was caught at', () => {
  assert.deepEqual(steerFor(0.2, true), { rate: 1 + NUDGE, seek: false }); // still steering: 0.2 is above the settled edge
  assert.deepEqual(steerFor(DRIFT_SETTLED_S, true), { rate: 1, seek: false });
  assert.deepEqual(steerFor(0.2, false), { rate: 1, seek: false }); // not steering: 0.2 is inside the tolerance
  assert.deepEqual(steerFor(-0.2, true), { rate: 1 - NUDGE, seek: false });
  assert.deepEqual(steerFor(-DRIFT_SETTLED_S, true), { rate: 1, seek: false });
});

test('steering: a tape that is behind is not sped up while little is loaded ahead, but one that is ahead is always slowed', () => {
  assert.deepEqual(steerFor(0.8, false, 1), { rate: 1, seek: false }); // thin buffer: wait for it to fill
  assert.deepEqual(steerFor(0.8, true, AHEAD_MIN_S - 0.01), { rate: 1, seek: false }); // already steering: back to normal speed
  assert.deepEqual(steerFor(0.8, false, AHEAD_MIN_S), { rate: 1 + NUDGE, seek: false });
  assert.deepEqual(steerFor(-0.8, false, 0), { rate: 1 - NUDGE, seek: false });
  assert.deepEqual(steerFor(DRIFT_SEEK_S + 1, false, 0), { rate: 1, seek: true }); // far: a seek, whatever is loaded
});

// the pace of `timeupdate`, simulated: the clock goes on, and the tape with it at its rate
const run = (behind: number, steps: number) => {
  const length = 3042;
  let now = 1_794_666_000_000;
  let position = tapePositionAt(now, length) - behind;
  let rate = 1;
  let seeks = 0;
  for (let i = 0; i < steps; i += 1) {
    const s = steerFor(driftFrom(now, position, length), rate !== 1);
    if (s.seek) {
      seeks += 1;
      position = tapePositionAt(now, length);
    }
    rate = s.rate;
    now += 250;
    position += 0.25 * rate;
  }
  return { seeks, rate, drift: driftFrom(now, position, length) };
};

test('steering closes the startup delay that used to cut the sound at 30 s, without a seek, and settles', () => {
  const r = run(0.45, 600);
  assert.equal(r.seeks, 0);
  assert.equal(r.rate, 1);
  assert.ok(Math.abs(r.drift) <= DRIFT_SETTLED_S + 1e-9);
});

test('a tape ahead of the clock is slowed into it without a seek', () => {
  const r = run(-0.6, 600);
  assert.equal(r.seeks, 0);
  assert.equal(r.rate, 1);
  assert.ok(Math.abs(r.drift) <= DRIFT_SETTLED_S + 1e-9);
});

test('a tape that stalled for a while is put back on the clock once, and then left alone', () => {
  const r = run(12, 120);
  assert.equal(r.seeks, 1);
  assert.equal(r.rate, 1);
});

test('just after a seek a far drift is steered by speed, not sought again; once the rest is over it is a seek', () => {
  assert.deepEqual(steerFor(DRIFT_SEEK_S + 2, false, Number.POSITIVE_INFINITY, false), { rate: 1 + NUDGE, seek: false });
  assert.deepEqual(steerFor(-DRIFT_SEEK_S - 2, false, Number.POSITIVE_INFINITY, false), { rate: 1 - NUDGE, seek: false });
  assert.deepEqual(steerFor(DRIFT_SEEK_S + 2, false, 0, false), { rate: 1, seek: false }); // thin buffer: still no gap
  assert.deepEqual(steerFor(DRIFT_SEEK_S + 2, false, Number.POSITIVE_INFINITY, true), { rate: 1, seek: true });
  assert.ok(SEEK_REST_MS > 0);
});

test('a seek lands where the clock will be when it is heard: its cost is added, capped, and never negative', () => {
  assert.equal(seekTargetAt(50_000, 0, 100), 50);
  near(seekTargetAt(50_000, 2_000, 100), 52);
  near(seekTargetAt(50_000, 60_000, 100), 50 + SEEK_COST_MAX_MS / 1000); // a long stall is not counted past the cap
  assert.equal(seekTargetAt(50_000, -5_000, 100), 50);
  near(seekTargetAt(98_000, 4_000, 100), 2); // across the seam it still lands inside the tape
  assert.equal(seekTargetAt(50_000, 1_000, NaN), 0); // length not known: nothing to land on
  assert.equal(seekCostOf(10_000, 11_800), 1_800);
  assert.equal(seekCostOf(10_000, 90_000), SEEK_COST_MAX_MS);
  assert.equal(seekCostOf(10_000, 5_000), 0); // the clock was set back
});

test('a new address on every load, on the band and nowhere else', () => {
  assert.equal(TAPE_URL, `${BAND}/tape`);
  assert.equal(BAND, 'https://amigo-fm.gratia.workers.dev');
  const a = tapeAddress(1_700_000_000_000);
  const b = tapeAddress(1_700_000_000_001);
  assert.notEqual(a, b);
  assert.ok(a.startsWith(`${TAPE_URL}?`));
  assert.equal(new URL(a).origin, BAND);
});

test('a listen, or a re-join, is due once the time has gone by, and never put off for ever by a clock that was set back', () => {
  assert.equal(isDue(1_000 + 299_999, 1_000, 300_000), false);
  assert.equal(isDue(1_000 + 300_000, 1_000, 300_000), true);
  assert.equal(isDue(1_001, 1_000, 0), true);
  assert.equal(isDue(500, 1_000, 300_000), true); // the clock went back
});

test('another tape is one whose length is not the one playing; no length is no answer', () => {
  assert.equal(isAnotherTape(3042.81, 3042.81), false);
  assert.equal(isAnotherTape(3042.81, 3042.83), false); // the same tape, read twice
  assert.equal(isAnotherTape(3042.81, 5400.2), true);
  assert.equal(isAnotherTape(3042.81, NaN), false);
  assert.equal(isAnotherTape(Infinity, 3042.81), false);
  assert.equal(isAnotherTape(0, 3042.81), false);
});
