import { useEffect, useState } from 'react'
import { getMonthlySummary } from '../api/expenseApi'
import { MONTHS } from '../utils/constants'
import { formatCurrency } from '../utils/format'
import CategoryBreakdown from './CategoryBreakdown'

export default function MonthlySummary({ refreshKey }) {
  const now = new Date()
  const [year, setYear] = useState(String(now.getFullYear()))
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const yearNumber = Number(year)
    if (!Number.isInteger(yearNumber) || yearNumber < 1900 || yearNumber > 2100) {
      return
    }

    let ignore = false
    getMonthlySummary(yearNumber, month)
      .then((result) => {
        if (!ignore) {
          setData(result)
          setError('')
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })

    return () => {
      ignore = true
    }
  }, [year, month, refreshKey])

  return (
    <section className="card">
      <div className="card-title-row">
        <h2>Monthly summary</h2>
        <div className="inline-controls">
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {MONTHS.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
          <input
            type="number"
            className="year-input"
            value={year}
            min="1900"
            max="2100"
            onChange={(e) => setYear(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="notice notice-error">{error}</div>}

      {data && (
        <>
          <p className="monthly-total">
            {formatCurrency(data.totalExpenses)}
            <span className="muted small">
              {' '}
              across {data.totalCount} expense(s) in {data.monthName} {data.year}
            </span>
          </p>
          <CategoryBreakdown items={data.categoryWiseSpending} total={data.totalExpenses} />
        </>
      )}
    </section>
  )
}