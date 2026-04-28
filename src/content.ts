const HIGHLIGHT_CLASS = 'superfind-highlight'
const TERM_ATTR = 'data-superfind-term'
const STORAGE_KEY = 'superfindTerms'

type SuperFindMessage = {
  type: 'SUPERFIND_SET_TERMS'
  terms: string[]
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const isIneligibleParent = (element: HTMLElement | null) => {
  if (!element) {
    return true
  }

  if (element.closest(`.${HIGHLIGHT_CLASS}`)) {
    return true
  }

  const tagName = element.tagName.toLowerCase()
  return ['script', 'style', 'noscript', 'textarea', 'input'].includes(tagName)
}

const highlightTermInTextNode = (node: Text, term: string) => {
  const regex = new RegExp(`(${escapeRegExp(term)})`, 'gi')
  const text = node.nodeValue ?? ''

  if (!regex.test(text)) {
    return
  }

  const fragment = document.createDocumentFragment()
  let lastIndex = 0
  regex.lastIndex = 0

  for (const match of text.matchAll(regex)) {
    const matchIndex = match.index ?? 0
    const matchValue = match[0]

    if (matchIndex > lastIndex) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex, matchIndex)))
    }

    const mark = document.createElement('mark')
    mark.className = HIGHLIGHT_CLASS
    mark.setAttribute(TERM_ATTR, term.toLowerCase())
    mark.textContent = matchValue
    fragment.appendChild(mark)

    lastIndex = matchIndex + matchValue.length
  }

  if (lastIndex < text.length) {
    fragment.appendChild(document.createTextNode(text.slice(lastIndex)))
  }

  node.replaceWith(fragment)
}

const highlightTerm = (term: string) => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!(node instanceof Text)) {
        return NodeFilter.FILTER_REJECT
      }

      if (!node.nodeValue?.trim()) {
        return NodeFilter.FILTER_REJECT
      }

      if (isIneligibleParent(node.parentElement)) {
        return NodeFilter.FILTER_REJECT
      }

      return NodeFilter.FILTER_ACCEPT
    },
  })

  const textNodes: Text[] = []
  let currentNode = walker.nextNode()
  while (currentNode) {
    if (currentNode instanceof Text) {
      textNodes.push(currentNode)
    }
    currentNode = walker.nextNode()
  }

  for (const textNode of textNodes) {
    highlightTermInTextNode(textNode, term)
  }
}

const ensureHighlightStyles = () => {
  if (document.getElementById('superfind-highlight-style')) {
    return
  }

  const style = document.createElement('style')
  style.id = 'superfind-highlight-style'
  style.textContent = `
    .${HIGHLIGHT_CLASS} {
      background-color: yellow !important;
      color: inherit !important;
    }
  `
  document.documentElement.appendChild(style)
}

const applyHighlights = (terms: string[]) => {
  ensureHighlightStyles()

  const normalizedTerms = Array.from(
    new Set(
      terms
        .map((term) => term.trim())
        .filter(Boolean)
        .map((term) => term.toLowerCase()),
    ),
  )

  for (const term of normalizedTerms) {
    const existing = document.querySelector(`[${TERM_ATTR}="${term}"]`)
    if (existing) {
      continue
    }
    highlightTerm(term)
  }
}

chrome.runtime.onMessage.addListener((message: SuperFindMessage) => {
  if (message.type !== 'SUPERFIND_SET_TERMS') {
    return
  }

  applyHighlights(message.terms)
})

const loadAndApplyStoredTerms = async () => {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEY)
    const terms = Array.isArray(result[STORAGE_KEY]) ? result[STORAGE_KEY] : []
    applyHighlights(terms)
  } catch {
    // Ignore storage errors.
  }
}

void loadAndApplyStoredTerms()
