import { createElement } from 'react';
import ResultsCount from './ResultsCount';
import ResultsOutput from './ResultsOutput';
import List from '../entry/List';

export default function Results({
  announceId,
  failed,
  resultsRef,
  resultsId,
  searching,
  firstTitleRef,
  resultsTitleRef,
  posts,
  i18n,
  elements,
  taxonomies,
  totalResults
}) {
  const formatResultsText = (count) => {
    count = parseInt(count, 10);

    if (Number.isNaN(count)) {
      return null;
    }

    return (count === 1)
      ? `${count} ${i18n.results.one}`
      : `${count} ${i18n.results.many}`;
  };

  const resultText = failed
    ? i18n.results.error
    : formatResultsText(totalResults);

  return createElement('div', {
      id: resultsId,
      className: 'results',
      ref: resultsRef,
    },
    createElement(ResultsOutput, {
      announceId,
      text: resultText,
    }),
    createElement(ResultsCount, {
      resultsTitleRef,
      resultText,
      searchingText: searching ? `${i18n.search.searching}...` : null,
    }),
    createElement(List, {
      firstTitleRef,
      elements,
      posts,
      taxonomies,
      isPlaceholder: searching,
      placeholderCount: 5,
    }),
  );
}
