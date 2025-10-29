interface Job {
  id: string
  keyword: string
  chatId: number
  status: 'pending' | 'researching' | 'generating' | 'completed' | 'error'
  timestamp: number
  title?: string
  description?: string
}

let jobs: Job[] = []

export function addJob(keyword: string, chatId: number): string {
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  const job: Job = {
    id,
    keyword,
    chatId,
    status: 'pending',
    timestamp: Date.now()
  }
  jobs.push(job)

  // Keep only last 100 jobs
  if (jobs.length > 100) {
    jobs = jobs.slice(-100)
  }

  return id
}

export function updateJob(id: string, updates: Partial<Job>) {
  const index = jobs.findIndex(j => j.id === id)
  if (index !== -1) {
    jobs[index] = { ...jobs[index], ...updates }
  }
}

export function getJobs(): Job[] {
  return [...jobs].sort((a, b) => b.timestamp - a.timestamp)
}

export function getJob(id: string): Job | undefined {
  return jobs.find(j => j.id === id)
}
