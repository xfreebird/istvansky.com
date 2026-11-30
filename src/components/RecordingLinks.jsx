import React from 'react';
import platforms from '@site/content/platforms.json';
import PlatformLink from './PlatformLink';
import useMusicLocale from './musicLocale';

export default function RecordingLinks({title, links}) {
  const {t} = useMusicLocale();
  return <div className="recording-links" role="group" aria-label={t('moreServices', {title})}>
    {Object.entries(links).map(([platform, href]) => (
      <PlatformLink key={platform} platform={platform} href={href} />
    ))}
  </div>;
}

export function ReleaseCoverLink({release, children, className}) {
  const {t} = useMusicLocale();
  const platform = platforms[release.platform ?? 'bandcamp'].name;
  return <a href={release.url} className={className} aria-label={t('listenOn', {title: release.title, platform})}>
    {children}
  </a>;
}

export function ReleaseLinks({release}) {
  return <RecordingLinks title={release.title} links={{[release.platform ?? 'bandcamp']: release.url, ...release.services}} />;
}
