import React from 'react';
import platforms from '@site/content/platforms.json';
import useMusicLocale from './musicLocale';

export const streamingPlatforms = ['spotify', 'appleMusic', 'deezer'];

export default function PlatformLink({platform, href, label, action, children, className = '', ...props}) {
  const {t} = useMusicLocale();
  const {name, url, logoWidth, logoHeight} = platforms[platform];
  const phrase = label ?? (action ? t(action) : undefined);
  const [before, after = ''] = phrase ? phrase.split('{platform}') : [children];
  const logo = <span className="platform-lockup"><img src={'/images/brands/' + platform + '.svg'} width={logoWidth} height={logoHeight} alt={name} /></span>;
  const attachedEnding = after.startsWith('-');
  return (
    <a href={href ?? url} className={'platform-link platform-' + platform + ' ' + className}
      aria-label={phrase?.replace('{platform}', name)} {...props}>
      {before && <span>{before}</span>}
      {attachedEnding ? <span style={{display: 'inline-flex', alignItems: 'center'}}>{logo}{after}</span> : logo}
      {after && !attachedEnding && <span>{after}</span>}
    </a>
  );
}
