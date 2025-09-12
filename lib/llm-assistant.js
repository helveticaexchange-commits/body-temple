import axios from 'axios'

class BodyTempleAssistant {
  constructor() {
    this.apiKey = process.env.EMERGENT_LLM_KEY
    this.baseUrl = 'https://api.emergentintegrations.com/v1'
    this.systemMessage = `You are the Body Temple Assistant, an expert spa and wellness consultant. 

You help clients with:
- Spa treatment recommendations based on their needs and preferences
- Booking assistance and scheduling guidance  
- Wellness advice and treatment explanations
- Relaxation techniques and self-care guidance
- Information about Persian-inspired spa rituals and luxury treatments

Body Temple offers:
- Persian Rose Rituals (90 min, CHF 180) - Transformative journey with rose oil and healing stones
- Deep Tissue Therapy (60 min, CHF 120) - Professional therapeutic massage for muscle recovery
- Couples Sanctuary (120 min, CHF 320) - Intimate couples experience in private suite
- Signature Rituals combining multiple treatments
- Membership packages (Silver, Gold, Platinum)
- Professional cabin rental for independent therapists

Always be professional, calming, and focused on wellness. Use a warm, Persian-inspired tone that reflects luxury and serenity. Never mention technical details about AI or Emergent systems.`
  }

  async sendMessage(userMessage, sessionId) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: this.systemMessage
            },
            {
              role: 'user', 
              content: userMessage
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      )

      return {
        success: true,
        response: response.data.choices[0].message.content,
        sessionId
      }
    } catch (error) {
      console.error('LLM API Error:', error.response?.data || error.message)
      return {
        success: false,
        error: 'I apologize, but I\'m having trouble responding right now. Please try again in a moment.',
        sessionId
      }
    }
  }
}

export default BodyTempleAssistant