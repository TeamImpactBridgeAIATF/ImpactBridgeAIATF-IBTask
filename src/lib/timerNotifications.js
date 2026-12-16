export function getTimerRemainingSeconds(endsAt, now = Date.now()) {
  if (!endsAt) return 0
  const endTime = new Date(endsAt).getTime()
  if (Number.isNaN(endTime)) return 0
  return Math.max(0, (endTime - now) / 1000)
}

export function isTimerComplete(timer, remainingSeconds) {
  return timer?.status === 'running' && remainingSeconds <= 0
}

export function claimTimerNotification({ listId, endsAt, storageProvider, claims }) {
  const notificationId = `${listId}:${endsAt}`
  if (claims.has(notificationId)) return { shouldNotify: false }

  claims.add(notificationId)
  try {
    const storage = storageProvider()
    const storageKey = `ibtask:timer-notified:${listId}`
    if (storage.getItem(storageKey) === endsAt) return { shouldNotify: false }
    storage.setItem(storageKey, endsAt)
    return { shouldNotify: true }
  } catch (error) {
    return { shouldNotify: true, storageError: error }
  }
}

export function notifyTimerCompletion({
  listId,
  endsAt,
  storageProvider,
  claims,
  notifyInApp,
  notifyBrowser,
  onStorageError,
}) {
  const claim = claimTimerNotification({ listId, endsAt, storageProvider, claims })
  if (claim.storageError) onStorageError(claim.storageError)
  if (!claim.shouldNotify) return false

  notifyInApp()
  notifyBrowser()
  return true
}
