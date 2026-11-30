import React, {useState} from 'react';
import PlatformLink from './PlatformLink';
import useMusicLocale from './musicLocale';

export function videoId(href) {
  if (!href) return null;
  try {
    const url = new URL(href);
    let id;
    if (['youtube.com', 'www.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
      id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/embed\/([^/]+)/)?.[1];
    } else if (url.hostname === 'youtu.be') id = url.pathname.slice(1);
    return /^[\w-]{11}$/.test(id || '') ? id : null;
  } catch { return null; }
}

export default function Film({
  id,
  title,
  poster = id === 'l8Xc2amoUz8' ? '/films/l8Xc2amoUz8-wide.webp' : '/films/' + id + '.jpg',
  start = 0,
  alwaysShowWatchLink = false,
  editorial = false,
}) {
  const {t} = useMusicLocale();
  const [playingId, setPlayingId] = useState(null);
  const [failedPoster, setFailedPoster] = useState(null);
  const playing = playingId === id;
  const hasPoster = poster && failedPoster !== poster;
  const action = t(hasPoster ? 'playFilm' : 'watchFilm', {title});
  const watch = 'https://www.youtube.com/watch?v=' + id + (start ? '&t=' + start + 's' : '');
  const embed = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1' + (start ? '&start=' + start : '');
  return (
    <figure className={editorial ? 'archive-film editorial-film' : 'archive-film'}>
      {playing ? <iframe className="film-frame" src={embed} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> :
        <a className={'film-link' + (hasPoster ? ' with-poster' : '')} href={watch} aria-label={action}
          onClick={event => {
            if (!hasPoster || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setPlayingId(id);
          }}>
          {hasPoster && <img loading="lazy" src={poster} alt="" width="1280" height="720" onError={() => setFailedPoster(poster)} />}
          {editorial && hasPoster ? <i className="film-play" aria-hidden="true" /> :
            <span>{action}</span>}
        </a>}
      {(playing || alwaysShowWatchLink) && <figcaption><PlatformLink platform="youtube" href={watch} action="watchOn" /></figcaption>}
    </figure>
  );
}
