import { FormEvent, useEffect, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'superfindTerms'

const sendTermsToActiveTab = async (terms: string[]) => {
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!activeTab?.id) {
    return
  }

  await chrome.tabs.sendMessage(activeTab.id, {
    type: 'SUPERFIND_SET_TERMS',
    terms,
  })
}

function App() {
  const [termInput, setTermInput] = useState('')
  const [terms, setTerms] = useState<string[]>([])

  useEffect(() => {
    const loadSavedTerms = async () => {
      try {
        const result = await chrome.storage.local.get(STORAGE_KEY)
        const savedTerms = Array.isArray(result[STORAGE_KEY]) ? result[STORAGE_KEY] : []
        setTerms(savedTerms)

        if (savedTerms.length > 0) {
          await sendTermsToActiveTab(savedTerms)
        }
      } catch {
        // Ignore storage or messaging errors in restricted contexts.
      }
    }

    void loadSavedTerms()
  }, [])

  const handleAddTerm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextTerm = termInput.trim()
    if (!nextTerm) {
      return
    }

    const nextTerms = Array.from(new Set([...terms, nextTerm]))
    setTerms(nextTerms)
    setTermInput('')

    try {
      await chrome.storage.local.set({ [STORAGE_KEY]: nextTerms })
      await sendTermsToActiveTab(nextTerms)
    } catch {
      // Ignore pages where content scripts cannot run (e.g. browser internal pages).
    }
  }

  return (
    <main className="popup">
      <h1>SuperFind</h1>

      {terms.length > 0 ? (
        <ul className="terms-list">
          {terms.map((term, index) => (
            <li key={`${term}-${index}`}>{term}</li>
          ))}
        </ul>
      ) : (
        <p className="empty-state">No search strings yet.</p>
      )}

      <form className="term-form" onSubmit={handleAddTerm}>
        <label htmlFor="search-string">Search string</label>
        <div className="form-row">
          <input
            id="search-string"
            type="text"
            value={termInput}
            onChange={(event) => setTermInput(event.target.value)}
            placeholder="Enter a search string"
          />
          <button type="submit">Add</button>
        </div>
      </form>
    </main>
  )
}

export default App
