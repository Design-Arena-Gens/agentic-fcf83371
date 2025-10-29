import type { NextApiRequest, NextApiResponse } from 'next'
import { getJobs } from '../../lib/storage'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const jobs = getJobs()
    res.status(200).json({ jobs })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch jobs', jobs: [] })
  }
}
