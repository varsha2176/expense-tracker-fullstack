export default function Pagination({ pageData, onPageChange }) {
  if (!pageData || pageData.totalElements === 0) {
    return null
  }

  return (
    <div className="pagination">
      <span className="muted">
        Page {pageData.pageNumber + 1} of {pageData.totalPages} · {pageData.totalElements} expense(s)
      </span>
      <div className="pagination-buttons">
        <button className="btn" disabled={pageData.first} onClick={() => onPageChange(pageData.pageNumber - 1)}>
          ← Previous
        </button>
        <button className="btn" disabled={pageData.last} onClick={() => onPageChange(pageData.pageNumber + 1)}>
          Next →
        </button>
      </div>
    </div>
  )
}