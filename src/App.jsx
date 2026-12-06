import { useMemo, useState } from 'react'
import { validateInputLines } from './utils/identifierValidator'

const SAMPLE = `L17110MH1973PLC019786
U72200KA2015PTC082236
AAC-1234`

function BrandMark() {
  return (
    <div className="brand-mark" aria-label="FileSure">
      <svg viewBox="0 0 36 36" role="img" aria-hidden="true">
        <path d="M17.9 3.2 31 10.7l-13.1 7.6L4.8 10.7 17.9 3.2Z" />
        <path d="m4.8 14.8 13.1 7.5 13.1-7.5v5.5l-13.1 7.5L4.8 20.3v-5.5Z" />
        <path d="m17.9 26.1 13.1-7.5v5.4l-13.1 7.6-13.1-7.6V18.6l13.1 7.5Z" />
      </svg>
      <span>filesure</span>
    </div>
  )
}

function StatusBadge({ status, isDuplicate }) {
  const formatBadge = status === 'VALID'
    ? <span className="badge valid"><span>✓</span> Valid format</span>
    : status === 'VALID WITH WARNINGS'
      ? <span className="badge warning"><span>!</span> Valid with warnings</span>
      : <span className="badge invalid"><span>!</span> Invalid format</span>

  return (
    <span className="status-badges">
      {formatBadge}
      {isDuplicate && <span className="badge duplicate"><span>≠</span> Duplicate</span>}
    </span>
  )
}

