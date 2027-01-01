import { useState, useEffect, useRef } from 'react'
import { RotateCcw } from 'lucide-react'

const STORAGE_KEY = 'mandala_grid_v1'

// Build an empty 9x9 grid of strings
function createEmptyGrid() {
  return Array.from({ length: 9 }, () => Array(9).fill(''))
}

function loadGrid() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createEmptyGrid()
    const parsed = JSON.parse(raw)
    if (
      Array.isArray(parsed) &&
      parsed.length === 9 &&
      parsed.every((row) => Array.isArray(row) && row.length === 9)
    ) {
      return parsed
    }
  } catch {
    // Ignore invalid stored data
  }
  return createEmptyGrid()
}

// Determine the role of a cell at global (row, col)
function getCellRole(row, col) {
  if (row === 4 && col === 4) return 'goal'

  const blockRow = Math.floor(row / 3)
  const blockCol = Math.floor(col / 3)
  const localRow = row % 3
  const localCol = col % 3

  // Center of each of the 8 outer 3x3 blocks
  if (localRow === 1 && localCol === 1 && !(blockRow === 1 && blockCol === 1)) {
    return 'focus'
  }

  // The 8 cells surrounding the main goal in the center 3x3 block
  if (blockRow === 1 && blockCol === 1) {
    return 'focus'
  }

  return 'action'
}

// If a focus cell is edited, return its mirrored partner coordinate so
// the center 3x3 block's 8 focus cells stay synced with the 8 outer block centers.
function getMirroredCoord(row, col) {
  const blockRow = Math.floor(row / 3)
  const blockCol = Math.floor(col / 3)
  const localRow = row % 3
  const localCol = col % 3

  // Outer block center -> corresponding cell in center block
  if (localRow === 1 && localCol === 1 && !(blockRow === 1 && blockCol === 1)) {
    return [3 + blockRow, 3 + blockCol]
  }

  // Center block surrounding cell -> corresponding outer block center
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

export default function App() {
  const [grid, setGrid] = useState(loadGrid)
  const [editingCell, setEditingCell] = useState(null) // { row, col } | null
  const textareaRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(grid))
    } catch {
      // Ignore storage quota errors
    }
  }, [grid])

  useEffect(() => {
    if (editingCell && textareaRef.current) {
      const el = textareaRef.current
      el.focus()
      // Move cursor to end of existing text
      const len = el.value.length
      el.setSelectionRange(len, len)
    }
  }, [editingCell])

  const handleCellChange = (row, col, value) => {
    setGrid((prev) => {
      const next = prev.map((r) => [...r])
      next[row][col] = value
      const mirror = getMirroredCoord(row, col)
      if (mirror) {
        next[mirror[0]][mirror[1]] = value
      }
      return next
    })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      setEditingCell(null)
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      setEditingCell(null)
    }
  }

  const handleReset = () => {
    const hasContent = grid.some((row) => row.some((cell) => cell.trim() !== ''))
    if (!hasContent || window.confirm('Clear all squares in your mandala grid?')) {
      setGrid(createEmptyGrid())
      setEditingCell(null)
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title-group">
          <h1>New Year Mandala Grid</h1>
          <p>Click any square to type your goal, focus areas, and supporting actions.</p>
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
                    const value = grid[row][col]
                    const isEditing =
                      editingCell?.row === row && editingCell?.col === col
                    const placeholder = getPlaceholder(role)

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
                          isEditing ? 'is-editing' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => {
                          if (!isEditing) {
                            setEditingCell({ row, col })
                          }
                        }}
                        onKeyDown={(e) => {
                          if (!isEditing && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault()
                            setEditingCell({ row, col })
                          }
                        }}
                      >
                        {isEditing ? (
                          <textarea
                            ref={textareaRef}
                            className="cell-textarea"
                            value={value}
                            placeholder={placeholder || 'Type here...'}
                            onChange={(e) => handleCellChange(row, col, e.target.value)}
                            onBlur={() => setEditingCell(null)}
                            onKeyDown={handleKeyDown}
                          />
                        ) : (
                          <div className="cell-display">
                            {value ? (
                              value
                            ) : placeholder ? (
                              <span className="cell-placeholder">{placeholder}</span>
                            ) : null}
                          </div>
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
        Press <strong>Enter</strong> or click outside to save · <strong>Shift + Enter</strong> for a new line · Saved automatically
      </footer>
    </div>
  )
}
