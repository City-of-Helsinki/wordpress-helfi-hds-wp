import { createElement, useEffect, useState, useRef } from 'react';
import { useQueryPosts } from '../hooks/useQueryPosts';
import { useSelectedTags } from '../hooks/useSelectedTags';
import useRestApi from '../hooks/useRestApi';
import useCachedQuery from '../hooks/useCachedQuery';
import debounce from '../helpers/debounce';
import Form from './search/Form';
import Results from './search/Results';
import SelectedFilters from './search/SelectedFilters';
import Pagination from './entry/Pagination';

export default function ContentSearchFilter({
  rootId,
  elements,
  i18n,
  query,
  taxonomies,
  rest
} = config || {}) {
  const resultsId = `${rootId}-results`;
  const resultsRef = useRef(null);

  const firstTitleRef = useRef(null);
  const resultsTitleRef = useRef(null);
  // What follows the next search: focus target and screen reader announcement.
  const nextSearchFeedback = useRef({focus: null, announce: false});
  const [completedSearch, setCompletedSearch] = useState(null);
  const [failed, setFailed] = useState(false);

  const { get } = useRestApi(rest);
  const { query: cachedQuery } = useCachedQuery(get);
  const latestRequest = useRef(0);

  const {
    filters,
    posts,
    paged,
    pagination,
    searching,
    setFilter,
    setPosts,
    setPaged,
    setPagination,
    setSearching
  } = useQueryPosts();

  const {
    tags,
    setTags,
    removeTag,
    clearTags,
  } = useSelectedTags();

  // Latest submit closure, so the stable debounced handler sees current state.
  const submit = useRef(null);
  submit.current = () => {
    const request = ++latestRequest.current;
    const isLatest = () => request === latestRequest.current;
    const feedback = nextSearchFeedback.current;

    nextSearchFeedback.current = {focus: null, announce: false};
    setSearching(true);

    cachedQuery({...query, ...filters, paged})
      .then(({posts, pagination}) => {
        if (isLatest()) {
          setFailed(false);
          setPosts(posts);
          setPagination(pagination);
        }
      })
      .catch(error => {
        console.error(error);

        // No stale results, the error is shown and announced instead.
        if (isLatest()) {
          setFailed(true);
          setPosts([]);
          setPagination({});
        }
      })
      .finally(() => {
        if (isLatest()) {
          setSearching(false);
          // New object each time, as cached results may change no other state.
          setCompletedSearch({id: request, ...feedback});
        }
      });
  };

  const [handleSubmit] = useState(() => debounce(() => submit.current(), 200));

  const updateFilter = (taxonomy, selectedOptions) => {
    let selected = filters[taxonomy] || [];
    let values = selectedOptions.map(({value}) => value);

    if (JSON.stringify(values) !== JSON.stringify(selected)) {
      setTags(taxonomy, selectedOptions);
      setFilter({ ...filters, [taxonomy]: values});
      setPaged(1);
    }
  };

  // Focus stays in the select, the result count is announced.
  const handleChange = (taxonomy, selectedOptions) => {
    nextSearchFeedback.current = {focus: null, announce: true};
    updateFilter(taxonomy, selectedOptions);
  };

  // The focused results title reads the count, no need to announce it too.
  const handleFormSubmit = () => {
    nextSearchFeedback.current = {focus: resultsTitleRef, announce: false};
    handleSubmit();
  };

  const handlePageChange = (event, index) => {
    nextSearchFeedback.current = {focus: firstTitleRef, announce: false};
    setPaged(index + 1);
    resultsRef.current?.scrollIntoView();
  };

  const handleRemoveTag = (taxonomy, value) => {
    let selected = tags[taxonomy] || [];

    nextSearchFeedback.current = {focus: resultsTitleRef, announce: false};
    updateFilter(taxonomy, selected.filter(tag => tag.value !== value));
  };

  const handleClearTags = () => {
    nextSearchFeedback.current = {focus: resultsTitleRef, announce: false};
    clearTags();
    setFilter({});
    setPaged(1);
  };

  useEffect(() => handleSubmit(), [paged, filters]);
  useEffect(() => {
    completedSearch?.focus?.current?.focus();
  }, [completedSearch]);

  return createElement('div', {className: 'content-filter-list'},
    createElement(Form, {
      handleSubmit: handleFormSubmit,
      handleChange,
      filters,
      i18n,
      taxonomies,
      searching,
    }),
    createElement(SelectedFilters, {
      i18n,
      tags,
      handleRemoveTag,
      handleClearTags,
      searching
    }),
    createElement(Results, {
      announceId: completedSearch?.announce ? completedSearch.id : null,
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
      totalResults: pagination?.found_posts
    }),
    createElement(Pagination, {
      i18n,
      pagination,
      paged,
      onChange: handlePageChange,
      pageHref: () => `#${resultsId}`,
    })
  );
}
