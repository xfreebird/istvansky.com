import React, {useEffect, useRef, useState} from 'react';
import RecordingLinks from './RecordingLinks';
import useMusicLocale from './musicLocale';

export default function ListeningOptions({title, links, showTitle = false, className = ''}) {
  const {t} = useMusicLocale();
  const ref = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const details = ref.current;
    const card = details.closest('[data-recording-card]');
    const area = card ?? details;
    const desktop = window.matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)');
    let hovered = false;

    function enter(event) {
      if (desktop.matches && event.pointerType === 'mouse') {
        hovered = true;
        details.open = true;
      }
    }
    function leave() {
      if (!hovered) return;
      hovered = false;
      if (!area.contains(document.activeElement)) details.open = false;
    }
    function focus(event) {
      if (desktop.matches && card && !details.contains(event.target)) details.open = true;
    }
    function blur(event) {
      if (!hovered && !area.contains(event.relatedTarget)) details.open = false;
    }
    function reset() {
      hovered = false;
      details.open = false;
    }

    details.dataset.hoverReady = '';
    area.addEventListener('pointerenter', enter);
    area.addEventListener('pointerleave', leave);
    area.addEventListener('focusin', focus);
    area.addEventListener('focusout', blur);
    desktop.addEventListener('change', reset);
    return () => {
      delete details.dataset.hoverReady;
      area.removeEventListener('pointerenter', enter);
      area.removeEventListener('pointerleave', leave);
      area.removeEventListener('focusin', focus);
      area.removeEventListener('focusout', blur);
      desktop.removeEventListener('change', reset);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const details = ref.current;
    function outside(event) {
      if (!details.contains(event.target)) details.open = false;
    }
    function escape(event) {
      if (event.key !== 'Escape') return;
      if (details.contains(document.activeElement)) details.querySelector('summary').focus();
      details.open = false;
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return <details ref={ref} className={'listening-options ' + className} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary aria-label={t('listeningOptions', {title})}>
      {showTitle && <strong>{title}</strong>}
      <span className="listening-more">{t('more')}</span>
      <span className="listening-chevron" aria-hidden="true" />
    </summary>
    <RecordingLinks title={title} links={links} />
  </details>;
}

export function ReleaseLinks({release}) {
  const links = {[release.platform ?? 'bandcamp']: release.url, ...release.services};
  return <ListeningOptions title={release.title} links={links} />;
}
