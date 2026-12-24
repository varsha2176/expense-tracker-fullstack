const BASE_URL = '/api/v1/expenses'

// One helper that every API call goes through.
// It converts backend error JSON into a normal JavaScript Error.
async function request(url, options = {}) {
  let response
  try {
    response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch {
    throw new Error('Cannot reach the server. Make sure the Spring Boot backend is running on port 8080.')
  }

  if (response.status === 204) {
    return null // DELETE returns 204 No Content
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const fallback =
      response.status >= 500
        ? 'Server error, or the backend is not reachable. Check that Spring Boot is running on port 8080.'
        : `Request failed with status ${response.status}`
    const error = new Error(data?.message || fallback)
    error.status = response.status
    error.validationErrors = data?.validationErrors || null
    throw error
  }

  return data
}

// Picks the right backend endpoint depending on the active filter
export function getExpenses({ filter, page, size, sortBy, direction }) {
  const params = new URLSearchParams({ page, size, sortBy, direction })
  let path = ''

  switch (filter.type) {
    case 'title':
      path = '/search'
      params.set('title', filter.title.trim())
      break
    case 'category':
      path = `/category/${encodeURIComponent(filter.category.trim())}`
      break
    case 'date':
      path = '/filter'
      params.set('startDate', filter.startDate)
      params.set('endDate', filter.endDate)
      break
    default:
      path = ''
  }

  return request(`${BASE_URL}${path}?${params.toString()}`)
}

export function createExpense(payload) {
  return request(BASE_URL, { method: 'POST', body: JSON.stringify(payload) })
}

export function updateExpense(id, payload) {
  return request(`${BASE_URL}/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
}

export function deleteExpense(id) {
  return request(`${BASE_URL}/${id}`, { method: 'DELETE' })
}

export function getSummary() {
  return request(`${BASE_URL}/summary`)
}

export function getMonthlySummary(year, month) {
  return request(`${BASE_URL}/monthly-summary?year=${year}&month=${month}`)
}