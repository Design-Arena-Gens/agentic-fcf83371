import axios from 'axios'

interface ContentResult {
  title: string
  description: string
  hashtags: string
  thumbnailText: string
  script: string
  hook: string
}

export async function generateContent(keyword: string): Promise<ContentResult> {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  // Research trending topics
  const trendingContext = await researchTrends(keyword)

  // Generate content using AI
  const prompt = `
Today is ${today}.

Create viral social media content for the keyword: "${keyword}"

Context: ${trendingContext}

Generate:
1. A viral YouTube title (60-70 characters, attention-grabbing, includes numbers or questions)
2. A complete video description (150-200 words with relevant keywords)
3. 15-20 viral hashtags (mix of popular and niche)
4. Thumbnail text (3-5 words, bold statement)
5. A complete video script (300-400 words, engaging, with hook, main content, and CTA)

Format the response as JSON:
{
  "title": "...",
  "description": "...",
  "hashtags": "...",
  "thumbnailText": "...",
  "script": "...",
  "hook": "..."
}
`

  const content = await generateWithAI(prompt)

  return content
}

async function researchTrends(keyword: string): Promise<string> {
  try {
    // Simulate trend research with general knowledge
    const trends = [
      `${keyword} is currently trending in the ${getCurrentSeason()} season`,
      `Popular ${keyword} content includes how-to guides and tutorials`,
      `Audiences are looking for authentic, engaging ${keyword} content`,
      `Short-form video content about ${keyword} performs well`,
      `Educational and entertaining ${keyword} content gets high engagement`
    ]

    return trends.join('. ')
  } catch (error) {
    return `${keyword} is a popular topic with high engagement potential`
  }
}

function getCurrentSeason(): string {
  const month = new Date().getMonth()
  if (month >= 2 && month <= 4) return 'spring'
  if (month >= 5 && month <= 7) return 'summer'
  if (month >= 8 && month <= 10) return 'fall'
  return 'winter'
}

async function generateWithAI(prompt: string): Promise<ContentResult> {
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    // Fallback to template-based generation
    return generateFallbackContent(prompt)
  }

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are a viral content creator expert. Generate engaging, attention-grabbing content.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8,
        max_tokens: 1500
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    )

    const content = response.data.choices[0].message.content
    const parsed = JSON.parse(content)

    return {
      title: parsed.title || 'Amazing Content You Need to See!',
      description: parsed.description || 'Check out this amazing content!',
      hashtags: parsed.hashtags || '#viral #trending #content',
      thumbnailText: parsed.thumbnailText || 'MUST WATCH',
      script: parsed.script || 'This is incredible...',
      hook: parsed.hook || 'You won\'t believe this...'
    }
  } catch (error) {
    console.error('OpenAI API error:', error)
    return generateFallbackContent(prompt)
  }
}

function generateFallbackContent(prompt: string): ContentResult {
  // Extract keyword from prompt
  const keywordMatch = prompt.match(/keyword: "([^"]+)"/)
  const keyword = keywordMatch ? keywordMatch[1] : 'this topic'

  const today = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return {
    title: `🔥 ${keyword.toUpperCase()}: The Ultimate Guide You Need in ${today}!`,
    description: `Discover everything about ${keyword} in this comprehensive guide! 🚀

In this video, you'll learn:
✅ The secrets behind ${keyword}
✅ How to master ${keyword} like a pro
✅ Tips and tricks that actually work
✅ Common mistakes to avoid

Whether you're a beginner or experienced, this video has something for everyone interested in ${keyword}.

Don't forget to:
👍 LIKE this video
💬 COMMENT your thoughts
🔔 SUBSCRIBE for more amazing content
📤 SHARE with friends who need this

#${keyword.replace(/\s+/g, '')} #Tutorial #Guide #HowTo #Tips #Viral #Trending`,

    hashtags: `#${keyword.replace(/\s+/g, '')} #viral #trending #tutorial #howto #guide #tips #tricks #amazing #mustwatch #2025 #education #learn #pro #expert #content #creator #youtube #socialmedia #growth`,

    thumbnailText: `${keyword.toUpperCase()} SECRET`,

    script: `Hey everyone! Today we're diving deep into ${keyword}, and trust me, you don't want to miss this!

[HOOK]
Have you ever wondered about ${keyword}? Well, you're in the right place because today I'm revealing everything you need to know!

[MAIN CONTENT]
First, let's talk about why ${keyword} matters. In today's world, understanding ${keyword} is crucial for success. Whether you're just starting out or you've been doing this for a while, these insights will help you.

Here's what you need to know about ${keyword}:

Point 1: The fundamentals are key. You can't skip the basics when it comes to ${keyword}.

Point 2: Consistency is everything. The people who succeed with ${keyword} are the ones who show up every single day.

Point 3: Learn from the best. Study what's working in the ${keyword} space right now.

[CALL TO ACTION]
If you found this helpful, smash that like button! Drop a comment below with your thoughts on ${keyword}. And don't forget to subscribe and hit that notification bell so you never miss our content!

Thanks for watching, and I'll see you in the next one!`,

    hook: `You won't believe what I discovered about ${keyword}...`
  }
}
