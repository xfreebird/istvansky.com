import React, {createContext, useContext, useEffect, useState} from 'react';
import useMusicLocale from './musicLocale';
import styles from './VinylPlayer.module.css';

export const recordingUrl = '/audio/heal-my-love.mp3';
const sessionKey = 'istvan-sky:heal-my-love';
const PlaybackContext = createContext(null);

export function useRecordingPlayback() {
  return useContext(PlaybackContext);
}

export function RecordButton({playing, onClick, floating = false}) {
  const {t} = useMusicLocale();
  const label = t(playing ? 'pauseRecording' : 'playRecording', {title: t('homeTrackTitle')});
  return <button type="button" className={styles.toggle} onClick={onClick}
    aria-label={label} title={floating ? label : undefined}>
    <span className={styles.disc} data-playing={playing} aria-hidden="true">
      <img src="/images/releases/pachamama.webp" alt="" width="48" height="48" />
    </span>
    <span className={styles.control} data-playing={playing} aria-hidden="true" />
  </button>;
}

export default function RecordingPlayback({children}) {
  const {t} = useMusicLocale();
  const [audio, setAudio] = useState(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [inlineVisible, setInlineVisible] = useState(false);

  useEffect(() => {
    if (!audio) return;
    // Language switches and reloads create a new document. Ordinary page links keep this audio element.
    function restore(event) {
      if (event && !event.persisted) return;
      let saved;
      try {
        saved = JSON.parse(sessionStorage.getItem(sessionKey));
        sessionStorage.removeItem(sessionKey);
      } catch {
        return;
      }
      if (!saved || !Number.isFinite(saved.position) || saved.position < 0) {
        if (event?.persisted) {
          // The recording may have finished in the document we just left.
          audio.pause();
          audio.currentTime = 0;
          setStarted(false);
        }
        return;
      }
      setStarted(true);
      audio.currentTime = saved.position;
      if (saved.playing) {
        audio.play().catch(error => {
          // A new document may require another tap to resume.
          if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') setFailed(true);
        });
      } else {
        audio.pause();
      }
    }
    restore();
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, [audio]);

  useEffect(() => {
    if (!audio) return;
    function save() {
      try {
        if (started && !audio.ended && !audio.error) {
          sessionStorage.setItem(sessionKey, JSON.stringify({position: audio.currentTime, playing: !audio.paused}));
        } else {
          sessionStorage.removeItem(sessionKey);
        }
      } catch { /* Playback within this document still works without storage. */ }
    }
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, [audio, started]);

  async function togglePlayback() {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try {
      setFailed(false);
      if (audio.error) audio.load();
      await audio.play();
    } catch (error) {
      if (error.name !== 'AbortError') setFailed(true);
    }
  }

  return <PlaybackContext.Provider value={{audio, playing, failed, togglePlayback, setInlineVisible}}>
    {children}
    <audio ref={setAudio} src={recordingUrl} preload={inlineVisible || started ? 'metadata' : 'none'}
      onPlay={() => {setStarted(true); setPlaying(true); setFailed(false);}}
      onPause={() => setPlaying(false)}
      onEnded={() => {setPlaying(false); setStarted(false);}}
      onError={() => {setPlaying(false); setFailed(true);}} />
    {started && !inlineVisible && <div className={styles.floating}>
      <RecordButton playing={playing} onClick={togglePlayback} floating />
      {failed && <a href={recordingUrl}>{t('openMp3')}</a>}
    </div>}
  </PlaybackContext.Provider>;
}
