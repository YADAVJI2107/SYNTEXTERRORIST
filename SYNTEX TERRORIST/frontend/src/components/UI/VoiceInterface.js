import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function VoiceInterface({ isListening, startListening, stopListening, transcript }) {
  const [volume, setVolume] = useState(50);
  const [voiceHistory, setVoiceHistory] = useState([]);
  const historyEndRef = useRef(null);
  
  useEffect(() => {
    if (transcript) {
      setVoiceHistory(prev => [...prev, { text: transcript, timestamp: new Date() }]);
    }
  }, [transcript]);
  
  useEffect(() => {
    // Auto scroll to bottom of history
    historyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [voiceHistory]);
  
  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };
  
  return (
    <div className="glass rounded-lg p-4 h-full">
      <h2 className="text-lg mb-4 text-cyber-purple">VOICE INTERFACE</h2>
      
      {/* Voice Status */}
      <div className="mb-4 flex justify-center">
        <motion.button
          className={`w-20 h-20 rounded-full flex items-center justify-center ${isListening ? 'bg-cyber-pink' : 'bg-gray-700'} relative`}
          onClick={isListening ? stopListening : startListening}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {isListening ? (
            <div className="flex space-x-1">
              <div className="w-1 h-8 bg-white rounded-full animate-pulse"></div>
              <div className="w-1 h-12 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-1 h-6 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          )}
          
          {isListening && (
            <div className="absolute inset-0 rounded-full bg-cyber-pink animate-ping opacity-30"></div>
          )}
        </motion.button>
      </div>
      
      <div className="text-center mb-4">
        <p className="text-xs">{isListening ? 'Listening...' : 'Click to speak'}</p>
      </div>
      
      {/* Current Transcript */}
      {transcript && (
        <div className="mb-4 p-2 bg-gray-800 bg-opacity-50 rounded">
          <p className="text-xs text-cyber-blue">{transcript}</p>
        </div>
      )}
      
      {/* Volume Control */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs">VOLUME</span>
          <span className="text-xs">{volume}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={(e) => setVolume(e.target.value)}
          className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #00ffff 0%, #00ffff ${volume}%, #333 ${volume}%, #333 100%)`
          }}
        />
      </div>
      
      {/* Voice History */}
      <div>
        <h3 className="text-xs mb-2 text-cyber-purple">COMMAND HISTORY</h3>
        <div className="h-32 overflow-y-auto bg-gray-800 bg-opacity-30 rounded p-2 space-y-2">
          {voiceHistory.length === 0 ? (
            <p className="text-xs text-gray-400">No commands yet...</p>
          ) : (
            voiceHistory.map((entry, index) => (
              <div key={index} className="text-xs">
                <span className="text-cyber-purple">[{formatTime(entry.timestamp)}]</span>
                <span className="ml-2">{entry.text}</span>
              </div>
            ))
          )}
          <div ref={historyEndRef} />
        </div>
      </div>
      
      {/* Quick Commands */}
      <div className="mt-4">
        <h3 className="text-xs mb-2 text-cyber-purple">QUICK COMMANDS</h3>
        <div className="grid grid-cols-2 gap-1">
          <button className="text-xs p-1 bg-gray-800 bg-opacity-50 rounded hover:bg-opacity-70 transition-all">
            Scan System
          </button>
          <button className="text-xs p-1 bg-gray-800 bg-opacity-50 rounded hover:bg-opacity-70 transition-all">
            Defense Mode
          </button>
          <button className="text-xs p-1 bg-gray-800 bg-opacity-50 rounded hover:bg-opacity-70 transition-all">
            Status Report
          </button>
          <button className="text-xs p-1 bg-gray-800 bg-opacity-50 rounded hover:bg-opacity-70 transition-all">
            Emergency
          </button>
        </div>
      </div>
    </div>
  );
}