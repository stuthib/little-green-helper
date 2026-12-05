import { useMemo, useState } from 'react';
import { useCityData } from './useCityData.js';
import { categoryInfo } from './categories.js';
import { createSearch } from './search.js';
import { labelInstructions } from './instructions.js';

const MAX_RESULTS = 20;
const WASTE_WIZARD_URL = 'https://www.toronto.ca/services-payments/recycling-organics-garbage/waste-wizard/';

export default function App() {
  const { status, data } = useCityData();
  const [query, setQuery] = useState('');

  // Whole-word search first; typo matching only when nothing matches (see search.js).
  const search = useMemo(() => (data ? createSearch(data.items) : null), [data]);

  const popular = useMemo(
    () => (data ? data.items.filter((i) => i.popular).slice(0, 12) : []),
    [data],
  );

  const trimmed = query.trim();
  const { results, fuzzy } = useMemo(() => {
    if (!search || trimmed.length < 2) return { results: [], fuzzy: false };
    return search(trimmed, MAX_RESULTS);
  }, [search, trimmed]);

  return (
    <div className="page">
      <header className="header">
        <h1>♻️ Little Green Helper</h1>
        <p>Where does it go? Type an item to see how to dispose of it in Toronto.</p>
      </header>

      <main>
        <label htmlFor="search" className="visually-hidden">
          Search for an item
        </label>
        <input
          id="search"
          className="search"
          type="search"
          placeholder="e.g. coffee cup, batteries, pizza box"
          autoComplete="off"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={status !== 'ready'}
        />

        {status === 'loading' && <p className="hint">Loading the city guide…</p>}
        {status === 'error' && (
          <p className="hint error">
            Couldn't load the guide. Please refresh, or use the{' '}
            <a href={WASTE_WIZARD_URL}>City's Waste Wizard</a>.
          </p>
        )}

        {status === 'ready' && trimmed.length < 2 && popular.length > 0 && (
          <section>
            <h2 className="section-title">Popular searches</h2>
            <div className="chips">
              {popular.map((item) => (
                <button key={item.id} className="chip" onClick={() => setQuery(item.names[0])}>
                  {item.names[0]}
                </button>
              ))}
            </div>
          </section>
        )}

        {status === 'ready' && trimmed.length >= 2 && (
          <section aria-live="polite">
            {results.length === 0 ? (
              <p className="hint">
                No match for “{trimmed}”. Try a simpler word, or check the{' '}
                <a href={WASTE_WIZARD_URL}>City's Waste Wizard</a>.
              </p>
            ) : (
              <>
              {fuzzy && <p className="hint">No exact match for “{trimmed}”. Did you mean one of these?</p>}
              <ul className="results">
                {results.map((item) => (
                  <ResultCard key={item.id} item={item} />
                ))}
              </ul>
              </>
            )}
          </section>
        )}
      </main>

      {data && (
        <footer className="footer">
          Data: <a href={data.sourceUrl}>City of Toronto Waste Wizard</a>, dated {data.cityDataDate}{' '}
          (Open Government Licence – Toronto). Not sure? Check the{' '}
          <a href={WASTE_WIZARD_URL}>live Waste Wizard</a>.
          <br />
          Made by our building's Green Team volunteers.
        </footer>
      )}
    </div>
  );
}

function ResultCard({ item }) {
  const cat = categoryInfo(item.category);
  const [title, ...otherNames] = item.names;
  const rows = labelInstructions(item);
  const steps = rows.filter((r) => r.kind === 'condo' || r.kind === 'main');
  const exceptions = rows.filter((r) => r.kind === 'exception');
  const notes = rows.filter((r) => r.kind === 'note');

  return (
    <li className="card">
      <div className="card-head">
        <h3>{title}</h3>
        <span className="badge" style={{ background: cat.color }}>
          {cat.icon} {cat.label}
        </span>
      </div>
      {otherNames.length > 0 && <p className="aka">Also: {otherNames.join(', ')}</p>}

      {steps.length > 0 && (
        <ul className="rows">
          {steps.map((r, i) => (
            <Row key={i} row={r} />
          ))}
        </ul>
      )}

      {exceptions.length > 0 && (
        <>
          <p className="rows-title">⚠️ But some parts go elsewhere:</p>
          <ul className="rows">
            {exceptions.map((r, i) => (
              <Row key={i} row={r} />
            ))}
          </ul>
        </>
      )}

      {notes.length > 0 && (
        <ul className="notes">
          {notes.map((r, i) => (
            <li key={i}>{r.text}</li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Row({ row }) {
  if (row.kind === 'condo') {
    return (
      <li className="row">
        <span className="tag tag-condo">🏢 Condo</span>
        <span>{row.text}</span>
      </li>
    );
  }
  const dest = categoryInfo(row.destination);
  return (
    <li className="row">
      <span className="tag" style={{ color: dest.color, borderColor: dest.color }}>
        {dest.icon} {dest.short ?? dest.label}
      </span>
      <span>{row.text}</span>
    </li>
  );
}
