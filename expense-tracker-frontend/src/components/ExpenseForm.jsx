import { useState } from 'react'
import { CATEGORIES, PAYMENT_METHODS } from '../utils/constants'
import { todayISO } from '../utils/format'

// Used for both "Add" (expense = null) and "Edit" (expense = existing record)
export default function ExpenseForm({ expense, onClose, onSubmit }) {
  const isEdit = Boolean(expense)

  const [values, setValues] = useState({
    title: expense?.title ?? '',
    description: expense?.description ?? '',
    amount: expense?.amount ?? '',
    category: expense?.category ?? '',
    date: expense?.date ?? todayISO(),
    paymentMethod: expense?.paymentMethod ?? 'UPI',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const paymentOptions = PAYMENT_METHODS.includes(values.paymentMethod)
    ? PAYMENT_METHODS
    : [values.paymentMethod, ...PAYMENT_METHODS]

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues((previous) => ({ ...previous, [name]: value }))
  }

  // Same rules as the backend, so users get instant feedback
  const validate = () => {
    const errors = {}
    if (!values.title.trim()) errors.title = 'Title is required'
    if (values.amount === '' || Number(values.amount) <= 0) errors.amount = 'Amount must be greater than zero'
    if (!values.category.trim()) errors.category = 'Category is required'
    if (!values.date) errors.date = 'Date is required'
    if (!values.paymentMethod) errors.paymentMethod = 'Payment method is required'
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errors = validate()
    setFieldErrors(errors)
    setServerError('')
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim() || null,
        amount: Number(values.amount),
        category: values.category.trim(),
        date: values.date,
        paymentMethod: values.paymentMethod,
      })
      // On success the parent closes this modal
    } catch (err) {
      if (err.validationErrors) {
        setFieldErrors(err.validationErrors) // field messages from Spring validation
      } else {
        setServerError(err.message)
      }
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h2>{isEdit ? 'Edit expense' : 'Add expense'}</h2>

        {serverError && <div className="notice notice-error">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <label>
            Title *
            <input name="title" value={values.title} onChange={handleChange} maxLength={150} />
            {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
          </label>

          <label>
            Description
            <textarea name="description" rows="2" value={values.description} onChange={handleChange} maxLength={500} />
            {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
          </label>

          <div className="form-row">
            <label>
              Amount (₹) *
              <input name="amount" type="number" step="0.01" min="0" value={values.amount} onChange={handleChange} />
              {fieldErrors.amount && <span className="field-error">{fieldErrors.amount}</span>}
            </label>

            <label>
              Date *
              <input name="date" type="date" value={values.date} onChange={handleChange} />
              {fieldErrors.date && <span className="field-error">{fieldErrors.date}</span>}
            </label>
          </div>

          <div className="form-row">
            <label>
              Category *
              <input name="category" list="form-categories" value={values.category} onChange={handleChange} />
              <datalist id="form-categories">
                {CATEGORIES.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
              {fieldErrors.category && <span className="field-error">{fieldErrors.category}</span>}
            </label>

            <label>
              Payment method *
              <select name="paymentMethod" value={values.paymentMethod} onChange={handleChange}>
                {paymentOptions.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
              {fieldErrors.paymentMethod && <span className="field-error">{fieldErrors.paymentMethod}</span>}
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}