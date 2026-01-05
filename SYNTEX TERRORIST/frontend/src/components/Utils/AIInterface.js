import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export function useAIInterface() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  
  // Check connection status on mount
  useEffect(() => {
    checkConnection();
  }, []);
  
  const checkConnection = async () => {
    try {
      const response = await axios.get('/api/health');
      setIsConnected(response.status === 200);
    } catch (err) {
      setIsConnected(false);
      console.error('Health check failed:', err);
    }
  };
  
  const sendMessage = async (message, options = {}) => {
    if (!message.trim()) return null;
    
    setIsLoading(true);
    setError(null);
    
    // Add user message to history
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    try {
      const response = await axios.post('/api/ai', {
        message: message,
        ...options
      });
      
      const aiMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.data.response,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      return aiMessage.content;
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to get AI response';
      setError(errorMessage);
      
      // Add error message to history
      const errorAiMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `Error: ${errorMessage}`,
        timestamp: new Date(),
        isError: true
      };
      
      setMessages(prev => [...prev, errorAiMessage]);
      return null;
    } finally {
      setIsLoading(false);
    }
  };
  
  const clearMessages = () => {
    setMessages([]);
  };
  
  const retryLastMessage = () => {
    const lastUserMessage = [...messages].reverse().find(msg => msg.role === 'user');
    if (lastUserMessage) {
      return sendMessage(lastUserMessage.content);
    }
    return null;
  };
  
  return {
    messages,
    isLoading,
    error,
    isConnected,
    sendMessage,
    clearMessages,
    retryLastMessage,
    checkConnection
  };
}

// AI command processor
export function useAICommandProcessor(onCommand) {
  const [commandHistory, setCommandHistory] = useState([]);
  
  const processAIResponse = (response) => {
    if (!response) return;
    
    // Extract commands from AI response
    const commands = extractCommands(response);
    
    if (commands.length > 0) {
      commands.forEach(command => {
        if (onCommand) {
          onCommand(command);
        }
        
        setCommandHistory(prev => [...prev, {
          command,
          response,
          timestamp: new Date()
        }]);
      });
    }
  };
  
  const extractCommands = (text) => {
    const commands = [];
    const lowerText = text.toLowerCase();
    
    // System status commands
    if (lowerText.includes('system') && (lowerText.includes('scan') || lowerText.includes('scanning'))) {
      commands.push({ type: 'scan', target: 'system' });
    }
    
    // Defense mode commands
    if (lowerText.includes('defense') && (lowerText.includes('mode') || lowerText.includes('activate'))) {
      commands.push({ type: 'mode', value: 'defense' });
    }
    
    // Attack mode commands
    if (lowerText.includes('attack') && (lowerText.includes('mode') || lowerText.includes('activate'))) {
      commands.push({ type: 'mode', value: 'attack' });
    }
    
    // Stealth mode commands
    if (lowerText.includes('stealth') && (lowerText.includes('mode') || lowerText.includes('activate'))) {
      commands.push({ type: 'mode', value: 'stealth' });
    }
    
    // Emergency protocol commands
    if (lowerText.includes('emergency') && (lowerText.includes('protocol') || lowerText.includes('activate'))) {
      commands.push({ type: 'emergency' });
    }
    
    // Power adjustment commands
    if (lowerText.includes('power') && lowerText.includes('increase')) {
      commands.push({ type: 'power', value: 'increase' });
    } else if (lowerText.includes('power') && lowerText.includes('decrease')) {
      commands.push({ type: 'power', value: 'decrease' });
    }
    
    // Threat detection commands
    if (lowerText.includes('threat') && (lowerText.includes('detect') || lowerText.includes('scan'))) {
      commands.push({ type: 'threat', action: 'detect' });
    }
    
    // System reset commands
    if (lowerText.includes('system') && lowerText.includes('reset')) {
      commands.push({ type: 'reset' });
    }
    
    return commands;
  };
  
  return {
    commandHistory,
    processAIResponse
  };
}