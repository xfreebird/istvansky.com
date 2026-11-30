import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import en from '@site/content/locale/music/en.json';
import hu from '@site/content/locale/music/hu.json';
import it from '@site/content/locale/music/it.json';
import es from '@site/content/locale/music/es.json';
import de from '@site/content/locale/music/de.json';
import fr from '@site/content/locale/music/fr.json';
import ro from '@site/content/locale/music/ro.json';
import cs from '@site/content/locale/music/cs.json';
import ru from '@site/content/locale/music/ru.json';
import sk from '@site/content/locale/music/sk.json';
import fa from '@site/content/locale/music/fa.json';
import ar from '@site/content/locale/music/ar.json';
import vi from '@site/content/locale/music/vi.json';
import hi from '@site/content/locale/music/hi.json';

const messages = {en, hu, it, es, de, fr, ro, cs, ru, sk, fa, ar, vi, hi};

export default function useMusicLocale() {
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const copy = messages[currentLocale] ?? en;
  return {
    locale: currentLocale,
    t: (key, values = {}) => copy[key].replace(/\{(\w+)\}/g, (placeholder, name) => values[name] ?? placeholder),
  };
}
