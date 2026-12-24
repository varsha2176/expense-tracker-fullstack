import { formatCurrency, formatDate } from '../utils/format'

export default function ExpenseTable({ expenses, loading, onEdit, onDelete }) {
  if (loading && expenses.length === 0) {
    return <p className="empty">Loading expenses…</p>
  }

  if (expenses.length === 0) {
    return <p className="empty">No expenses found.</p>
  }

  return (
    <div className="table-wrapper">
      <table className={loading ? 'is-loading' : ''}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Date</th>
            <th>Payment</th>
            <th className="amount">Amount</th>
            <th className="actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td>
                <div className="title-cell">{expense.title}</div>
                {expense.description && <div className="muted small">{expense.description}</div>}
              </td>
              <td>
                <span className="badge">{expense.category}</span>
              </td>
              <td>{formatDate(expense.date)}</td>
              <td>{expense.paymentMethod}</td>
              <td className="amount">{formatCurrency(expense.amount)}</td>
              <td className="actions">
                <button className="btn btn-small" onClick={() => onEdit(expense)}>
                  Edit
                </button>
                <button className="btn btn-small btn-danger" onClick={() => onDelete(expense)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}