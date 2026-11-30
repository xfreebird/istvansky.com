import React, {useRef, useState} from 'react';
import {useBaseUrlUtils} from '@docusaurus/useBaseUrl';
import photographs from '@site/content/gallery.json';
import styles from './Reader.module.css';

export default function Gallery() {
  const {withBaseUrl} = useBaseUrlUtils();
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const origin = useRef(null);
  const [selected, setSelected] = useState(null);
  const current = photographs[selected];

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
      <ul className={styles.grid} aria-label="Photographs from István’s archive">
        {photographs.map((photo, index) => (
          <li key={photo.src}>
            <a href={withBaseUrl(photo.src)} onClick={event => openPhoto(event, index)} aria-haspopup="dialog">
              <img src={withBaseUrl(photo.thumbnail)} alt={photo.alt} width={photo.width} height={photo.height}
                decoding="async" loading={index < 3 ? 'eager' : 'lazy'} />
            </a>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className={styles.viewer} aria-label="Photograph viewer"
        onClose={() => {
          setSelected(null);
          origin.current?.focus();
        }}
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }}>
        <div className={styles.viewerBar}>
          <span aria-live="polite" aria-atomic="true">
            {current && 'Photograph ' + (selected + 1) + ' of ' + photographs.length}
          </span>
          <button ref={closeButton} type="button" onClick={() => dialog.current.close()}>Close</button>
        </div>
        {current && (
          <figure className={styles.enlargement}>
            <img src={withBaseUrl(current.src)} alt={current.alt} width={current.width} height={current.height} />
            {current.caption && <figcaption>{current.caption}</figcaption>}
          </figure>
        )}
        <div className={styles.viewerBar}>
          <button type="button" onClick={() => move(-1)}>Previous</button>
          <button type="button" onClick={() => move(1)}>Next</button>
        </div>
      </dialog>
    </>
  );
}
