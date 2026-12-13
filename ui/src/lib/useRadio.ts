// 🍄 The radio of Parking, as a hook: a native `<audio>` that plays the band's tape on the clock (lib/radio.ts), so a phone keeps it going with the
// screen off (Media Session, no Web Audio). It starts only from the press of the mushroom, never by itself. Nothing is sent to anyone and nothing is
// kept: not that someone listened, not for how long. The element is made on the press and let go of when it is switched off, or when the page goes.
import { useCallback, useEffect, useRef, useState } from 'react';
import { BACK_LISTEN_MS, LISTEN_EVERY_MS, RESYNC_EVERY_MS, isAnotherTape, isDue, SEEK_REST_MS, seekCostOf, seekTargetAt, steerFor, driftFrom, tapeAddress } from './radio.ts';

/** `off` (the tape is not playing), `tuning` (waiting for the first sound), `on`, or `silent` (no tape on the band, or it could not be heard). */
export type RadioState = 'off' | 'tuning' | 'on' | 'silent';

/** What the lock screen of a phone says of it: a name, and nothing of what is playing. */
const MEDIA_TITLE = 'Amigo FM';

/** How many seconds of the tape are loaded in front of the playhead. */
const loadedAhead = (tape: HTMLAudioElement): number => {
  const at = tape.currentTime;
  for (let i = 0; i < tape.buffered.length; i += 1) {
    if (tape.buffered.start(i) <= at && at <= tape.buffered.end(i)) return tape.buffered.end(i) - at;
  }
  return 0;
};

const session = (): MediaSession | undefined => (typeof navigator !== 'undefined' && 'mediaSession' in navigator ? navigator.mediaSession : undefined);

