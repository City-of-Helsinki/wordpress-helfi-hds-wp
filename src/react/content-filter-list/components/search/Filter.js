import { createElement, useEffect } from 'react';
import {
  Select,
  useSelectStorage,
  getSelectedOptions,
  pickSelectedValues
} from 'hds-react';

const matchSearch = (option, filterValue) => option.label
  .toLowerCase()
  .includes(filterValue.toLowerCase());

const sameValues = (a, b) => a.length === b.length
  && a.every(value => b.includes(value));

export default function Filter({
  label,
  terms,
  locale,
  placeholder,
  filterThreshold,
  selected,
  handleChange
}) {
  // Memoized props and selections, so the Select keeps its state and focus.
  const storage = useSelectStorage({
    texts: {
      label,
      placeholder,
      language: locale,
    },
    multiSelect: true,
    noTags: true,
    filter: (terms.length >= filterThreshold) ? matchSearch : undefined,
    options: terms.map(term => ({
      label: term.label,
      value: String(term.id),
      selected: selected.includes(String(term.id)),
    })),
    onChange: handleChange,
  });

  // Sync selections changed outside the Select, e.g. by removing a tag.
  useEffect(() => {
    const current = pickSelectedValues(
      getSelectedOptions(storage.getProps().groups)
    );

    if (!sameValues(current, selected)) {
      storage.updateAllOptions(option => ({
        ...option,
        selected: !option.isGroupLabel && selected.includes(option.value),
      }));
      storage.render();
    }
  }, [selected]);

  return (terms.length > 0)
    && createElement('div', {className: 'filter-wrap'},
      createElement(Select, storage.getProps())
    );
}
