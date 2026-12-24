export default function Header({ onAdd }) {
  return (
    <header className="header">
      <div>
        <h1>Expense Tracker</h1>
        <p className="subtitle">Track, filter and understand your spending</p>
      </div>
      <button className="btn btn-primary" onClick={onAdd}>
        + Add Expense
      </button>
    </header>
  )
}