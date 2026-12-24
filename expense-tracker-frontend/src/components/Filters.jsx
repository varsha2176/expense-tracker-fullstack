import { useState } from 'react'
import { CATEGORIES, DEFAULT_FILTER, PAGE_SIZES, SORT_OPTIONS } from '../utils/constants'

export default function Filters({
  filter,
  onApplyFilter,
  sortBy,
  direction,
  size,
  onSortByChange,
  onDirectionChange,
  onSizeChange,
}) {
  // "draft" holds what the user is typing; it is only sent up when they press Apply
  const [draft, setDraft] = useState(filter)
  const [message, setMessage] = useState('')

  const update = (field) => (e) => setDraft({ ...draft, [field]: e.target.value })

  const handleApply = (e) => {
    e.preventDefault()

    if (draft.type === 'title' && !draft.title.trim()) {
      setMessage('Enter a title to search for.')
      return
    }
    if (draft.type === 'category' && !draft.category.trim()) {
      setMessage('Enter a category to filter by.')
      return
    }
    if (draft.type === 'date') {
      if (!draft.startDate || !draft.endDate) {
        setMessage('Select both a start date and an end date.')
        return
      }
      if (draft.endDate < draft.startDate) {
        setMessage('End date must not be before the start date.')
        return
      }
    }

    setMessage('')
    onApplyFilter(draft)
  }

  const handleReset = () => {
    setDraft(DEFAULT_FILTER)
    setMessage('')
    onApplyFilter(DEFAULT_FILTER)
  }

  return (
    <div className="filters-wrapper">
      <form className="filters" onSubmit={handleApply}>
        <label>
          Filter by
          <select value={draft.type} onChange={update('type')}>
            <option value="all">Show all</option>
            <option value="title">Title search</option>
            <option value="category">Category</option>
            <option value="date">Date range</option>
          </select>
        </label>

        {draft.type === 'title' && (
          <label>
            Title contains
            <input type="text" value={draft.title} onChange={update('title')} placeholder="e.g. grocery" />
          </label>
        )}

        {draft.type === 'category' && (
          <label>
            Category
            <input
              type="text"
              list="filter-categories"
              value={draft.category}
              onChange={update('category')}
              placeholder="e.g. Food"
            />
            <datalist id="filter-categories">
              {CATEGORIES.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </label>
        )}

        {draft.type === 'date' && (
          <>
            <label>
              From
              <input type="date" value={draft.startDate} onChange={update('startDate')} />
            </label>
            <label>
              To
              <input type="date" value={draft.endDate} onChange={update('endDate')} />
            </label>
          </>
        )}

        <div className="filter-buttons">
          <button type="submit" className="btn btn-primary">
            Apply
          </button>
          <button type="button" className="btn" onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>

      {message && <div className="notice notice-error">{message}</div>}

      <div className="filters sort-row">
        <label>
          Sort by
          <select value={sortBy} onChange={(e) => onSortByChange(e.target.value)}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Order
          <select value={direction} onChange={(e) => onDirectionChange(e.target.value)}>
            <option value="desc">Highest / newest first</option>
            <option value="asc">Lowest / oldest first</option>
          </select>
        </label>

        <label>
          Per page
          <select value={size} onChange={(e) => onSizeChange(Number(e.target.value))}>
            {PAGE_SIZES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}