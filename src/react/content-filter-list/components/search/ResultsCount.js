import { createElement } from 'react';

function Element({content, titleRef}) {
  return createElement('h3', {
    className: 'wp-block-heading results-count',
    tabIndex: -1,
    ref: titleRef,
  }, content);
}

export default function ResultsCount({
  resultsTitleRef,
  resultText,
  searchingText
}) {
  if (searchingText) {
    return createElement(Element, {
      content: searchingText,
      titleRef: null,
    });
  }

  if (resultText) {
    return createElement(Element, {
      content: resultText,
      titleRef: resultsTitleRef,
    });
  }
}
