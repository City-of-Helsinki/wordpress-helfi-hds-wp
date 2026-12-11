import { createElement } from 'react';

/**
 * Announces the result text to screen readers after searches that ask for it.
 * Each search adds a new text node, so the same text is announced again.
 */
export default function ResultsOutput({
  announceId,
  text
}) {
  return createElement('output', {
      className: 'screen-reader-text',
      'aria-live': 'polite',
    },
    (announceId && text)
      ? createElement('span', {key: announceId}, text)
      : null
  );
}
