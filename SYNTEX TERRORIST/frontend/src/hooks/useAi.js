import { useState } from 'react';
import axios from 'axios';

export function useAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = async (message) => {
    setIsLoading(true);
    setError(null);

    try {
      // In a real implementation, you would send the message to your backend
      // which would then call the OpenAI API
      const response = await axios.post('/api/ai', {
        message: message
      });

      return response.data.response;
    } catch (err) {
      setError(err.message || 'Failed to get AI response');
      
      // Fallback response for demo purposes
      return `AI Response: I've processed your command "${message}". System status: Operational.`;
    } finally {
      setIsLoading(false);
    }
  };

  return { sendMessage, isLoading, error };
}