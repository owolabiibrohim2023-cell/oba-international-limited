import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Single-page apps keep the previous scroll offset across route changes, which
// drops visitors into the middle of a new page. Reset to the top on navigation,
// while still honouring in-page #anchors.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [pathname, hash]);

  return null;
}
