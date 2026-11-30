import React, {useEffect, useMemo, useRef, useState} from 'react';
import useMusicLocale from './musicLocale';
import RecordingLinks from './RecordingLinks';
import styles from './VinylPlayer.module.css';

const mp3 = '/audio/heal-my-love.mp3';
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

function mediaDuration(media) {
  return Number.isFinite(media.duration) && media.duration > 0 ? media.duration : 0;
}

export default function VinylPlayer() {
  const {locale, t} = useMusicLocale();
  const title = t('homeTrackTitle');
  const audio = useRef(null);
  const [enhanced, setEnhanced] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [failed, setFailed] = useState(false);
  const units = useMemo(() => ({
    minutes: new Intl.NumberFormat(locale, {style: 'unit', unit: 'minute', unitDisplay: 'long'}),
    seconds: new Intl.NumberFormat(locale, {style: 'unit', unit: 'second', unitDisplay: 'long'}),
  }), [locale]);

  useEffect(() => {
    // The server-rendered audio element may have loaded or started before hydration.
    const media = audio.current;
    setDuration(mediaDuration(media));
    setElapsed(media.currentTime);
    setPlaying(!media.paused && !media.ended);
    setFailed(Boolean(media.error));
    setEnhanced(true);
  }, []);

  const totalSeconds = duration > 0 ? Math.round(duration) : recordingSeconds;
  const elapsedSeconds = duration > 0 && elapsed >= duration ? totalSeconds : Math.floor(elapsed);
  const spokenTime = [elapsedSeconds >= 60 && units.minutes.format(Math.floor(elapsedSeconds / 60)),
    units.seconds.format(elapsedSeconds % 60)].filter(Boolean).join(', ');

  async function togglePlayback() {
    const media = audio.current;
    if (!media.paused) {
      media.pause();
      return;
    }
    try {
      setFailed(false);
      await media.play();
    } catch (error) {
      if (error.name !== 'AbortError') setFailed(true);
    }
  }

  return <div className={styles.player} role="group" aria-label={title}>
    {enhanced && <button type="button" className={styles.toggle} onClick={togglePlayback}
      aria-label={t(playing ? 'pauseRecording' : 'playRecording', {title})}>
      <span className={styles.disc} data-playing={playing} aria-hidden="true">
        <img src="/images/releases/pachamama.webp" alt="" width="48" height="48" />
      </span>
      <span className={styles.control} data-playing={playing} aria-hidden="true" />
    </button>}
    <div className={styles.track}>
      <details className={styles.services}>
        <summary aria-label={t('moreServices', {title})}><strong>{title}</strong></summary>
        <RecordingLinks title={title} links={links} />
      </details>
      {enhanced && <div className={styles.progress}>
        <input aria-label={t('seekRecording')} aria-valuetext={spokenTime}
          type="range" min="0" max={totalSeconds} step="1" value={Math.min(elapsedSeconds, totalSeconds)} disabled={!duration || failed}
          onChange={event => {
            const seconds = Number(event.currentTarget.value);
            const next = seconds === totalSeconds ? duration : Math.min(seconds, duration);
            audio.current.currentTime = next;
            setElapsed(next);
          }} />
        <span>{clockTime(elapsedSeconds)} / {clockTime(totalSeconds)}</span>
      </div>}
      <audio ref={audio} src={mp3} controls={!enhanced} preload="metadata" aria-label={title}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={event => {setElapsed(mediaDuration(event.currentTarget) || event.currentTarget.currentTime); setPlaying(false);}}
        onError={() => {setPlaying(false); setFailed(true);}}
        onLoadedMetadata={event => setDuration(mediaDuration(event.currentTarget))}
        onDurationChange={event => setDuration(mediaDuration(event.currentTarget))}
        onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)}>
        <a href={mp3}>MP3 · {title}</a>
      </audio>
      <div role="status">{failed && <a className={styles.fallback} href={mp3}>{t('openMp3')}</a>}</div>
    </div>
  </div>;
}