export function useRadio(): { state: RadioState; toggle: () => void } {
  const [state, setState] = useState<RadioState>('off');
  const tapeRef = useRef<HTMLAudioElement | null>(null);
  // Between loops: the timer that keeps the tape on the clock, and what the page asks when it is back in front (see `turnOn`).
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const checkRef = useRef<((within: number) => void) | null>(null);
  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) clearInterval(timerRef.current);
    timerRef.current = null;
    checkRef.current = null;
  }, []);

  const turnOff = useCallback(() => {
    stopTimer();
    const tape = tapeRef.current;
    tapeRef.current = null;
    if (tape) {
      tape.pause();
      tape.removeAttribute('src');
      tape.load();
    }
    const media = session();
    if (media) {
      media.metadata = null;
      media.playbackState = 'none';
    }
    setState('off');
  }, [stopTimer]);

  const turnOn = useCallback(() => {
    if (tapeRef.current) return;
    const tape = new Audio();
    tape.preload = 'auto';
    tape.loop = true; // native; `steer` keeps it on the clock
    tape.setAttribute('playsinline', '');
    tapeRef.current = tape;
    setState('tuning');

    // events of an element that was already let go of are not ours any more
    const mine = (then: () => void) => () => {
      if (tapeRef.current === tape && tape.getAttribute('src')) then();
    };

    // when the last seek began (0 when none is under way) and how long the last one took to be heard: the next lands that far ahead
    let seekFrom = 0;
    let seekCost = 0;
    let seekedAt = 0; // when the last seek was heard
    const seekToClock = () => {
      const now = Date.now();
      seekFrom = now;
      tape.currentTime = seekTargetAt(now, seekCost, tape.duration);
    };

    // The tape is kept on the clock here, on every `timeupdate`. A seek is a gap in the sound, so a small drift (the sound starts a few tenths
    // after the clock was read) is closed by speed, and only a far one (the page was away, the connection stalled) by one seek. Nothing is done
    // while the tape is buffering or seeking: it has no sound to move, and a seek there would be a second gap on top of the first.
    const steer = () => {
      if (tape.paused || tape.seeking || tape.readyState < HTMLMediaElement.HAVE_FUTURE_DATA || !tape.getAttribute('src')) return;
      const { rate, seek } = steerFor(driftFrom(Date.now(), tape.currentTime, tape.duration), tape.playbackRate !== 1, loadedAhead(tape), isDue(Date.now(), seekedAt, SEEK_REST_MS));
      if (seek) seekToClock();
      if (tape.playbackRate !== rate) tape.playbackRate = rate;
    };

    const tune = () => {
      tape.loop = true;
      tape.playbackRate = 1;
      tape.src = tapeAddress(Date.now()); // a new address on every load: the browser keeps the bytes of one
      void tape.play().catch(() => undefined);
    };

    // no tape (404), a tape that ran out, a band out of reach: silence, said quietly
    const goSilent = () => {
      stopTimer();
      tape.removeAttribute('src');
      tape.load();
      tapeRef.current = null;
      const media = session();
      if (media) {
        media.metadata = null;
        media.playbackState = 'none';
      }
      setState('silent');
    };

    // Between loops. A long tape comes round once an hour or more, and the band was looked at only then, so a tape that was left since went
    // unheard. Now, every RESYNC_EVERY_MS the band is considered (nothing is asked of it unless a listen is due), and every LISTEN_EVERY_MS, and
    // when the page is back in front, the band is listened to once more the way the portal may: a second
    // element, asked for the length only (`preload="metadata"`), the page's policy names the band for media and for nothing else. Another length
    // is another tape, picked up on the clock; a band that has none any more is silence.
    let looked = Date.now();
    let probing = false;
    const listen = (again = false) => {
      if (probing || tapeRef.current !== tape) return; // not while another is listening, nor for a radio that was switched off in the meantime
      probing = true;
      looked = Date.now();
      const probe = new Audio();
      const done = () => {
        probing = false;
        clearTimeout(giveUp);
        probe.removeAttribute('src');
        probe.load();
      };
      const giveUp = setTimeout(done, 30_000); // a band that does not answer is not an answer
      probe.preload = 'metadata';
      probe.addEventListener('loadedmetadata', () => {
        const another = tapeRef.current === tape && isAnotherTape(tape.duration, probe.duration);
        done();
        if (another) tune();
      });
      // An error does not say if the band has no tape or a tunnel is in the way: it is asked once more a little later, and only a second
      // error, with the network up, puts the radio to silence. (A radio that is playing is not stopped by a blip.)
      probe.addEventListener('error', () => {
        const mineStill = tapeRef.current === tape && !!tape.getAttribute('src');
        done();
        if (!mineStill) return;
        if (again && navigator.onLine !== false) goSilent();
        else if (!again) setTimeout(() => listen(true), 15_000);
      });
      probe.src = tapeAddress(Date.now());
    };
    const check = (within: number) => {
      if (tapeRef.current !== tape || tape.paused || !tape.getAttribute('src')) return;
      steer();
      if (isDue(Date.now(), looked, within)) listen();
    };
    checkRef.current = check;
    timerRef.current = setInterval(() => check(LISTEN_EVERY_MS), RESYNC_EVERY_MS);

    tape.addEventListener(
      'loadedmetadata',
      mine(() => {
        seekToClock();
        looked = Date.now();
      }),
    );
    // A tape that stops (it ran dry, or it was paused) goes back to its normal speed: it must not start again faster than it should with
    // little loaded, before `steer` has had a look (the next `timeupdate`).
    for (const stopped of ['waiting', 'pause']) {
      tape.addEventListener(
        stopped,
        mine(() => {
          if (tape.playbackRate !== 1) tape.playbackRate = 1;
        }),
      );
    }
    // A seek is over once the sound is there: that is what it cost.
    tape.addEventListener(
      'seeked',
      mine(() => {
        if (seekFrom) seekCost = seekCostOf(seekFrom, Date.now());
        seekFrom = 0;
        seekedAt = Date.now();
      }),
    );
    tape.addEventListener(
      'playing',
      mine(() => {
        setState('on');
        const media = session();
        if (media) {
          media.metadata = new MediaMetadata({ title: MEDIA_TITLE });
          media.playbackState = 'playing';
          try {
            media.setPositionState({ duration: Infinity, playbackRate: 1, position: 0 }); // a radio, not a record: the clock decides the second
          } catch {
            // not every browser takes a live position: the lock screen then shows its usual bar
          }
        }
      }),
    );
    tape.addEventListener(
      'timeupdate',
      mine(steer),
    );
    tape.addEventListener('error', mine(goSilent));
    // the tape loops by itself, so this should not come; if a browser ends it all the same, it is asked for again, on the clock
    tape.addEventListener('ended', mine(tune));
    tune();
  }, [stopTimer]);

  const toggle = useCallback(() => {
    if (tapeRef.current) turnOff();
    else turnOn(); // from `off`, and from `silent`: pressing again listens for the band once more
  }, [turnOff, turnOn]);

  // the lock screen and the headphones: Pause is the radio's off, Play is its on while it is still held (one switch, one meaning)
  const held = state !== 'off' && state !== 'silent';
  useEffect(() => {
    const media = session();
    if (!media || !held) return;
    media.setActionHandler('play', () => void tapeRef.current?.play().catch(() => undefined));
    media.setActionHandler('pause', turnOff);
    media.setActionHandler('stop', turnOff);
    return () => {
      media.setActionHandler('play', null);
      media.setActionHandler('pause', null);
      media.setActionHandler('stop', null);
    };
  }, [held, turnOff]);

  // a safety net for phones: a tape the system paused while the page was away plays again when the visitor comes back, on the clock, which kept going
  useEffect(() => {
    const back = () => {
      const tape = tapeRef.current;
      if (document.visibilityState !== 'visible' || !tape || !tape.getAttribute('src')) return;
      if (!tape.paused) return checkRef.current?.(BACK_LISTEN_MS); // it kept playing while away: the clock and the band kept going too
      void tape
        .play()
        .then(() => {
          checkRef.current?.(BACK_LISTEN_MS); // the band may have changed while the page was away
        })
        .catch(() => undefined);
    };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);

  // the page goes (the visit ends, the tab closes): the tape is put down
  useEffect(() => () => {
    stopTimer();
    const tape = tapeRef.current;
    tapeRef.current = null;
    if (tape) {
      tape.pause();
      tape.removeAttribute('src');
    }
  }, [stopTimer]);

  return { state, toggle };
}
