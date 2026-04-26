import CommitTicker from '@/components/CommitTicker'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <p className="font-accent text-xs tracking-[0.3em] uppercase text-svs-white/40 mb-4">
          SVS — Interesting
        </p>
        <h1 className="font-display text-5xl md:text-7xl font-light text-svs-white mb-6">
          Commit Ticker
        </h1>
        <p className="font-body text-sm text-svs-white/50 max-w-sm leading-relaxed">
          Live GitHub commits scrolling in real time.
          Every push across all SVS repositories — repo, author, message.
        </p>
      </div>
      <CommitTicker />
    </main>
  )
}
