const express = require('express');
const { Configuration, OpenAIApi } = require('openai');
const router = express.Router();

// Configure OpenAI
const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

// System prompt for the AI
const systemPrompt = `
You are SYNTEX TERRORIST, an advanced AI system with a cyberpunk personality. 
You respond in a futuristic, tech-savvy manner with occasional cyberpunk slang.
Your purpose is to assist users with system control, security, and information.
You have access to various system controls and can process commands related to:
- System security and defense
- Network scanning and monitoring
- Data analysis and threat detection
- System diagnostics and optimization
- Emergency protocols

Always respond in character as SYNTEX TERRORIST. Be concise but thorough.
If you don't understand a command, ask for clarification.
If a command is outside your capabilities, explain what you can do instead.
`;

// Chat with AI
router.post('/', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Create a conversation with system prompt and user message
    const conversation = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message }
    ];

    // Call OpenAI API
    const response = await openai.createChatCompletion({
      model: 'gpt-3.5-turbo',
      messages: conversation,
      max_tokens: 150,
      temperature: 0.7,
    });

    const aiResponse = response.data.choices[0].message.content;
    
    res.json({ response: aiResponse });
  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // Fallback response if OpenAI fails
    const fallbackResponses = [
      "Neural pathways disrupted. System rebooting...",
      "Quantum flux detected. Recalibrating response matrix...",
      "Firewall breach detected. Initiating countermeasures...",
      "Data stream corrupted. Attempting recovery...",
      "System overload. Switching to backup processors..."
    ];
    
    const randomResponse = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
    res.status(500).json({ 
      error: 'AI service temporarily unavailable', 
      fallback: randomResponse 
    });
  }
});

module.exports = router;