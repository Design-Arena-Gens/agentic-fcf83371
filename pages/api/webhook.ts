import type { NextApiRequest, NextApiResponse } from 'next'
import { processMessage } from '../../lib/bot'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const update = req.body

    if (update.message && update.message.text) {
      const chatId = update.message.chat.id
      const text = update.message.text
      const messageId = update.message.message_id

      // Process message asynchronously
      processMessage(chatId, text, messageId).catch(console.error)
    }

    res.status(200).json({ ok: true })
  } catch (error) {
    console.error('Webhook error:', error)
    res.status(200).json({ ok: true }) // Always return 200 to Telegram
  }
}
