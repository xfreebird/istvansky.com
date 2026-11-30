import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import en from '@site/content/locale/music/en.json';
import hu from '@site/content/locale/music/hu.json';
import it from '@site/content/locale/music/it.json';
import es from '@site/content/locale/music/es.json';
import de from '@site/content/locale/music/de.json';
import fr from '@site/content/locale/music/fr.json';
import ro from '@site/content/locale/music/ro.json';

const messages = {en, hu, it, es, de, fr, ro};

export default function useMusicLocale() {
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const copy = messages[currentLocale] ?? en;
  return {
    locale: currentLocale,
    t: (key, values = {}) => copy[key].replace(/\{(\w+)\}/g, (placeholder, name) => values[name] ?? placeholder),
  };
}
