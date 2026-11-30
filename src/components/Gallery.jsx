import React, {useRef, useState} from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import archiveText from '@site/content/locale/archive-ui.json';
import galleryText from '@site/content/locale/gallery-text.json';
import photographs from '@site/content/gallery.json';
import PlatformLink from './PlatformLink';
import styles from './Reader.module.css';

export function photoAnchor(photo) {
  return 'photo-' + photo.thumbnail.split('/').pop().replace(/\.webp$/, '');
}

export default function Gallery() {
  const {i18n: {currentLocale, localeConfigs}} = useDocusaurusContext();
  const {collectAnchor} = useBrokenLinks();
  const copy = archiveText[currentLocale];
  const photos = photographs.map(photo => {
    const anchor = photoAnchor(photo);
    collectAnchor(anchor);
    return {...photo, ...galleryText[photo.thumbnail]?.[currentLocale], anchor};
  });
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const origin = useRef(null);
  const [selected, setSelected] = useState(null);
  const current = photos[selected];

  function openPhoto(event, index) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (!dialog.current?.showModal) return;
    event.preventDefault();
    origin.current = event.currentTarget;
    setSelected(index);
    dialog.current.showModal();
    closeButton.current.focus();
  }

  function move(step) {
    setSelected(index => (index + step + photographs.length) % photographs.length);
  }

  return (
    <>
      <ul className={styles.grid} aria-label={copy.gallery}>
        {photos.map((photo, index) => (
          <li key={photo.src} id={photo.anchor}>
            <a href={photo.src} onClick={event => openPhoto(event, index)} aria-haspopup="dialog">
              <img src={photo.thumbnail} alt={photo.alt} width={photo.width} height={photo.height}
                decoding="async" loading={index < 3 ? 'eager' : 'lazy'} />
            </a>
          </li>
        ))}
      </ul>
      <section className={styles.morePhotos} aria-labelledby="more-photos-heading">
        <h2 id="more-photos-heading">{copy.morePhotos}</h2>
        <ul className={styles.photoLinks}>
          <li><PlatformLink platform="instagram" label={copy.instagramPhotos} /></li>
          <li><PlatformLink platform="facebook" href="https://www.facebook.com/istvan.sky.3/photos_albums/" label={copy.facebookAlbums} /></li>
        </ul>
      </section>
      <dialog ref={dialog} className={styles.viewer} aria-label={copy.viewer}
        onClose={() => {
          setSelected(null);
          origin.current?.focus();
        }}
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          const nextKey = localeConfigs[currentLocale].direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
          move(event.key === nextKey ? 1 : -1);
        }}>
        <div className={styles.viewerBar}>
          <span aria-live="polite" aria-atomic="true">
            {current && copy.position.replace('{current}', selected + 1).replace('{total}', photos.length)}
          </span>
          <button ref={closeButton} type="button" onClick={() => dialog.current.close()}>{copy.close}</button>
        </div>
        {current && (
          <figure className={styles.enlargement}>
            <img src={current.src} alt={current.alt} width={current.width} height={current.height} />
            {current.caption && <figcaption>{current.caption}</figcaption>}
          </figure>
        )}
        <div className={styles.viewerBar}>
          <button type="button" onClick={() => move(-1)}>{copy.previous}</button>
          <button type="button" onClick={() => move(1)}>{copy.next}</button>
        </div>
      </dialog>
    </>
  );
}
