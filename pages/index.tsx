import { useState, useEffect } from 'react'
import Head from 'next/head'

export default function Home() {
  const [status, setStatus] = useState<string>('Loading...')
  const [jobs, setJobs] = useState<any[]>([])
  const [botUsername, setBotUsername] = useState<string>('')

  useEffect(() => {
    checkStatus()
    fetchJobs()
    const interval = setInterval(() => {
      fetchJobs()
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const checkStatus = async () => {
    try {
      const res = await fetch('/api/status')
      const data = await res.json()
      setStatus(data.status)
      setBotUsername(data.botUsername || '')
    } catch (error) {
      setStatus('Error checking status')
    }
  }

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs')
      const data = await res.json()
      setJobs(data.jobs || [])
    } catch (error) {
      console.error('Error fetching jobs:', error)
    }
  }

  return (
    <>
      <Head>
        <title>Viral Content Agent</title>
        <meta name="description" content="Automated viral content creator" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main style={styles.main}>
        <div style={styles.container}>
          <h1 style={styles.title}>🚀 Viral Content Agent</h1>

          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Bot Status</h2>
            <p style={styles.status}>{status}</p>
            {botUsername && (
              <p style={styles.botInfo}>
                Telegram Bot: <strong>@{botUsername}</strong>
              </p>
            )}
          </div>

          <div style={styles.card}>
            <h2 style={styles.cardTitle}>How to Use</h2>
            <ol style={styles.list}>
              <li>Message the bot on Telegram</li>
              <li>Send any keyword or topic</li>
              <li>Bot will automatically:
                <ul style={styles.sublist}>
                  <li>Research trending content</li>
                  <li>Generate viral video script</li>
                  <li>Create thumbnail with title</li>
                  <li>Generate description & hashtags</li>
                  <li>Prepare content for upload</li>
                </ul>
              </li>
            </ol>
          </div>

          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Recent Jobs ({jobs.length})</h2>
            <div style={styles.jobsList}>
              {jobs.length === 0 ? (
                <p style={styles.noJobs}>No jobs yet. Start by messaging the bot!</p>
              ) : (
                jobs.slice(0, 10).map((job, idx) => (
                  <div key={idx} style={styles.jobItem}>
                    <div style={styles.jobHeader}>
                      <span style={styles.jobKeyword}>{job.keyword}</span>
                      <span style={{...styles.jobStatus, ...getStatusStyle(job.status)}}>
                        {job.status}
                      </span>
                    </div>
                    {job.title && <p style={styles.jobTitle}>{job.title}</p>}
                    <p style={styles.jobTime}>{new Date(job.timestamp).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

const getStatusStyle = (status: string) => {
  const colors: any = {
    'pending': { backgroundColor: '#fef3c7', color: '#92400e' },
    'researching': { backgroundColor: '#dbeafe', color: '#1e40af' },
    'generating': { backgroundColor: '#e0e7ff', color: '#3730a3' },
    'completed': { backgroundColor: '#d1fae5', color: '#065f46' },
    'error': { backgroundColor: '#fee2e2', color: '#991b1b' }
  }
  return colors[status] || colors['pending']
}

const styles: any = {
  main: {
    minHeight: '100vh',
    background: 'linear-gradient(to bottom, #1e293b, #0f172a)',
    padding: '2rem',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  title: {
    fontSize: '3rem',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '2rem',
    background: 'linear-gradient(to right, #3b82f6, #8b5cf6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '2rem',
    marginBottom: '2rem',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  },
  cardTitle: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    marginBottom: '1rem',
    color: '#1e293b',
  },
  status: {
    fontSize: '1.25rem',
    color: '#3b82f6',
    fontWeight: '600',
  },
  botInfo: {
    marginTop: '0.5rem',
    color: '#64748b',
  },
  list: {
    paddingLeft: '1.5rem',
    lineHeight: '1.8',
    color: '#475569',
  },
  sublist: {
    marginTop: '0.5rem',
    paddingLeft: '1.5rem',
  },
  jobsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  noJobs: {
    textAlign: 'center',
    color: '#94a3b8',
    padding: '2rem',
  },
  jobItem: {
    padding: '1rem',
    backgroundColor: '#f8fafc',
    borderRadius: '0.5rem',
    border: '1px solid #e2e8f0',
  },
  jobHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  jobKeyword: {
    fontSize: '1.125rem',
    fontWeight: '600',
    color: '#1e293b',
  },
  jobStatus: {
    padding: '0.25rem 0.75rem',
    borderRadius: '9999px',
    fontSize: '0.875rem',
    fontWeight: '500',
  },
  jobTitle: {
    color: '#475569',
    marginBottom: '0.5rem',
  },
  jobTime: {
    fontSize: '0.875rem',
    color: '#94a3b8',
  },
}
