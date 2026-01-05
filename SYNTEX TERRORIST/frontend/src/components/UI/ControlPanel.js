import { useState } from 'react';
import { motion } from 'framer-motion';

export default function ControlPanel() {
  const [activeMode, setActiveMode] = useState('defense');
  const [powerLevel, setPowerLevel] = useState(75);
  const [scanFrequency, setScanFrequency] = useState(5);
  const [autoDefense, setAutoDefense] = useState(true);
  const [stealthMode, setStealthMode] = useState(false);
  const [overdrive, setOverdrive] = useState(false);
  
  const modes = [
    { id: 'defense', label: 'DEFENSE', color: 'cyber-blue' },
    { id: 'attack', label: 'ATTACK', color: 'cyber-pink' },
    { id: 'scan', label: 'SCAN', color: 'cyber-purple' },
    { id: 'stealth', label: 'STEALTH', color: 'gray-400' }
  ];
  
  const handleModeChange = (modeId) => {
    setActiveMode(modeId);
    
    // Apply mode-specific settings
    if (modeId === 'stealth') {
      setStealthMode(true);
      setPowerLevel(30);
    } else {
      setStealthMode(false);
      setPowerLevel(75);
    }
    
    if (modeId === 'attack') {
      setOverdrive(true);
    } else {
      setOverdrive(false);
    }
  };
  
  return (
    <div className="glass rounded-lg p-4 h-full">
      <h2 className="text-lg mb-4 text-cyber-purple">CONTROL PANEL</h2>
      
      {/* Mode Selection */}
      <div className="mb-6">
        <h3 className="text-xs mb-2 text-cyber-blue">OPERATION MODE</h3>
        <div className="grid grid-cols-2 gap-2">
          {modes.map(mode => (
            <motion.button
              key={mode.id}
              className={`cyber-button text-xs h-10 ${activeMode === mode.id ? `bg-${mode.color} bg-opacity-20` : ''}`}
              onClick={() => handleModeChange(mode.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {mode.label}
            </motion.button>
          ))}
        </div>
      </div>
      
      {/* Power Level */}
      <div className="mb-6">
        <h3 className="text-xs mb-2 text-cyber-blue">POWER LEVEL</h3>
        <div className="flex items-center">
          <input
            type="range"
            min="0"
            max="100"
            value={powerLevel}
            onChange={(e) => setPowerLevel(e.target.value)}
            className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #00ffff 0%, #00ffff ${powerLevel}%, #333 ${powerLevel}%, #333 100%)`
            }}
          />
          <span className="ml-2 text-xs w-10 text-right">{powerLevel}%</span>
        </div>
      </div>
      
      {/* Scan Frequency */}
      <div className="mb-6">
        <h3 className="text-xs mb-2 text-cyber-blue">SCAN FREQUENCY</h3>
        <div className="flex items-center">
          <input
            type="range"
            min="1"
            max="10"
            value={scanFrequency}
            onChange={(e) => setScanFrequency(e.target.value)}
            className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #ff00ff 0%, #ff00ff ${scanFrequency * 10}%, #333 ${scanFrequency * 10}%, #333 100%)`
            }}
          />
          <span className="ml-2 text-xs w-10 text-right">{scanFrequency}s</span>
        </div>
      </div>
      
      {/* Toggle Switches */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-xs">AUTO DEFENSE</span>
          <button
            className={`w-12 h-6 rounded-full ${autoDefense ? 'bg-cyber-blue' : 'bg-gray-700'} relative transition-colors`}
            onClick={() => setAutoDefense(!autoDefense)}
          >
            <div className={`absolute top-1 ${autoDefense ? 'right-1' : 'left-1'} w-4 h-4 bg-white rounded-full transition-all`}></div>
          </button>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-xs">STEALTH MODE</span>
          <button
            className={`w-12 h-6 rounded-full ${stealthMode ? 'bg-cyber-purple' : 'bg-gray-700'} relative transition-colors`}
            onClick={() => setStealthMode(!stealthMode)}
          >
            <div className={`absolute top-1 ${stealthMode ? 'right-1' : 'left-1'} w-4 h-4 bg-white rounded-full transition-all`}></div>
          </button>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-xs">OVERDRIVE</span>
          <button
            className={`w-12 h-6 rounded-full ${overdrive ? 'bg-cyber-pink' : 'bg-gray-700'} relative transition-colors`}
            onClick={() => setOverdrive(!overdrive)}
          >
            <div className={`absolute top-1 ${overdrive ? 'right-1' : 'left-1'} w-4 h-4 bg-white rounded-full transition-all`}></div>
          </button>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="mt-6 space-y-2">
        <motion.button
          className="cyber-button w-full text-xs"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          EMERGENCY PROTOCOL
        </motion.button>
        
        <motion.button
          className="cyber-button w-full text-xs"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          SYSTEM RESET
        </motion.button>
        
        <motion.button
          className="cyber-button w-full text-xs"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          DATA PURGE
        </motion.button>
      </div>
    </div>
  );
}