export default function App() {
  const [input, setInput] = useState('')
  const [validation, setValidation] = useState({ kind: 'idle', results: [] })

  const nonEmptyCount = useMemo(() => input.split('\n').filter((line) => line.trim()).length, [input])
  const results = validation.results

  const handleValidate = () => {
    const nextValidation = validateInputLines(input)
    setValidation(nextValidation)
  }

  const handleClear = () => {
    setInput('')
    setValidation({ kind: 'idle', results: [] })
  }

  const handleInputChange = (event) => {
    setInput(event.target.value)
    setValidation({ kind: 'idle', results: [] })
  }

  const handleLoadSample = () => {
    setInput(SAMPLE)
    setValidation({ kind: 'idle', results: [] })
  }

  const summary = useMemo(() => ({
    total: results.length,
    valid: results.filter((item) => item.status === 'VALID').length,
    warnings: results.filter((item) => item.status === 'VALID WITH WARNINGS').length,
    invalid: results.filter((item) => item.status === 'INVALID').length,
    duplicates: results.filter((item) => item.isDuplicate).length,
  }), [results])

  const messageFor = (item) => {
    const parts = []
    if (item.status === 'VALID WITH WARNINGS') parts.push(item.warnings.join(' '))
    else if (item.status === 'VALID') parts.push('Identifier matches the required format.')
    else parts.push(item.errors.join(' '))
    if (item.isDuplicate) parts.push('Duplicate identifier.')
    return parts.join(' ')
  }

  const resultsAnnouncement = validation.kind === 'empty'
    ? 'Validation complete. No identifiers entered.'
    : validation.kind === 'results'
      ? `Validation complete. ${summary.total} identifiers processed: ${summary.valid} valid, ${summary.warnings} valid with warnings, ${summary.invalid} invalid, ${summary.duplicates} duplicate rows.`
      : ''

  return (
    <div className="app-shell">
      <header className="topbar">
        <BrandMark />
        <div className="tool-label">CIN & LLPIN Checker</div>
      </header>

      <main>
        <div className="hero">
          <div className="breadcrumb"><span>⌂</span> Tools <b>/</b> CIN & LLPIN Checker</div>
          <span className="free-pill">FREE TOOL</span>
          <h1>CIN & LLPIN Checker</h1>
          <p>Validate Indian company and LLP identifiers in seconds.</p>
        </div>

        <section className="input-card" aria-labelledby="input-heading">
          <div className="section-label">
            <div className="section-icon">▤</div>
            <div>
              <h2 id="input-heading">Paste identifiers</h2>
              <p>Enter one CIN or LLPIN per line · Up to 500 identifiers</p>
            </div>
          </div>
          <label className="input-label" htmlFor="identifier-input">Identifiers</label>
          <textarea
            id="identifier-input"
            value={input}
            onChange={handleInputChange}
            placeholder={'L17110MH1973PLC019786\nU72200KA2015PTC082236\nAAC-1234'}
            rows={5}
            aria-describedby="identifier-guidance identifier-count"
          />
          <span id="identifier-guidance" className="sr-only">Enter one CIN or LLPIN per line. Blank lines are ignored.</span>
          {validation.kind === 'limit' && <div className="limit-error" role="alert">! {validation.message}</div>}
          <div className="input-actions">
            <span id="identifier-count" className="detected" aria-live="polite"><span>ⓘ</span> {nonEmptyCount} identifier{nonEmptyCount === 1 ? '' : 's'} detected</span>
            <div className="button-row">
              <button type="button" className="sample-button" onClick={handleLoadSample}>Load Sample</button>
              <button type="button" className="clear-button" onClick={handleClear}>↻ Clear</button>
              <button type="button" className="validate-button" onClick={handleValidate}>✓ Validate identifiers</button>
            </div>
          </div>
        </section>

        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {resultsAnnouncement}
        </div>

        {validation.kind !== 'idle' && (
          <section className="results-section" aria-labelledby="results-heading">
            <div className="results-title">
              <div className="section-icon dark">▥</div>
              <div><h2 id="results-heading">Validation results</h2><p>{summary.total} identifiers processed</p></div>
            </div>

            {validation.kind === 'results' && results.length > 0 ? (
              <>
                <div className="summary-grid">
                  <article className="summary-card neutral"><div className="summary-icon" aria-hidden="true">▤</div><div><span>Total Identifiers</span><strong>{summary.total}</strong></div></article>
                  <article className="summary-card success"><div className="summary-icon" aria-hidden="true">✓</div><div><span>Valid</span><strong>{summary.valid}</strong></div></article>
                  <article className="summary-card warning-card"><div className="summary-icon" aria-hidden="true">!</div><div><span>Valid with Warnings</span><strong>{summary.warnings}</strong></div></article>
                  <article className="summary-card danger"><div className="summary-icon" aria-hidden="true">!</div><div><span>Invalid</span><strong>{summary.invalid}</strong></div></article>
                  <article className="summary-card duplicate-card"><div className="summary-icon" aria-hidden="true">≠</div><div><span>Duplicate Rows</span><strong>{summary.duplicates}</strong></div></article>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Original Input</th><th>Identifier Type</th><th>Validation Status</th><th>Listing Status</th>
                        <th>State</th><th>Incorporation Year</th><th>Company Category</th><th>Validation Message</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((item, index) => (
                        <tr key={`${item.normalizedInput}-${index}`}>
                          <td data-label="Original Identifier"><strong className="original-input">{item.originalInput}</strong></td>
                          <td data-label="Identifier Type">{item.identifierType}</td>
                          <td data-label="Validation Status"><StatusBadge status={item.status} isDuplicate={item.isDuplicate} /></td>
                          <td data-label="Listing Status">{item.listingStatus}</td>
                          <td data-label="State">{item.state}</td>
                          <td data-label="Incorporation Year">{item.incorporationYear}</td>
                          <td data-label="Company Category">{item.category}</td>
                          <td data-label="Validation Message" className="message-cell">{messageFor(item)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="empty-state"><div className="empty-icon" aria-hidden="true">▤</div><h3>No identifiers entered</h3><p>Paste at least one CIN or LLPIN above, then choose Validate identifiers.</p></div>
            )}
          </section>
        )}

        {validation.kind === 'idle' && (
          <section className="results-empty">
            <div className="section-icon dark">▥</div>
            <div><h2>Validation results</h2><p>Enter identifiers above to begin format validation.</p></div>
          </section>
        )}

        <footer className="disclaimer">
          <span>ⓘ</span>
          <p><strong>Format validation only.</strong> This does not confirm live MCA registration, current company status, or legal existence. Unknown reference codes may be shown as warnings.</p>
        </footer>
      </main>
    </div>
  )
}
