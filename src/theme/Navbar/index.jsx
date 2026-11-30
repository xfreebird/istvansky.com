import React, {useEffect, useRef} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useLocation} from '@docusaurus/router';
import {useAlternatePageUtils} from '@docusaurus/theme-common/internal';
import {useThemeConfig} from '@docusaurus/theme-common';

const navigation = {
  en: ['Main navigation', 'Language'],
  hu: ['Fő navigáció', 'Nyelv'],
  it: ['Navigazione principale', 'Lingua'],
  es: ['Navegación principal', 'Idioma'],
  de: ['Hauptnavigation', 'Sprache'],
  fr: ['Navigation principale', 'Langue'],
  ro: ['Navigare principală', 'Limbă'],
  vi: ['Điều hướng chính', 'Ngôn ngữ'],
  hi: ['मुख्य नेविगेशन', 'भाषा'],
  cs: ['Hlavní navigace', 'Jazyk'],
  ru: ['Основная навигация', 'Язык'],
  sk: ['Hlavná navigácia', 'Jazyk'],
  fa: ['پیمایش اصلی', 'زبان'],
  ar: ['التنقل الرئيسي', 'اللغة'],
};

export default function Navbar() {
  const {navbar} = useThemeConfig();
  const {i18n: {currentLocale, locales, localeConfigs}} = useDocusaurusContext();
  const [navLabel, languageLabel] = navigation[currentLocale];
  const {createUrl} = useAlternatePageUtils();
  const {search, hash} = useLocation();
  const picker = useRef(null);

  useEffect(() => {
    const element = picker.current;
    function dismiss(event) {
      if (element.open && !element.contains(event.target)) element.open = false;
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, []);

  return (
    <header className="site-header">
      <Link className="site-signature" to="/">
        <span className="site-emblem" aria-hidden="true" />
        {navbar.title}
      </Link>
      <nav aria-label={navLabel}>
        {navbar.items.map(({to, label}) => <Link key={to} to={to} activeClassName="current-section">{label}</Link>)}
      </nav>
      <details className="language-picker" ref={picker} onKeyDown={event => {
        if (event.key === 'Escape' && picker.current.open) {
          picker.current.open = false;
          picker.current.querySelector('summary').focus();
        }
      }}>
        <summary aria-label={languageLabel + ' · ' + localeConfigs[currentLocale].label}>
          <span className="language-symbol" aria-hidden="true" />
          <span lang={currentLocale}>{localeConfigs[currentLocale].label}</span>
          <span className="language-chevron" aria-hidden="true" />
        </summary>
        <ul aria-label={languageLabel}>
          {locales.map(locale => <li key={locale}>
            <a lang={locale} dir={localeConfigs[locale].direction} hrefLang={locale} aria-current={locale === currentLocale ? 'true' : undefined}
              href={createUrl({locale, fullyQualified: false}) + search + hash}>{localeConfigs[locale].label}</a>
          </li>)}
        </ul>
      </details>
    </header>
  );
}
