import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function Dashboard({ systemStatus }) {
  const [data, setData] = useState({
    cpu: 45,
    memory: 62,
    network: 78,
    security: 92,
    threats: 3,
    scans: 1247
  });
  
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => ({
        cpu: Math.min(100, Math.max(0, prev.cpu + (Math.random() - 0.5) * 10)),
        memory: Math.min(100, Math.max(0, prev.memory + (Math.random() - 0.5) * 10)),
        network: Math.min(100, Math.max(0, prev.network + (Math.random() - 0.5) * 10)),
        security: Math.min(100, Math.max(0, prev.security + (Math.random() - 0.5) * 5)),
        threats: Math.max(0, prev.threats + Math.floor((Math.random() - 0.7) * 3)),
        scans: prev.scans + Math.floor(Math.random() * 5)
      }));
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);
  
  const getStatusColor = (value) => {
    if (value > 80) return 'text-cyber-pink';
    if (value > 60) return 'text-cyber-purple';
    return 'text-cyber-blue';
  };
  
  return (
    <div className="glass rounded-lg p-4 h-full">
      <h2 className="text-lg mb-4 text-cyber-purple">SYSTEM DASHBOARD</h2>
      
      <div className="space-y-4">
        {/* CPU Usage */}
        <div className="holographic rounded p-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs">CPU USAGE</span>
            <span className={`text-xs ${getStatusColor(data.cpu)}`}>{data.cpu.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <motion.div
              className="bg-cyber-blue h-2 rounded-full"
              style={{ width: `${data.cpu}%` }}
              initial={{ width: 0 }}
              animate={{ width: `${data.cpu}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
        
        {/* Memory Usage */}
        <div className="holographic rounded p-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs">MEMORY</span>
            <span className={`text-xs ${getStatusColor(data.memory)}`}>{data.memory.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <motion.div
              className="bg-cyber-purple h-2 rounded-full"
              style={{ width: `${data.memory}%` }}
              initial={{ width: 0 }}
              animate={{ width: `${data.memory}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
        
        {/* Network Activity */}
        <div className="holographic rounded p-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs">NETWORK</span>
            <span className={`text-xs ${getStatusColor(data.network)}`}>{data.network.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <motion.div
              className="bg-cyber-pink h-2 rounded-full"
              style={{ width: `${data.network}%` }}
              initial={{ width: 0 }}
              animate={{ width: `${data.network}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
        
        {/* Security Level */}
        <div className="holographic rounded p-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs">SECURITY</span>
            <span className={`text-xs ${getStatusColor(data.security)}`}>{data.security.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <motion.div
              className="bg-green-400 h-2 rounded-full"
              style={{ width: `${data.security}%` }}
              initial={{ width: 0 }}
              animate={{ width: `${data.security}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
        
        {/* Threats Detected */}
        <div className="holographic rounded p-3">
          <div className="flex justify-between items-center">
            <span className="text-xs">THREATS DETECTED</span>
            <span className="text-xs text-cyber-pink">{data.threats}</span>
          </div>
        </div>
        
        {/* Scans Completed */}
        <div className="holographic rounded p-3">
          <div className="flex justify-between items-center">
            <span className="text-xs">SCANS COMPLETED</span>
            <span className="text-xs text-cyber-blue">{data.scans.toLocaleString()}</span>
          </div>
        </div>
        
        {/* System Status */}
        <div className="holographic rounded p-3">
          <h3 className="text-xs mb-2 text-cyber-purple">SYSTEM STATUS</h3>
          <div className="space-y-1">
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${systemStatus.gesture ? 'bg-cyber-blue animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-xs">GESTURE RECOGNITION</span>
            </div>
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${systemStatus.pose ? 'bg-cyber-blue animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-xs">POSE TRACKING</span>
            </div>
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${systemStatus.voice ? 'bg-cyber-blue animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-xs">VOICE CONTROL</span>
            </div>
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${systemStatus.ai ? 'bg-cyber-blue animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-xs">AI CORE</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}