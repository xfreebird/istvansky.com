import React from 'react';
import OriginalFooterLink from '@theme-original/Footer/LinkItem';
import useMusicLocale from '@site/src/components/musicLocale';
import PlatformLink from '@site/src/components/PlatformLink';
import platforms from '@site/content/platforms.json';

export default function FooterLinkItem({item}) {
  const {t} = useMusicLocale();
  const platform = Object.keys(platforms).find(key => platforms[key].url === item.href);
  if (!platform) return <OriginalFooterLink item={item} />;
  return <PlatformLink platform={platform} target="_blank" rel="noopener noreferrer"
    aria-label={t('newTab', {platform: platforms[platform].name})} />;
}
