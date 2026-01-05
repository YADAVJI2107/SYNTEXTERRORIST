import { useState, useEffect, useRef } from 'react';

export function useVoiceControl() {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check if browser supports speech recognition
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      if (SpeechRecognition) {
        setIsSupported(true);
        
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event) => {
          let interimTranscript = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' ';
            } else {
              interimTranscript += transcript;
            }
          }

          setTranscript(finalTranscript || interimTranscript);
        };

        recognitionRef.current.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          setError(`Speech recognition error: ${event.error}`);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      } else {
        setIsSupported(false);
        setError('Speech recognition is not supported in this browser');
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && isSupported) {
      try {
        setTranscript('');
        setError(null);
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        setError(`Failed to start speech recognition: ${err.message}`);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const resetTranscript = () => {
    setTranscript('');
  };

  return { 
    transcript, 
    isListening, 
    isSupported,
    error,
    startListening, 
    stopListening,
    resetTranscript
  };
}

// Voice command processor
export function useVoiceCommandProcessor(onCommand) {
  const [commandHistory, setCommandHistory] = useState([]);
  
  useEffect(() => {
    if (!onCommand) return;
    
    // Process voice commands
    const processCommand = (text) => {
      if (!text) return;
      
      const command = parseVoiceCommand(text);
      if (command) {
        onCommand(command);
        setCommandHistory(prev => [...prev, { text, command, timestamp: new Date() }]);
      }
    };
    
    // Debounce command processing
    const timeoutId = setTimeout(() => {
      processCommand(text);
    }, 1000);
    
    return () => clearTimeout(timeoutId);
  }, [text, onCommand]);
  
  const parseVoiceCommand = (text) => {
    const lowerText = text.toLowerCase();
    
    // System commands
    if (lowerText.includes('scan') && lowerText.includes('system')) {
      return { type: 'scan', target: 'system' };
    } else if (lowerText.includes('defense') && lowerText.includes('mode')) {
      return { type: 'mode', value: 'defense' };
    } else if (lowerText.includes('attack') && lowerText.includes('mode')) {
      return { type: 'mode', value: 'attack' };
    } else if (lowerText.includes('stealth') && lowerText.includes('mode')) {
      return { type: 'mode', value: 'stealth' };
    } else if (lowerText.includes('emergency') || lowerText.includes('protocol')) {
      return { type: 'emergency' };
    } else if (lowerText.includes('status') || lowerText.includes('report')) {
      return { type: 'status' };
    } else if (lowerText.includes('threat') && lowerText.includes('detect')) {
      return { type: 'threat', action: 'detect' };
    } else if (lowerText.includes('power') && lowerText.includes('up')) {
      return { type: 'power', value: 'up' };
    } else if (lowerText.includes('power') && lowerText.includes('down')) {
      return { type: 'power', value: 'down' };
    } else if (lowerText.includes('reset') && lowerText.includes('system')) {
      return { type: 'reset' };
    } else if (lowerText.includes('shutdown') || lowerText.includes('power off')) {
      return { type: 'shutdown' };
    }
    
    // If no specific command is detected, treat as general query
    return { type: 'query', text };
  };
  
  return { commandHistory };
}