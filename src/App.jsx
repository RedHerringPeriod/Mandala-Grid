import { useState, useEffect, useRef } from 'react'
import { RotateCcw, X, CheckCircle2, Sparkles, Clock, ShieldAlert, Wand2 } from 'lucide-react'
import { cloneDefaultGrid } from './defaultGrid'

const STORAGE_KEY = 'mandala_grid_v1'

const CATEGORIES = [
  {
    id: 'once_off',
    label: 'Once-off',
    shortLabel: 'Once-off',
    description: 'Single tasks or milestones to complete once',
    icon: CheckCircle2,
  },
  {
    id: 'mindset',
    label: 'Reminder / Frame of mind',
    shortLabel: 'Reminder / Frame of mind',
    description: 'Mindset shifts, principles, and daily reminders',
    icon: Sparkles,
  },
  {
    id: 'habit',
    label: 'Habit (time set aside)',
    shortLabel: 'Habit · Time set aside',
    description: 'Recurring habits that need dedicated time',
    icon: Clock,
  },
  {
    id: 'limits',
    label: 'Limits',
    shortLabel: 'Limits',
    description: 'Maximums, caps, and personal boundaries',
    icon: ShieldAlert,
  },
]

const VALID_TAGS = new Set(CATEGORIES.map((c) => c.id))

function createEmptyCell() {
  return { title: '', notes: '', tag: null }
}

// Build an empty 9x9 grid of { title, notes, tag } objects
function createEmptyGrid() {
  return Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => createEmptyCell())
  )
}

function normalizeCell(cell) {
  if (typeof cell === 'string') {
    return { title: cell, notes: '', tag: null }
  }
  if (cell && typeof cell === 'object') {
    return {
      title: typeof cell.title === 'string' ? cell.title : '',
      notes: typeof cell.notes === 'string' ? cell.notes : '',
      tag: VALID_TAGS.has(cell.tag) ? cell.tag : null,
    }
  }
  return createEmptyCell()
}

function loadGrid() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return cloneDefaultGrid()
    const parsed = JSON.parse(raw)
    if (
      Array.isArray(parsed) &&
      parsed.length === 9 &&
      parsed.every((row) => Array.isArray(row) && row.length === 9)
    ) {
      return parsed.map((row) => row.map(normalizeCell))
    }
  } catch {
    // Ignore invalid stored data
  }
  return cloneDefaultGrid()
}

// Determine the role of a cell at global (row, col)
function getCellRole(row, col) {
  if (row === 4 && col === 4) return 'goal'

  const blockRow = Math.floor(row / 3)
  const blockCol = Math.floor(col / 3)
  const localRow = row % 3
  const localCol = col % 3

  if (localRow === 1 && localCol === 1 && !(blockRow === 1 && blockCol === 1)) {
    return 'focus'
  }

  if (blockRow === 1 && blockCol === 1) {
    return 'focus'
  }

  return 'action'
}

// Sync focus cells between the center 3x3 block and the 8 outer block centers
function getMirroredCoord(row, col) {
  const blockRow = Math.floor(row / 3)
  const blockCol = Math.floor(col / 3)
  const localRow = row % 3
  const localCol = col % 3

  if (localRow === 1 && localCol === 1 && !(blockRow === 1 && blockCol === 1)) {
    return [3 + blockRow, 3 + blockCol]
  }

  if (blockRow === 1 && blockCol === 1 && !(localRow === 1 && localCol === 1)) {
    return [localRow * 3 + 1, localCol * 3 + 1]
  }

  return null
}

function getPlaceholder(role) {
  if (role === 'goal') return 'Main Goal'
  if (role === 'focus') return 'Focus Area'
  return ''
}

function getRoleLabel(role) {
  if (role === 'goal') return 'Main Goal'
  if (role === 'focus') return 'Focus Area'
  return 'Action Item'
}

