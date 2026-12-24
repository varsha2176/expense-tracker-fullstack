import { useEffect, useState } from 'react'
import { createExpense, deleteExpense, getExpenses, getSummary, updateExpense } from './api/expenseApi'
import CategoryBreakdown from './components/CategoryBreakdown'
import ExpenseForm from './components/ExpenseForm'
import ExpenseTable from './components/ExpenseTable'
import Filters from './components/Filters'
import Header from './components/Header'
import MonthlySummary from './components/MonthlySummary'
import Pagination from './components/Pagination'
import SummaryCards from './components/SummaryCards'
import { DEFAULT_FILTER } from './utils/constants'

export default function App() {
  // ----- Query state (what to ask the backend for) -----
  const [filter, setFilter] = useState(DEFAULT_FILTER)
  const [sortBy, setSortBy] = useState('date')
  const [direction, setDirection] = useState('desc')
  const [page, setPage] = useState(0) // backend pages start at 0
  const [size, setSize] = useState(10)

  // ----- Data state (what the backend returned) -----
  const [expensePage, setExpensePage] = useState(null)
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ----- UI state -----
  const [notice, setNotice] = useState(null)
  const [formState, setFormState] = useState({ open: false, expense: null })
  const [refreshKey, setRefreshKey] = useState(0) // change it to force a reload

  // Load the expense list whenever the query changes
  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError('')

    getExpenses({ filter, page, size, sortBy, direction })
      .then((data) => {
        if (!ignore) setExpensePage(data)
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [filter, page, size, sortBy, direction, refreshKey])

  // Load the overall summary (total + category-wise)
  useEffect(() => {
    let ignore = false
    getSummary()
      .then((data) => {
        if (!ignore) setSummary(data)
      })
      .catch(() => {
        // the list above already shows connection errors
      })
    return () => {
      ignore = true
    }
  }, [refreshKey])

  // Auto-hide the notice banner
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  const showNotice = (type, text) => setNotice({ type, text })
  const reload = () => setRefreshKey((key) => key + 1)

  const handleSave = async (payload) => {
    if (formState.expense) {
      await updateExpense(formState.expense.id, payload)
      showNotice('success', 'Expense updated')
    } else {
      await createExpense(payload)
      showNotice('success', 'Expense added')
    }
    setFormState({ open: false, expense: null })
    reload()
  }

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return
    try {
      await deleteExpense(expense.id)
      showNotice('success', 'Expense deleted')
      // If we deleted the last row on this page, go back one page
      if (expensePage?.content.length === 1 && page > 0) {
        setPage(page - 1)
      }
      reload()
    } catch (err) {
      showNotice('error', err.message)
    }
  }

  return (
    <div className="app">
      <Header onAdd={() => setFormState({ open: true, expense: null })} />

      {notice && <div className={`notice notice-${notice.type}`}>{notice.text}</div>}

      <SummaryCards summary={summary} />

      <div className="grid-two">
        <section className="card">
          <h2>Spending by category</h2>
          <CategoryBreakdown
            items={summary?.categoryWiseSpending ?? []}
            total={summary?.totalExpenses ?? 0}
          />
        </section>
        <MonthlySummary refreshKey={refreshKey} />
      </div>

      <section className="card">
        <h2>Expenses</h2>

        <Filters
          filter={filter}
          onApplyFilter={(newFilter) => {
            setFilter(newFilter)
            setPage(0)
          }}
          sortBy={sortBy}
          direction={direction}
          size={size}
          onSortByChange={(value) => {
            setSortBy(value)
            setPage(0)
          }}
          onDirectionChange={(value) => {
            setDirection(value)
            setPage(0)
          }}
          onSizeChange={(value) => {
            setSize(value)
            setPage(0)
          }}
        />

        {error && <div className="notice notice-error">{error}</div>}

        <ExpenseTable
          expenses={expensePage?.content ?? []}
          loading={loading}
          onEdit={(expense) => setFormState({ open: true, expense })}
          onDelete={handleDelete}
        />

        <Pagination pageData={expensePage} onPageChange={setPage} />
      </section>

      {formState.open && (
        <ExpenseForm
          expense={formState.expense}
          onClose={() => setFormState({ open: false, expense: null })}
          onSubmit={handleSave}
        />
      )}
    </div>
  )
}