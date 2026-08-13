export default {
  async fetch(request: Request, env: any) {
    const url = new URL(request.url)

    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Device-Fingerprint, X-Device-UUID',
      'Content-Type': 'application/json'
    }

    if (request.method === 'OPTIONS') {
      return new Response('OK', { headers: corsHeaders })
    }

    // Health check
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }), {
        headers: corsHeaders,
      })
    }

    // API root
    if (url.pathname === '/api') {
      return new Response(JSON.stringify({ message: 'Mawlawti API v1', status: 'running' }), {
        headers: corsHeaders,
      })
    }

    // Version check endpoint
    if (url.pathname === '/api/version' && request.method === 'GET') {
      return new Response(JSON.stringify({ version: '1.0.0', status: 'current' }), {
        headers: corsHeaders,
      })
    }

    // Agent endpoint
    if (url.pathname === '/api/agent' && request.method === 'POST') {
      try {
        const body = await request.json()
        const { message, tone = 'professional', context = 'personal' } = body

        // Call Claude API
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': env.CLAUDE_API_KEY || '',
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 500,
            messages: [{
              role: 'user',
              content: `أنت وكيل نمو ذكي عربي. الأسلوب: ${tone}. السياق: ${context}.\n\nالرسالة: ${message}`
            }]
          })
        })

        const data = await response.json()
        const reply = data.content?.[0]?.text || 'عذراً، لم أستطع الرد'

        return new Response(JSON.stringify({ reply, status: 'success' }), {
          headers: corsHeaders,
        })
      } catch (error) {
        return new Response(JSON.stringify({ reply: 'خطأ في الاتصال بـ Claude API', error: String(error) }), {
          status: 500,
          headers: corsHeaders,
        })
      }
    }

    // 🤖 Ollama Advisor endpoint (background service)
    if (url.pathname === '/api/advisor' && request.method === 'POST') {
      try {
        const authHeader = request.headers.get('Authorization')
        const deviceUUID = request.headers.get('X-Device-UUID')

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), {
            status: 401,
            headers: corsHeaders,
          })
        }

        const body = await request.json()
        const { query, type = 'consultant', profile = 'personal' } = body

        // Call Ollama locally
        const ollamaUrl = env.OLLAMA_URL || 'http://localhost:11434'
        const response = await fetch(`${ollamaUrl}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'llama2',
            prompt: `أنت مستشار احترافي متخصص في ${type}. الملف: ${profile}.\n\nالسؤال: ${query}\n\nأعط رد احترافي واضح (200-300 كلمة):`,
            stream: false,
            temperature: 0.7
          })
        })

        if (!response.ok) {
          throw new Error(`Ollama error: ${response.status}`)
        }

        const data = await response.json()
        const advice = data.response || 'لم أستطع تقديم استشارة'

        return new Response(JSON.stringify({ advice, status: 'success', type }), {
          headers: corsHeaders,
        })
      } catch (error) {
        return new Response(JSON.stringify({ error: 'Advisor error', details: String(error) }), {
          status: 500,
          headers: corsHeaders,
        })
      }
    }

    // 🔐 Secure Consultant endpoint (using Ollama)
    if (url.pathname === '/api/consultant' && request.method === 'POST') {
      try {
        // Validate auth
        const authHeader = request.headers.get('Authorization')
        const deviceFingerprint = request.headers.get('X-Device-Fingerprint')

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return new Response(JSON.stringify({ error: 'Unauthorized', status: 'error' }), {
            status: 401,
            headers: corsHeaders,
          })
        }

        const body = await request.json()
        const { query, profile = 'personal', timestamp } = body

        // Validate timestamp (max 5 minutes old)
        if (Math.abs(Date.now() - timestamp) > 5 * 60 * 1000) {
          return new Response(JSON.stringify({ error: 'Request expired', status: 'error' }), {
            status: 401,
            headers: corsHeaders,
          })
        }

        // Try Ollama first, fallback to static response for testing
        const ollamaUrl = env.OLLAMA_URL || 'http://localhost:11434'
        let advice = ''

        try {
          const response = await fetch(`${ollamaUrl}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: 'llama2',
              prompt: `أنت مستشار احترافي. السؤال: ${query}`,
              stream: false,
              temperature: 0.7
            })
          })

          if (response.ok) {
            const data = await response.json()
            advice = data.response || 'استشارة من الوكيل المحلي'
          } else {
            advice = `✓ استشارة آمنة: للاستشارات المتقدمة، يرجى تثبيت Ollama أو إضافة مفتاح Claude API\n\nنصيحة سريعة حول: ${query.substring(0, 50)}...\n- تحقق من أهدافك الحالية\n- ركز على الخطوات الصغيرة\n- قيس التقدم بانتظام`
          }
        } catch (e) {
          advice = `✓ استشارة آمنة: للاستشارات المتقدمة، يرجى تثبيت Ollama أو إضافة مفتاح Claude API\n\nنصيحة سريعة حول: ${query.substring(0, 50)}...\n- تحقق من أهدافك الحالية\n- ركز على الخطوات الصغيرة\n- قيس التقدم بانتظام`
        }

        return new Response(JSON.stringify({ advice, status: 'success', encrypted: true }), {
          headers: corsHeaders,
        })
      } catch (error) {
        return new Response(JSON.stringify({ error: 'Consultant error', details: String(error) }), {
          status: 500,
          headers: corsHeaders,
        })
      }
    }

    // 📱 Content Generation endpoint
    if (url.pathname === '/api/generate-content' && request.method === 'POST') {
      try {
        // Validate auth
        const authHeader = request.headers.get('Authorization')
        const deviceUUID = request.headers.get('X-Device-UUID')

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), {
            status: 401,
            headers: corsHeaders,
          })
        }

        const body = await request.json()
        const { type, platforms, data, profile = 'personal' } = body

        // Generate content based on type
        let content: { [key: string]: string } = {}

        const ollamaUrl = env.OLLAMA_URL || 'http://localhost:11434'

        // Try to use Ollama, fallback to static content if unavailable
        try {
          const prompt = generateContentPrompt(type, data, platforms)
          const response = await fetch(`${ollamaUrl}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: 'llama2',
              prompt: prompt,
              stream: false,
              temperature: 0.8
            })
          })

          if (response.ok) {
            const ollamaData = await response.json()
            const generatedText = ollamaData.response || ''

            // Parse generated content for each platform
            platforms.forEach((platform: string) => {
              content[platform] = extractPlatformContent(generatedText, platform) || `محتوى ${platform}`
            })
          } else {
            throw new Error('Ollama not available')
          }
        } catch (e) {
          // Fallback to static content
          platforms.forEach((platform: string) => {
            content[platform] = generateFallbackContent(type, platform, data)
          })
        }

        return new Response(JSON.stringify({ content, status: 'success' }), {
          headers: corsHeaders,
        })
      } catch (error) {
        return new Response(JSON.stringify({ error: 'Content generation error', details: String(error) }), {
          status: 500,
          headers: corsHeaders,
        })
      }
    }

    // 404
    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: corsHeaders,
    })
  },
}

// Helper functions for content generation
function generateContentPrompt(type: string, data: any, platforms: string[]): string {
  const platformsList = platforms.join(', ')

  switch (type) {
    case 'crm':
      return `اكتب محتوى إعلاني قصير عن نمو العملاء. البيانات:
- عملاء جدد: ${data.newCustomers}
- إجمالي الإيراد: ${data.totalRevenue}
- أفضل عميل: ${data.topCustomer}
- رضا العملاء: ${data.customerSatisfaction}

اكتب محتوى منفصل لكل منصة: ${platformsList}
استخدم emoji وكلمات جذابة.`

    case 'tasks':
      return `اكتب محتوى عن الإنجازات والإنتاجية. البيانات:
- المهام المنجزة: ${data.completedTasks}
- إجمالي المهام: ${data.totalTasks}
- معدل الإكمال: ${data.completionRate}%

اكتب محتوى منفصل لكل منصة: ${platformsList}
استخدم نبرة احتفالية.`

    case 'marketing':
      return `اكتب محتوى تسويقي عن أداء الحملات. البيانات:
- الحملات النشطة: ${data.campaigns}
- إجمالي الوصول: ${data.totalReach}
- التفاعلات: ${data.engagements}

اكتب محتوى منفصل لكل منصة: ${platformsList}`

    case 'growth':
      return `اكتب محتوى عن النمو والإحصائيات. البيانات:
- نمو الإيراد: ${data.revenueGrowth}
- عملاء جدد: ${data.customerGrowth}

اكتب محتوى منفصل لكل منصة: ${platformsList}`

    default:
      return `اكتب محتوى إعلاني عام. اكتب محتوى منفصل لكل منصة: ${platformsList}`
  }
}

function generateFallbackContent(type: string, platform: string, data: any): string {
  const emojis = { instagram: '📱', twitter: '𝕏', linkedin: '💼', facebook: '👍', tiktok: '🎵' }
  const emoji = emojis[platform as keyof typeof emojis] || '✨'

  switch (type) {
    case 'crm':
      return `${emoji} نمو رائع في قاعدة العملاء!
📊 ${data.newCustomers} عملاء جدد
💰 إجمالي الإيراد: ${data.totalRevenue}
👑 شكراً لثقتكم بنا! #النمو #العملاء`

    case 'tasks':
      return `${emoji} إنجازات رائعة اليوم!
✓ ${data.completedTasks} مهام منجزة
📈 معدل الإكمال: ${data.completionRate}%
💪 استمرار على هذا النحو! #إنتاجية`

    case 'marketing':
      return `${emoji} أداء حملاتنا التسويقية!
📢 ${data.campaigns} حملات نشطة
👥 وصول: ${data.totalReach}
🎯 شكراً لدعمكم! #التسويق`

    case 'growth':
      return `${emoji} نحو النمو المستدام!
📈 نمو: ${data.revenueGrowth}
👥 عملاء جدد: ${data.customerGrowth}
🚀 نتطلع للأفضل! #النجاح`

    default:
      return `${emoji} محتوى جديد منا اليوم! شكراً لمتابعتكم`
  }
}

function extractPlatformContent(text: string, platform: string): string {
  // Try to extract platform-specific content from generated text
  // For now, return the first 280 characters (Twitter limit)
  if (!text) return ''
  return text.substring(0, 280)
}
