import axios from 'axios'
import { generateContent } from './content-generator'
import { addJob, updateJob } from './storage'

const TELEGRAM_API = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`

let cachedBotUsername: string | null = null

export async function getBotUsername(): Promise<string> {
  if (cachedBotUsername) return cachedBotUsername

  try {
    const response = await axios.get(`${TELEGRAM_API}/getMe`)
    cachedBotUsername = response.data.result.username
    return cachedBotUsername || ''
  } catch (error) {
    return ''
  }
}

export async function sendMessage(chatId: number, text: string, replyToMessageId?: number) {
  try {
    await axios.post(`${TELEGRAM_API}/sendMessage`, {
      chat_id: chatId,
      text,
      reply_to_message_id: replyToMessageId,
      parse_mode: 'HTML'
    })
  } catch (error) {
    console.error('Error sending message:', error)
  }
}

export async function sendPhoto(chatId: number, photoUrl: string, caption: string) {
  try {
    await axios.post(`${TELEGRAM_API}/sendPhoto`, {
      chat_id: chatId,
      photo: photoUrl,
      caption,
      parse_mode: 'HTML'
    })
  } catch (error) {
    console.error('Error sending photo:', error)
  }
}

export async function processMessage(chatId: number, text: string, messageId: number) {
  // Ignore commands
  if (text.startsWith('/')) {
    if (text === '/start') {
      await sendMessage(
        chatId,
        '🚀 <b>Welcome to Viral Content Agent!</b>\n\n' +
        'Simply send me any keyword or topic, and I will:\n' +
        '✅ Research trending content\n' +
        '✅ Generate viral video script\n' +
        '✅ Create thumbnail design\n' +
        '✅ Write title & description\n' +
        '✅ Add viral hashtags\n\n' +
        'Try it now! Send me a topic like:\n' +
        '• "AI technology"\n' +
        '• "Fitness tips"\n' +
        '• "Cooking recipes"',
        messageId
      )
    }
    return
  }

  const keyword = text.trim()
  if (!keyword) return

  // Create job
  const jobId = addJob(keyword, chatId)

  try {
    await sendMessage(
      chatId,
      `🔍 <b>Processing your request...</b>\n\nKeyword: <i>${keyword}</i>\n\nThis may take 30-60 seconds. Please wait...`,
      messageId
    )

    updateJob(jobId, { status: 'researching' })

    // Generate content
    const content = await generateContent(keyword)

    updateJob(jobId, {
      status: 'completed',
      title: content.title,
      description: content.description
    })

    // Send results
    const message = `
🎬 <b>Content Ready!</b>

📝 <b>Title:</b>
${content.title}

📄 <b>Description:</b>
${content.description}

🎯 <b>Hashtags:</b>
${content.hashtags}

🎨 <b>Thumbnail Text:</b>
${content.thumbnailText}

📜 <b>Video Script:</b>
${content.script.substring(0, 500)}${content.script.length > 500 ? '...' : ''}

🎥 <b>Next Steps:</b>
Use these assets to create your viral video!
You can use tools like Canva for thumbnail and any video editor for the content.
`

    await sendMessage(chatId, message, messageId)

  } catch (error: any) {
    console.error('Error processing message:', error)
    updateJob(jobId, { status: 'error' })
    await sendMessage(
      chatId,
      `❌ <b>Error:</b> ${error.message || 'Failed to generate content. Please try again.'}`,
      messageId
    )
  }
}
