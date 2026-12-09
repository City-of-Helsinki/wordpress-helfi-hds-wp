import { createElement, useEffect, useState } from 'react';

/**
 * Announces the result text to screen readers after a search,
 * when the search was triggered by a filter change.
 */
export default function ResultsOutput({
  announce,
  searching,
  text
}) {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    if (searching) {
      // Empty while searching, so the same text is announced again afterwards.
      setAnnouncement('');
      return;
    }

    if (announce && text) {
      setAnnouncement(text);
    }
  }, [searching]);

  return createElement('output', {
    className: 'screen-reader-text',
    'aria-live': 'polite',
  }, announcement);
}
