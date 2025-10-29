import type { NextApiRequest, NextApiResponse } from 'next'
import { getBotUsername } from '../../lib/bot'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const botUsername = await getBotUsername()
    const hasToken = !!process.env.TELEGRAM_BOT_TOKEN
    const hasOpenAI = !!process.env.OPENAI_API_KEY

    let status = 'Bot is running'
    if (!hasToken) status = 'Missing TELEGRAM_BOT_TOKEN'
    else if (!hasOpenAI) status = 'Missing OPENAI_API_KEY (optional)'

    res.status(200).json({
      status,
      botUsername,
      configured: hasToken
    })
  } catch (error) {
    res.status(200).json({
      status: 'Bot configuration error',
      botUsername: ''
    })
  }
}
