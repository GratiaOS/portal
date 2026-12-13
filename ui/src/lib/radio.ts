/**
 * 🗿 trace
 * Name from:  `steerFor` of the radio at /fm of Amigo FM: how the tape is kept on the clock.
 * Path:       apps/amigo-web/app/lib/fm.ts ＠ 075d8ee9 (`steerFor` and its constants), apps/amigo-web/app/fm/page.tsx ＠ 075d8ee9 (`steer`, the cost of a seek), in the private monorepo GratiaOS/gratiaos
 * Same idea:  a drift up to 0.35 s is left alone; past it the tape plays 4% faster or slower until it is within 0.1 s; only past 3 s is it a seek,
 *             and never while the tape is buffering; a tape that is behind is not sped up with less than 3 s loaded; a seek lands where the clock
 *             will be once it is heard. The numbers are the same, so that the two radios keep the same second.
 * Different:  the pure parts (`steerFor`, `seekTargetAt`, `seekCostOf`) are the Portal's own, with the seek's cost capped in one place; the element
 *             and its events are in `useRadio.ts`, which has no breath, no loudness and no Web Audio.
 * Not copied: written new for Room (MPL-2.0).
 */
// 🍄 The clock of the radio in Parking: a tape that plays round and round, counted from the epoch, so whoever presses the mushroom joins at the
// second everyone else is hearing. Nothing is asked of the band but the tape itself, and nothing is sent to anyone: the portal never says who
// listens. This file is only arithmetic and addresses; the element that plays is in `useRadio.ts`.

/** The band: one tape, public, answering any origin, gone after 24 hours (404 when there is none). The page's policy lets media come from here and nowhere else. */
export const BAND = 'https://amigo-fm.gratia.workers.dev';
export const TAPE_URL = `${BAND}/tape`;

/** How far off the clock a tape may be before it is steered back, in seconds. Inside it nothing is done. */
export const DRIFT_MAX_S = 0.35;
/** Once it is being steered back it is let go at this: so it does not hunt round the edge of the tolerance. */
export const DRIFT_SETTLED_S = 0.1;
/** Past this the tape is too far to catch up by speed (the page was away, or the connection stalled): it is put back on the clock with one seek. */
export const DRIFT_SEEK_S = 3;
/** How much faster or slower a tape plays while it is steered back: 4% closes half a second in about twelve, and the pitch is kept. */
export const NUDGE = 0.04;
/** A tape that is behind is only sped up while at least this many seconds of it are loaded ahead of the playhead. */
export const AHEAD_MIN_S = 3;
/** The longest a seek is counted to have cost, in ms: the next one lands that far ahead of the clock, and no further. */
export const SEEK_COST_MAX_MS = 5_000;
/** After a seek is heard, no other is made for this long (ms): a connection slower than the cost cap lets would otherwise seek again and again, each a gap. Meanwhile it is steered by speed. */
export const SEEK_REST_MS = 10_000;
/** Between loops (a long tape comes round once an hour or more), every this long the band is looked at (`useRadio.ts`). The clock is kept by `steerFor`, on every `timeupdate`. */
export const RESYNC_EVERY_MS = 30_000;
/** And every this long, and when the page is back in front, the band is listened to once more (see `useRadio.ts`): is the tape still there, and is it the same one. */
export const LISTEN_EVERY_MS = 300_000;
export const BACK_LISTEN_MS = 15_000;
/** Two readings of the same tape's length are the same to within this, in seconds. */
const SAME_LENGTH_S = 0.05;

const turn = (now: number, cycleMs: number): number => (((now % cycleMs) + cycleMs) % cycleMs) / cycleMs;

/** Where the tape is at `now` (ms since the epoch), in seconds from its top; 0 when its length is not known. */
export function tapePositionAt(now: number, durationSeconds: number): number {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  return turn(now, durationSeconds * 1000) * durationSeconds;
}

/** How far a tape is from where the clock says it should be, in seconds, the shortest way round: positive when it is behind. */
export function driftFrom(now: number, position: number, durationSeconds: number): number {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  const half = durationSeconds / 2;
  let d = (tapePositionAt(now, durationSeconds) - position) % durationSeconds;
  if (d > half) d -= durationSeconds;
  if (d < -half) d += durationSeconds;
  return d;
}

/** Has `everyMs` gone by since `since`? A clock that was set back counts as due, so that a listen is never put off for ever. */
export function isDue(now: number, since: number, everyMs: number): boolean {
  return now < since || now - since >= everyMs;
}

/**
 * Is the tape on the band another one? The band says nothing of a tape but the tape itself, so another tape is one whose length is not the one
 * that is playing. (Two tapes of exactly the same length are the ones we cannot tell apart.) A length that is not known is no answer.
 */
export function isAnotherTape(playing: number, heard: number): boolean {
  if (![playing, heard].every((n) => Number.isFinite(n) && n > 0)) return false;
  return Math.abs(playing - heard) > SAME_LENGTH_S;
}

/**
 * What to do about a drift (`driftFrom`: positive when the tape is behind). A small one is closed by playing a little faster or slower, which
 * makes no gap; only a large one is a seek, and a seek is a gap. `steering` is whether the tape is already off its normal speed, so that the
 * edge it is let go at is not the one it was caught at. `ahead` is how many seconds are loaded in front of the playhead. When a seek was just made (`maySeek` false) a far drift is steered by speed like a near one, never sought again.
 */
export function steerFor(drift: number, steering: boolean, ahead = Number.POSITIVE_INFINITY, maySeek = true): { rate: number; seek: boolean } {
  const off = Math.abs(drift);
  if (off > DRIFT_SEEK_S && maySeek) return { rate: 1, seek: true };
  if (off <= (steering ? DRIFT_SETTLED_S : DRIFT_MAX_S)) return { rate: 1, seek: false };
  // Playing faster eats what is loaded ahead: with less than AHEAD_MIN_S of it the tape would run dry (a gap) before it caught up.
  // Playing slower is always safe.
  if (drift > 0 && ahead < AHEAD_MIN_S) return { rate: 1, seek: false };
  return { rate: drift > 0 ? 1 + NUDGE : 1 - NUDGE, seek: false };
}

/**
 * Where a seek made at `now` is to land: a seek is heard only once the sound at the new place has arrived, and on a slow connection that is
 * seconds, so it lands where the clock will be when the last one was heard (`costMs`, capped), and does not come back behind to seek again.
 */
export function seekTargetAt(now: number, costMs: number, durationSeconds: number): number {
  return tapePositionAt(now + Math.min(Math.max(costMs, 0), SEEK_COST_MAX_MS), durationSeconds);
}

/** What a seek that began at `from` cost, once it is heard at `now`, in ms; capped. A clock that was set back costs nothing. */
export function seekCostOf(from: number, now: number): number {
  return Math.min(SEEK_COST_MAX_MS, Math.max(0, now - from));
}

/**
 * A new address on every load: a browser keeps the bytes of an address for as long as the page lives, so a tape that was left since would never be
 * heard. The band ignores what follows the "?".
 */
export function tapeAddress(now: number): string {
  return `${TAPE_URL}?${now.toString(36)}`;
}
