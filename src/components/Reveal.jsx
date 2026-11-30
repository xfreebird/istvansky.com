import React, {useEffect, useRef} from 'react';
import styles from './Reveal.module.css';

export default function Reveal({as: Element = 'div', className = '', children, ...props}) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const bounds = node.getBoundingClientRect();
    if (bounds.top < window.innerHeight && bounds.bottom > 0) return;
    node.dataset.reveal = 'waiting';
    function show() {
      node.dataset.reveal = 'shown';
      observer.disconnect();
      node.removeEventListener('focusin', show);
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) show();
    });
    observer.observe(node);
    node.addEventListener('focusin', show);
    return () => {
      observer.disconnect();
      node.removeEventListener('focusin', show);
      delete node.dataset.reveal;
    };
  }, []);

  return <Element ref={ref} className={styles.reveal + ' ' + className} {...props}>{children}</Element>;
}
