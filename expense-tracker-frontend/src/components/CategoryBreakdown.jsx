import { formatCurrency } from '../utils/format'

// Horizontal bars showing each category's share of the total
export default function CategoryBreakdown({ items, total }) {
  const totalNumber = Number(total) || 0

  if (!items || items.length === 0) {
    return <p className="empty">No data yet.</p>
  }

  return (
    <ul className="bars">
      {items.map((item) => {
        const percent = totalNumber > 0 ? (Number(item.total) / totalNumber) * 100 : 0
        return (
          <li key={item.category}>
            <div className="bar-label">
              <span>{item.category}</span>
              <span>
                {formatCurrency(item.total)} · {percent.toFixed(0)}%
              </span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${percent}%` }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}