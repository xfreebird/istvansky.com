import React, {useState} from 'react';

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

export default function Film({id, title, poster, start = 0, alwaysShowWatchLink = false}) {
  const [playing, setPlaying] = useState(false);
  const watch = 'https://www.youtube.com/watch?v=' + id + (start ? '&t=' + start + 's' : '');
  const embed = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1' + (start ? '&start=' + start : '');
  return (
    <figure className="archive-film">
      {playing ? <iframe className="film-frame" src={embed} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> :
        <a className={'film-link' + (poster ? ' with-poster' : '')} href={watch}
          onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setPlaying(true);
          }}>
          {poster && <img loading="lazy" src={poster} alt="" width="1280" height="720" />}
          <span>Play {title}</span>
        </a>}
      {(playing || alwaysShowWatchLink) && <figcaption><a href={watch}>Watch on YouTube</a></figcaption>}
    </figure>
  );
}