// Heuristic classifier based on tile title + comments
function suggestCategory(title, notes) {
  const text = `${title} ${notes}`.toLowerCase().trim()
  if (!text) return null

  const scores = { once_off: 0, mindset: 0, habit: 0, limits: 0 }

  const limitsPatterns = [
    /\b(max|maximum|maximums|limit|limits|limited|cap|capped|at\s+most|no\s+more\s+than)\b/,
    /\b(under\s+\d+|less\s+than\s+\d+|fewer\s+than\s+\d+|only\s+\d+|up\s+to\s+\d+)\b/,
    /\b(cut\s+down|cut\s+back|reduce\s+to|zero\s+|no\s+\w+\s+(on|during|after|before))\b/,
  ]

  const habitPatterns = [
    /\b(daily|weekly|monthly|every\s+day|every\s+week|every\s+morning|every\s+night|each\s+day|each\s+week)\b/,
    /\b(\d+\s*(x|times)\s*(a|per)\s*(day|week|month)|\d+\s*(min|mins|minutes|hr|hrs|hour|hours))\b/,
    /\b(routine|habit|practice|practise|workout|gym|exercise|run|running|walk|walking|jog|swim|yoga|stretch|lift|cardio)\b/,
    /\b(meditate|meditation|journal|journaling|read|reading|study|studying|cook|cooking|meal\s*prep|sleep|hydrate|floss)\b/,
    /\b(track|log|consistent|consistency|schedule\s+time|set\s+aside)\b/,
  ]

  const mindsetPatterns = [
    /\b(remember|mindset|frame\s+of\s+mind|attitude|perspective|reminder|mantra|motto|principle|value)\b/,
    /\b(be\s+(more|less|kind|patient|calm|present|grateful|confident|brave|open|gentle|intentional))\b/,
    /\b(stay\s+(calm|focused|positive|grounded|humble|curious|consistent))\b/,
    /\b(don'?t|avoid|stop\s+\w+ing|let\s+go|embrace|trust|believe|accept|forgive|appreciate|gratitude|grateful)\b/,
    /\b(focus\s+on|prioritize|prioritise|enjoy|slow\s+down|say\s+no|boundaries|protect\s+my)\b/,
  ]

  const onceOffPatterns = [
    /\b(buy|purchase|order|book|reserve|schedule\s+a|sign\s+up|register|enroll|enrol|apply|submit)\b/,
    /\b(set\s+up|setup|create|build|make\s+a|write\s+a|finish|complete|launch|publish|deploy|ship)\b/,
    /\b(clean\s+out|declutter|organize|organise|install|uninstall|cancel|renew|update|fix|repair)\b/,
    /\b(research|visit|trip|travel|move\s+to|pay\s+off|open\s+a|close\s+a|get\s+a|pass\s+the|obtain)\b/,
    /\b(by\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december))\b/,
  ]

  limitsPatterns.forEach((re) => {
    if (re.test(text)) scores.limits += 3
  })
  habitPatterns.forEach((re) => {
    if (re.test(text)) scores.habit += 2
  })
  mindsetPatterns.forEach((re) => {
    if (re.test(text)) scores.mindset += 2
  })
  onceOffPatterns.forEach((re) => {
    if (re.test(text)) scores.once_off += 2
  })

  // Tie-breakers for common short phrases
  if (
    scores.limits === 0 &&
    scores.habit === 0 &&
    scores.mindset === 0 &&
    scores.once_off === 0
  ) {
    if (/^(be|stay|feel|think|keep|have|embrace|value|trust|love)\b/.test(text)) {
      return 'mindset'
    }
    if (/^(go|do|write|read|walk|run|eat|drink|sleep|wake|stretch|practice|practise)\b/.test(text)) {
      return 'habit'
    }
    return 'once_off'
  }

  if (
    scores.limits >= scores.habit &&
    scores.limits >= scores.mindset &&
    scores.limits >= scores.once_off
  ) {
    return 'limits'
  }
  if (scores.habit >= scores.mindset && scores.habit >= scores.once_off) return 'habit'
  if (scores.mindset >= scores.habit && scores.mindset >= scores.once_off) return 'mindset'
  return 'once_off'
}

