'use client'

import { useEffect, useRef, useState } from 'react'

function relativeTime(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
  if (diff < 60)    return rtf.format(-Math.round(diff), 'second')
  if (diff < 3600)  return rtf.format(-Math.round(diff / 60), 'minute')
  if (diff < 86400) return rtf.format(-Math.round(diff / 3600), 'hour')
  return rtf.format(-Math.round(diff / 86400), 'day')
}

interface Commit {
  sha: string
  repo: string
  author: string
  message: string
  url: string
  date: string
}

export default function CommitTicker() {
  const [commits, setCommits] = useState<Commit[]>([])
  const [paused, setPaused] = useState(false)
  const [error, setError] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  async function load() {
    try {
      const res = await fetch('/api/commits')
      if (!res.ok) throw new Error()
      const data: Commit[] = await res.json()
      if (data.length) setCommits(data)
    } catch {
      setError(true)
    }
  }

  useEffect(() => {
    load()
    intervalRef.current = setInterval(load, 60_000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  if (error) {
    return (
      <div className="border-t border-svs-white/10 py-3 px-6">
        <p className="font-body text-xs text-svs-white/30">
          Set GITHUB_TOKEN and GITHUB_REPOS in .env.local to enable the commit ticker.
        </p>
      </div>
    )
  }

  if (!commits.length) {
    return (
      <div className="border-t border-svs-white/10 py-3 px-6 flex items-center gap-2">
        <span className="w-1 h-1 rounded-full bg-svs-white/30 animate-pulse" />
        <span className="font-body text-xs text-svs-white/30">Loading commits…</span>
      </div>
    )
  }

  // Duplicate for seamless loop
  const items = [...commits, ...commits]
  const animDuration = `${Math.max(30, commits.length * 6)}s`

  return (
    <div
      className="border-t border-svs-white/10 py-3 overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="flex animate-ticker w-max gap-10"
        style={{
          animationPlayState: paused ? 'paused' : 'running',
          animationDuration: animDuration,
        }}
      >
        {items.map((commit, i) => (
          <a
            key={`${commit.sha}-${i}`}
            href={commit.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={i < commits.length ? 0 : -1}
            className="flex items-baseline gap-3 whitespace-nowrap group focus:outline-none"
          >
            <span className="font-accent text-[10px] tracking-widest uppercase text-svs-white/40 group-hover:text-svs-white/70 transition-colors">
              {commit.repo}
            </span>
            <span className="font-body text-[10px] text-svs-white/20">
              {commit.sha}
            </span>
            <span className="font-body text-xs text-svs-white/70 group-hover:text-svs-white transition-colors">
              {commit.message}
            </span>
            <span className="font-body text-[10px] text-svs-white/30">
              — {commit.author}
            </span>
            <span className="font-body text-[10px] text-svs-white/20">
              {relativeTime(commit.date)}
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}
