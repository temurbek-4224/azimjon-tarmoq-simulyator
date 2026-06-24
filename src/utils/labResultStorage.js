export const LAB_RESULTS_STORAGE_KEY = 'network-simulator-lab-results'

function readResultsMap() {
  if (typeof window === 'undefined') {
    return {}
  }

  const savedResults = window.localStorage.getItem(LAB_RESULTS_STORAGE_KEY)

  if (!savedResults) {
    return {}
  }

  try {
    const parsed = JSON.parse(savedResults)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

export function getLabResults() {
  return readResultsMap()
}

export function getLabResult(labId) {
  return readResultsMap()[labId] ?? null
}

export function saveLabResult({ feedback, labId, labTitle, status }) {
  const nextResults = {
    ...readResultsMap(),
    [labId]: {
      labId,
      labTitle,
      status,
      feedback,
      dateTime: new Date().toISOString(),
    },
  }

  window.localStorage.setItem(LAB_RESULTS_STORAGE_KEY, JSON.stringify(nextResults))
  return nextResults[labId]
}

export function clearLabResults() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(LAB_RESULTS_STORAGE_KEY)
}