// Collect unique squares for a given category tag (avoiding duplicate synced focus cells)
function getSquaresForCategory(grid, categoryId) {
  const results = []
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const blockRow = Math.floor(row / 3)
      const blockCol = Math.floor(col / 3)
      // Skip the 8 focus cells in the center block since they mirror the outer block centers
      if (blockRow === 1 && blockCol === 1 && !(row === 4 && col === 4)) {
        continue
      }
      const cell = grid[row][col]
      if (cell.tag === categoryId) {
        const role = getCellRole(row, col)
        const focusTitle =
          role === 'action' ? grid[blockRow * 3 + 1][blockCol * 3 + 1].title : ''
        results.push({
          row,
          col,
          role,
          focusTitle,
          cell,
        })
      }
    }
  }
  return results
}

export default function App() {
  const [grid, setGrid] = useState(loadGrid)
  const [activeCell, setActiveCell] = useState(null) // { row, col } | null
  const [openCategory, setOpenCategory] = useState(null) // category id | null
  const [autoTagNotice, setAutoTagNotice] = useState('')
  const titleInputRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(grid))
    } catch {
      // Ignore storage quota errors
    }
  }, [grid])

  useEffect(() => {
    if (activeCell && titleInputRef.current) {
      const el = titleInputRef.current
      el.focus()
      const len = el.value.length
      el.setSelectionRange(len, len)
    }
  }, [activeCell])

  // Close expanded tile editor or category popup on Escape
  useEffect(() => {
    if (!activeCell && !openCategory) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (activeCell) {
          setActiveCell(null)
        } else if (openCategory) {
          setOpenCategory(null)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeCell, openCategory])

  const handleCellUpdate = (row, col, field, value) => {
    setGrid((prev) => {
      const next = prev.map((r) => r.map((c) => ({ ...c })))
      next[row][col][field] = value
      const mirror = getMirroredCoord(row, col)
      if (mirror) {
        next[mirror[0]][mirror[1]][field] = value
      }
      return next
    })
  }

  const handleReset = () => {
    const hasContent = grid.some((row) =>
      row.some((cell) => cell.title.trim() !== '' || cell.notes.trim() !== '' || cell.tag)
    )
    if (!hasContent || window.confirm('Clear all squares in your mandala grid?')) {
      setGrid(createEmptyGrid())
      setActiveCell(null)
      setOpenCategory(null)
      setAutoTagNotice('')
    }
  }

  const handleAutoCategorize = () => {
    let taggedCount = 0
    setGrid((prev) =>
      prev.map((rowArr, row) =>
        rowArr.map((cell, col) => {
          const role = getCellRole(row, col)
          if (role !== 'action') return cell
          if (cell.tag) return cell
          if (!cell.title.trim() && !cell.notes.trim()) return cell
          const suggested = suggestCategory(cell.title, cell.notes)
          if (!suggested) return cell
          taggedCount += 1
          return { ...cell, tag: suggested }
        })
      )
    )
    setAutoTagNotice(
      taggedCount > 0
        ? `Auto-tagged ${taggedCount} square${taggedCount === 1 ? '' : 's'}`
        : 'All filled action squares already have tags'
    )
  }

  const activeData = activeCell ? grid[activeCell.row][activeCell.col] : null
  const activeRole = activeCell ? getCellRole(activeCell.row, activeCell.col) : null
  const activeCategoryMeta = CATEGORIES.find((c) => c.id === openCategory) || null
  const openCategorySquares = openCategory ? getSquaresForCategory(grid, openCategory) : []

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title-group">
          <h1>New Year Mandala Grid</h1>
          <p>Click any square to edit, add thoughts, and tag how you&apos;ll approach it.</p>
        </div>

        <div className="header-controls">
          <div className="legend" aria-label="Grid legend">
            <span className="legend-item">
              <span className="legend-swatch goal" />
              Main Goal
            </span>
            <span className="legend-item">
              <span className="legend-swatch focus" />
              Focus Areas
            </span>
            <span className="legend-item">
              <span className="legend-swatch action" />
              Actions
            </span>
          </div>

          <button type="button" className="reset-btn" onClick={handleReset}>
            <RotateCcw size={13} />
            Clear
          </button>
        </div>
      </header>

      {/* Top Category Filter Buttons + Pop-up Drawer */}
      <section className="category-bar-wrap" aria-label="Goal categories">
        <div className="category-bar">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon
            const count = getSquaresForCategory(grid, cat.id).length
            const isOpen = openCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                className={`category-btn tag-${cat.id} ${isOpen ? 'is-open' : ''}`}
                onClick={() => setOpenCategory(isOpen ? null : cat.id)}
                aria-expanded={isOpen}
              >
                <Icon size={15} />
                <span>{cat.shortLabel}</span>
                <span className="category-count">{count}</span>
              </button>
            )
          })}

          <button
            type="button"
            className="auto-tag-btn"
            onClick={handleAutoCategorize}
            title="Automatically tag untagged action squares based on their text"
          >
            <Wand2 size={14} />
            <span>Auto-categorize</span>
          </button>

          {autoTagNotice && (
            <span className="auto-tag-notice" role="status">
              {autoTagNotice}
            </span>
          )}
        </div>

        {activeCategoryMeta && (
          <div className={`category-popup tag-${activeCategoryMeta.id}`} role="region" aria-label={activeCategoryMeta.label}>
            <div className="category-popup-header">
              <div>
                <h2>{activeCategoryMeta.label}</h2>
                <p>{activeCategoryMeta.description}</p>
              </div>
              <button
                type="button"
                className="tile-modal-close"
                onClick={() => setOpenCategory(null)}
                aria-label="Close category list"
              >
                <X size={16} />
              </button>
            </div>

            {openCategorySquares.length === 0 ? (
              <div className="category-empty">
                No squares tagged as <strong>{activeCategoryMeta.label}</strong> yet. Click any tile on the grid below to tag it.
              </div>
            ) : (
              <div className="category-cards">
                {openCategorySquares.map(({ row, col, role, focusTitle, cell }) => (
                  <button
                    key={`cat-item-${row}-${col}`}
                    type="button"
                    className={[
                      'category-card',
                      role === 'goal' ? 'is-goal' : '',
                      role === 'focus' ? 'is-focus' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => setActiveCell({ row, col })}
                  >
                    <div className="category-card-top">
                      <span className="category-card-title">
                        {cell.title.trim() || getPlaceholder(role) || 'Untitled square'}
                      </span>
                      <span className="category-card-meta">
                        {role === 'action' && focusTitle.trim()
                          ? focusTitle.trim()
                          : getRoleLabel(role)}
                      </span>
                    </div>
                    {cell.notes.trim() && (
                      <p className="category-card-notes">{cell.notes.trim()}</p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <main className="mandala-wrapper">
        <div className="mandala-grid" role="grid" aria-label="9 by 9 Mandala Chart">
          {Array.from({ length: 3 }, (_, blockRow) =>
            Array.from({ length: 3 }, (_, blockCol) => (
              <div
                key={`block-${blockRow}-${blockCol}`}
                className="mandala-block"
                role="rowgroup"
              >
                {Array.from({ length: 3 }, (_, localRow) =>
                  Array.from({ length: 3 }, (_, localCol) => {
                    const row = blockRow * 3 + localRow
                    const col = blockCol * 3 + localCol
                    const role = getCellRole(row, col)
                    const cell = grid[row][col]
                    const isActive =
                      activeCell?.row === row && activeCell?.col === col
                    const placeholder = getPlaceholder(role)
                    const hasNotes = cell.notes.trim().length > 0

                    return (
                      <div
                        key={`cell-${row}-${col}`}
                        role="gridcell"
                        tabIndex={0}
                        aria-label={
                          role === 'goal'
                            ? 'Main Goal'
                            : role === 'focus'
                              ? 'Focus Area'
                              : `Action square row ${row + 1} column ${col + 1}`
                        }
                        className={[
                          'mandala-cell',
                          role === 'goal' ? 'is-goal' : '',
                          role === 'focus' ? 'is-focus' : '',
                          cell.tag ? `tag-${cell.tag}` : '',
                          isActive ? 'is-active' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => setActiveCell({ row, col })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setActiveCell({ row, col })
                          }
                        }}
                      >
                        <div className="cell-display">
                          {cell.title ? (
                            cell.title
                          ) : placeholder ? (
                            <span className="cell-placeholder">{placeholder}</span>
                          ) : null}
                        </div>

                        {cell.tag && (
                          <span
                            className={`cell-tag-dot tag-${cell.tag}`}
                            title={CATEGORIES.find((c) => c.id === cell.tag)?.label}
                            aria-label={CATEGORIES.find((c) => c.id === cell.tag)?.label}
                          />
                        )}

                        {hasNotes && (
                          <span
                            className="cell-note-dot"
                            title="Has comments"
                            aria-label="Has comments"
                          />
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            ))
          )}
        </div>
      </main>

      <footer className="hint-footer">
        Click any tile to expand · Click outside or press <strong>Esc</strong> to collapse · Saved automatically
      </footer>

      {activeCell && activeData && (
        <div
          className="tile-modal-backdrop"
          onClick={() => setActiveCell(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${getRoleLabel(activeRole)} editor`}
        >
          <div
            className={[
              'tile-modal',
              activeRole === 'goal' ? 'is-goal' : '',
              activeRole === 'focus' ? 'is-focus' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tile-modal-header">
              <span className="tile-modal-badge">{getRoleLabel(activeRole)}</span>
              <button
                type="button"
                className="tile-modal-close"
                onClick={() => setActiveCell(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="tile-modal-field">
              <label htmlFor="tile-title-input">Shown on tile</label>
              <input
                id="tile-title-input"
                ref={titleInputRef}
                type="text"
                className="tile-title-input"
                value={activeData.title}
                placeholder={getPlaceholder(activeRole) || 'Short label for this tile...'}
                onChange={(e) =>
                  handleCellUpdate(activeCell.row, activeCell.col, 'title', e.target.value)
                }
              />
            </div>

            <div className="tile-modal-field">
              <span className="field-label">Category tag</span>
              <div className="tag-picker" role="group" aria-label="Category tag">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon
                  const selected = activeData.tag === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`tag-pill tag-${cat.id} ${selected ? 'is-selected' : ''}`}
                      onClick={() =>
                        handleCellUpdate(
                          activeCell.row,
                          activeCell.col,
                          'tag',
                          selected ? null : cat.id
                        )
                      }
                      aria-pressed={selected}
                    >
                      <Icon size={13} />
                      <span>{cat.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="tile-modal-field">
              <label htmlFor="tile-notes-input">Comments &amp; thoughts</label>
              <textarea
                id="tile-notes-input"
                className="tile-notes-textarea"
                rows={4}
                value={activeData.notes}
                placeholder="Write your thoughts, details, milestones, or reflections..."
                onChange={(e) =>
                  handleCellUpdate(activeCell.row, activeCell.col, 'notes', e.target.value)
                }
              />
            </div>

            <div className="tile-modal-footer">
              <span className="tile-modal-hint">Click outside or press Esc to collapse</span>
              <button
                type="button"
                className="tile-modal-done"
                onClick={() => setActiveCell(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
