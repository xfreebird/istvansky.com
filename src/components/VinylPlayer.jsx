import React, {useEffect, useMemo, useRef, useState} from 'react';
import useMusicLocale from './musicLocale';
import ListeningOptions from './ListeningOptions';
import {RecordButton, recordingUrl, useRecordingPlayback} from './RecordingPlayback';
import styles from './VinylPlayer.module.css';

const links = {
  bandcamp: 'https://istvansky.bandcamp.com/track/gyogyulj-gyere-gyere',
  spotify: 'https://open.spotify.com/track/7cuQxC18wA8zPzg7jyhKvp',
  appleMusic: 'https://music.apple.com/us/album/gyogyulj-gyere-gyere/1823297847?i=1823298096',
  deezer: 'https://www.deezer.com/track/3432290181',
  youtubeMusic: 'https://music.youtube.com/watch?v=PO7qMr7wGuE',
  amazonMusic: 'https://music.amazon.com/tracks/B0FFN17SL1',
  tidal: 'https://tidal.com/track/444427188',
  qobuz: 'https://open.qobuz.com/track/343354745',
};
// iOS can defer loading metadata until the listener presses Play.
const recordingSeconds = 317;

function clockTime(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

export default function VinylPlayer() {
  const {locale, t} = useMusicLocale();
  const title = t('homeTrackTitle');
  const {audio, playing, failed, togglePlayback, setInlineVisible} = useRecordingPlayback();
  const inline = useRef(null);
  const [duration, setDuration] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const units = useMemo(() => ({
    minutes: new Intl.NumberFormat(locale, {style: 'unit', unit: 'minute', unitDisplay: 'long'}),
    seconds: new Intl.NumberFormat(locale, {style: 'unit', unit: 'second', unitDisplay: 'long'}),
  }), [locale]);

  useEffect(() => {
    const element = inline.current;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => setInlineVisible(entry.isIntersecting));
    observer.observe(element);
    return () => {
      observer.disconnect();
      setInlineVisible(false);
    };
  }, [setInlineVisible]);

  useEffect(() => {
    if (!audio) return;
    function syncProgress() {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setElapsed(audio.currentTime);
    }
    syncProgress();
    audio.addEventListener('timeupdate', syncProgress);
    audio.addEventListener('durationchange', syncProgress);
    return () => {
      audio.removeEventListener('timeupdate', syncProgress);
      audio.removeEventListener('durationchange', syncProgress);
    };
  }, [audio]);

  const totalSeconds = duration > 0 ? Math.round(duration) : recordingSeconds;
  const elapsedSeconds = duration > 0 && elapsed >= duration ? totalSeconds : Math.floor(elapsed);
  const spokenTime = [elapsedSeconds >= 60 && units.minutes.format(Math.floor(elapsedSeconds / 60)),
    units.seconds.format(elapsedSeconds % 60)].filter(Boolean).join(', ');

  return <div ref={inline} className={styles.player} role="group" aria-label={title}>
    {audio && <RecordButton playing={playing} onClick={togglePlayback} />}
    <div className={styles.track}>
      <ListeningOptions title={title} links={links} className={styles.services} showTitle />
      {audio && <div className={styles.progress}>
        <input aria-label={t('seekRecording')} aria-valuetext={spokenTime}
          type="range" min="0" max={totalSeconds} step="1" value={Math.min(elapsedSeconds, totalSeconds)} disabled={!duration || failed}
          onChange={event => {
            const seconds = Number(event.currentTarget.value);
            const next = seconds === totalSeconds ? duration : Math.min(seconds, duration);
            audio.currentTime = next;
            setElapsed(next);
          }} />
        <span dir="ltr">{clockTime(elapsedSeconds)} / {clockTime(totalSeconds)}</span>
      </div>}
      <noscript>
        <audio src={recordingUrl} controls preload="metadata" aria-label={title} />
      </noscript>
      <div role="status">{(!audio || failed) && <a className={styles.fallback} href={recordingUrl}>{t('openMp3')}</a>}</div>
    </div>
  </div>;
}
