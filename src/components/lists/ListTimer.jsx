import { useEffect, useMemo, useRef, useState } from 'react'
import Button from '../ui/Button.jsx'
import TextField from '../ui/TextField.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { todoService } from '../../services/data/todoService.js'
import {
  getTimerRemainingSeconds,
  isTimerComplete,
  notifyTimerCompletion,
} from '../../lib/timerNotifications.js'

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds))
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const remainder = total % 60
  return [days, hours, minutes, remainder].map((part) => String(part).padStart(2, '0')).join(':')
}

async function showBrowserNotification(listId, toast) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return

  const title = 'IBTask timer finished'
  const options = {
    body: 'Your countdown timer has ended.',
    tag: `ibtask-timer-${listId}`,
    renotify: false,
  }

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration?.showNotification) {
        await registration.showNotification(title, options)
        return
      }
    }
    new Notification(title, options)
  } catch (error) {
    toast.error('Browser notification could not be shown', error.message)
  }
}

export default function ListTimer({ listId, canManage }) {
  const { user } = useAuth()
  const toast = useToast()
  const userKey = user?.id ?? null
  const [timer, setTimer] = useState(null)
  const [durationDays, setDurationDays] = useState('0')
  const [durationHours, setDurationHours] = useState('0')
  const [durationMinutes, setDurationMinutes] = useState('25')
  const [remainingSeconds, setRemainingSeconds] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const notificationClaims = useRef(new Set())
  const [notificationPermission, setNotificationPermission] = useState(() =>
    'Notification' in window ? Notification.permission : 'unsupported'
  )

  useEffect(() => {
    let active = true
    async function loadTimer() {
      try {
        const saved = await todoService.getTimer(userKey, listId)
        if (!active || !saved) return
        setTimer(saved)
        const duration = saved.durationSeconds
        setDurationDays(String(Math.floor(duration / 86400)))
        setDurationHours(String(Math.floor((duration % 86400) / 3600)))
        setDurationMinutes(String(Math.floor((duration % 3600) / 60)))
        setRemainingSeconds(
          saved.status === 'running' && saved.endsAt
            ? getTimerRemainingSeconds(saved.endsAt)
            : saved.remainingSeconds
        )
      } catch (error) {
        if (active) toast.error('Could not load timer', error.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    const timeout = window.setTimeout(loadTimer, 0)
    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [listId, toast, userKey])

  useEffect(() => {
    if (timer?.status !== 'running') return undefined
    const interval = window.setInterval(() => {
      setRemainingSeconds(getTimerRemainingSeconds(timer.endsAt))
    }, 1000)
    return () => window.clearInterval(interval)
  }, [timer?.status, timer?.endsAt])

  useEffect(() => {
    if (!isTimerComplete(timer, remainingSeconds)) return
    let active = true
    async function finishTimer() {
      const finished = {
        durationSeconds: timer.durationSeconds,
        remainingSeconds: 0,
        status: 'finished',
        endsAt: null,
      }
      setTimer(finished)
      notifyTimerCompletion({
        listId,
        endsAt: timer.endsAt,
        storageProvider: () => window.localStorage,
        claims: notificationClaims.current,
        notifyInApp: () => toast.success('Timer finished', 'Your countdown timer has ended.'),
        notifyBrowser: () => { void showBrowserNotification(listId, toast) },
        onStorageError: (error) => console.warn('Could not persist the timer notification state', error),
      })
      try {
        await todoService.saveTimer(userKey, listId, finished)
      } catch (error) {
        if (active) toast.error('Could not save timer', error.message)
      }
    }
    finishTimer()
    return () => {
      active = false
    }
  }, [listId, remainingSeconds, timer, toast, userKey])

  const timeLabel = useMemo(() => formatTime(remainingSeconds), [remainingSeconds])

  async function save(next) {
    setSaving(true)
    try {
      const saved = await todoService.saveTimer(userKey, listId, next)
      setTimer(saved)
      setRemainingSeconds(saved.remainingSeconds)
    } catch (error) {
      toast.error('Could not update timer', error.message)
    } finally {
      setSaving(false)
    }
  }

  async function start() {
    const durationSeconds =
      Math.round(Number(durationDays) * 86400) +
      Math.round(Number(durationHours) * 3600) +
      Math.round(Number(durationMinutes) * 60)
    if (!Number.isFinite(durationSeconds) || durationSeconds < 60 || durationSeconds > 2592000) {
      toast.error('Invalid timer length', 'Choose between 1 minute and 30 days.')
      return
    }
    const seconds = timer?.status === 'paused' && timer.remainingSeconds > 0
      ? timer.remainingSeconds
      : durationSeconds
    await save({
      durationSeconds,
      remainingSeconds: seconds,
      status: 'running',
      endsAt: new Date(Date.now() + seconds * 1000).toISOString(),
    })
  }

  async function pause() {
    await save({
      durationSeconds: timer.durationSeconds,
      remainingSeconds: Math.ceil(remainingSeconds),
      status: 'paused',
      endsAt: null,
    })
  }

  async function reset() {
    const durationSeconds =
      Math.round(Number(durationDays) * 86400) +
      Math.round(Number(durationHours) * 3600) +
      Math.round(Number(durationMinutes) * 60)
    if (!Number.isFinite(durationSeconds) || durationSeconds < 60 || durationSeconds > 2592000) {
      toast.error('Invalid timer length', 'Choose between 1 minute and 30 days.')
      return
    }
    await save({
      durationSeconds,
      remainingSeconds: durationSeconds,
      status: 'paused',
      endsAt: null,
    })
  }

  async function enableNotifications() {
    if (notificationPermission === 'unsupported') {
      toast.error('Notifications unavailable', 'This browser does not support notifications.')
      return
    }
    if (notificationPermission === 'denied') {
      toast.error('Notifications are blocked', 'Allow notifications for this site in your browser settings.')
      return
    }
    if (notificationPermission === 'granted') {
      toast.success('Browser notifications are already enabled')
      return
    }
    try {
      const permission = await Notification.requestPermission()
      setNotificationPermission(permission)
      if (permission === 'granted') {
        toast.success('Notifications enabled')
      } else {
        toast.error('Notifications not enabled', 'You can change this in your browser settings.')
      }
    } catch (error) {
      toast.error('Could not request notification permission', error.message)
    }
  }

  return (
    <section aria-labelledby="timer-heading" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-caption font-semibold uppercase tracking-wider text-primary-700">Focus timer</p>
          <h2 id="timer-heading" className="mt-1 text-h4 text-ink">Countdown for this list</h2>
          <p className="mt-1 text-body-sm text-ink-secondary">
            Timer progress is saved and resumes after reload. If you close the app, completion is detected when you return.
          </p>
        </div>
        {canManage && (
          <div className="grid w-full grid-cols-3 gap-2 sm:w-72">
            <TextField
              id={`timer-days-${listId}`}
              label="Days"
              type="number"
              min="0"
              max="30"
              value={durationDays}
              disabled={timer?.status === 'running' || saving}
              onChange={(event) => setDurationDays(event.target.value)}
            />
            <TextField
              id={`timer-hours-${listId}`}
              label="Hours"
              type="number"
              min="0"
              max="23"
              value={durationHours}
              disabled={timer?.status === 'running' || saving}
              onChange={(event) => setDurationHours(event.target.value)}
            />
            <TextField
              id={`timer-minutes-${listId}`}
              label="Minutes"
              type="number"
              min="0"
              max="59"
              value={durationMinutes}
              disabled={timer?.status === 'running' || saving}
              onChange={(event) => setDurationMinutes(event.target.value)}
            />
          </div>
        )}
      </div>

      <p role="timer" aria-live="off" className="mt-5 text-center font-display text-display-md tabular-nums text-ink">
        {loading ? 'Loading…' : timeLabel}
      </p>

      {canManage && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {timer?.status === 'running' ? (
            <Button onClick={pause} loading={saving} disabled={loading}>Pause</Button>
          ) : (
            <Button onClick={start} loading={saving} disabled={loading}>Start</Button>
          )}
          <Button variant="secondary" onClick={reset} disabled={loading || saving}>Reset</Button>
          <Button
            variant="secondary"
            onClick={enableNotifications}
          >
            Enable notifications
          </Button>
        </div>
      )}
    </section>
  )
}
