const { Configuration, OpenAIApi } = require('openai');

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

// Get AI response
const getAIResponse = async (message, context = 'SYNTEX TERRORIST system') => {
  try {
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

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to get AI response');
  }
};

// Process AI commands
const processAICommand = async (command) => {
  try {
    const response = await getAIResponse(command);
    return {
      command,
      response,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      command,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

// Get AI status
const getAIStatus = () => {
  return {
    status: 'operational',
    model: 'gpt-3.5-turbo',
    timestamp: new Date().toISOString()
  };
};

module.exports = {
  getAIResponse,
  processAICommand,
  getAIStatus
};