import { formatCurrency } from '../utils/format'

export default function SummaryCards({ summary }) {
  const total = Number(summary?.totalExpenses ?? 0)
  const count = summary?.totalCount ?? 0
  const average = count > 0 ? total / count : 0
  const topCategory = summary?.categoryWiseSpending?.[0]

  const cards = [
    { label: 'Total spent', value: formatCurrency(total) },
    { label: 'Expenses recorded', value: count },
    { label: 'Average expense', value: formatCurrency(average) },
    {
      label: 'Top category',
      value: topCategory ? topCategory.category : '—',
      sub: topCategory ? formatCurrency(topCategory.total) : '',
    },
  ]

  return (
    <section className="summary-cards">
      {cards.map((card) => (
        <div className="stat-card" key={card.label}>
          <span className="stat-label">{card.label}</span>
          <span className="stat-value">{card.value}</span>
          {card.sub && <span className="stat-sub">{card.sub}</span>}
        </div>
      ))}
    </section>
  )
}