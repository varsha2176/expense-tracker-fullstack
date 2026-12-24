export const CATEGORIES = [
  'Food',
  'Transport',
  'Entertainment',
  'Utilities',
  'Shopping',
  'Health',
  'Education',
  'Rent',
  'Other',
]

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Other']

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

// "value" must match the sort fields allowed by the backend
export const SORT_OPTIONS = [
  { value: 'date', label: 'Date' },
  { value: 'amount', label: 'Amount' },
  { value: 'title', label: 'Title' },
  { value: 'category', label: 'Category' },
]

export const PAGE_SIZES = [5, 10, 20, 50]

export const DEFAULT_FILTER = {
  type: 'all', // 'all' | 'title' | 'category' | 'date'
  title: '',
  category: '',
  startDate: '',
  endDate: '',
}