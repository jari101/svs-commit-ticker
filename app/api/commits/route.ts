export const dynamic = 'force-dynamic'

interface Commit {
  sha: string
  repo: string
  author: string
  message: string
  url: string
  date: string
}

async function fetchRepoCommits(repo: string, token: string): Promise<Commit[]> {
  const res = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=5`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      Accept: 'application/vnd.github+json',
    },
    next: { revalidate: 60 },
  })

  if (!res.ok) return []

  const data = await res.json()
  return data.map((item: Record<string, unknown>) => {
    const commit = item.commit as Record<string, unknown>
    const authorObj = commit.author as Record<string, unknown>
    const itemAuthor = item.author as Record<string, unknown> | null
    return {
      sha: (item.sha as string).slice(0, 7),
      repo: repo.split('/')[1] ?? repo,
      author: (itemAuthor?.login as string) ?? (authorObj?.name as string) ?? 'unknown',
      message: ((commit.message as string) ?? '').split('\n')[0].slice(0, 72),
      url: item.html_url as string,
      date: authorObj?.date as string,
    }
  })
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN
  const reposEnv = process.env.GITHUB_REPOS

  if (!token || !reposEnv) {
    return Response.json(
      { error: 'GITHUB_TOKEN and GITHUB_REPOS env vars are required' },
      { status: 500 }
    )
  }

  const repos = reposEnv.split(',').map(r => r.trim()).filter(Boolean)
  const results = await Promise.allSettled(repos.map(r => fetchRepoCommits(r, token)))

  const commits: Commit[] = results
    .flatMap(r => (r.status === 'fulfilled' ? r.value : []))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 30)

  return Response.json(commits)
}
