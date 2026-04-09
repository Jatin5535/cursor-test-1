export default function ItemsPanel({
  items,
  name,
  setName,
  loading,
  error,
  onAdd,
  onRemove,
}) {
  return (
    <section className="card" aria-labelledby="items-heading">
      <div className="card__head">
        <h2 id="items-heading" className="card__title">
          Saved notes
        </h2>
        <p className="card__desc">
          Stored in MongoDB — quick CRUD to verify your data layer.
        </p>
      </div>

      {error && (
        <div className="banner banner--error" role="alert">
          {error}
        </div>
      )}

      <form className="field-row" onSubmit={onAdd}>
        <label className="field">
          <span className="field__label">New note</span>
          <input
            className="input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ship analytics dashboard"
            maxLength={200}
            autoComplete="off"
            aria-label="New note text"
          />
        </label>
        <button className="btn btn--primary" type="submit">
          Add
        </button>
      </form>

      <ul className="note-list" aria-busy={loading}>
        {loading && items.length === 0 && (
          <>
            <li className="note-list__skeleton">
              <span className="skeleton skeleton--line" />
            </li>
            <li className="note-list__skeleton">
              <span className="skeleton skeleton--line" />
            </li>
          </>
        )}
        {!loading && items.length === 0 && (
          <li className="note-list__empty">
            No notes yet. Add your first one above.
          </li>
        )}
        {items.map((item) => (
          <li key={item._id} className="note-list__item">
            <span className="note-list__text">{item.name}</span>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => onRemove(item._id)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
