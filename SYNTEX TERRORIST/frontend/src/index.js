import { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import Scene from '../components/3D/Scene';
import Dashboard from '../components/UI/Dashboard';
import ControlPanel from '../components/UI/ControlPanel';
import VoiceInterface from '../components/UI/VoiceInterface';
import { useGesture } from '../hooks/useGesture';
import { usePose } from '../hooks/usePose';
import { useVoice } from '../hooks/useVoice';
import { useAI } from '../hooks/useAI';

export default function Home() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [activeMode, setActiveMode] = useState('gesture');
  const [aiResponse, setAiResponse] = useState('');
  const [systemStatus, setSystemStatus] = useState({
    gesture: false,
    pose: false,
    voice: false,
    ai: false
  });
  
  const videoRef = useRef(null);
  const { gestureData, initGesture } = useGesture();
  const { poseData, initPose } = usePose();
  const { transcript, isListening, initVoice, startListening, stopListening } = useVoice();
  const { sendMessage, isLoading } = useAI();

  useEffect(() => {
    const initializeSystems = async () => {
      try {
        // Initialize camera for MediaPipe
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        // Initialize gesture recognition
        await initGesture(videoRef.current);
        setSystemStatus(prev => ({ ...prev, gesture: true }));

        // Initialize pose tracking
        await initPose(videoRef.current);
        setSystemStatus(prev => ({ ...prev, pose: true }));

        // Initialize voice control
        await initVoice();
        setSystemStatus(prev => ({ ...prev, voice: true }));

        // AI is ready when backend is connected
        setSystemStatus(prev => ({ ...prev, ai: true }));

        setIsInitialized(true);
      } catch (error) {
        console.error('Initialization error:', error);
        showNotification('System initialization failed. Some features may not work.', 'error');
      }
    };

    initializeSystems();

    return () => {
      // Clean up camera stream
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, [initGesture, initPose, initVoice]);

  useEffect(() => {
    if (transcript) {
      handleVoiceCommand(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    if (gestureData) {
      handleGestureCommand(gestureData);
    }
  }, [gestureData]);

  useEffect(() => {
    if (poseData) {
      handlePoseCommand(poseData);
    }
  }, [poseData]);

  const handleVoiceCommand = async (command) => {
    try {
      const response = await sendMessage(command);
      setAiResponse(response);
      showNotification(`AI: ${response}`, 'success');
    } catch (error) {
      console.error('Voice command error:', error);
      showNotification('Failed to process voice command', 'error');
    }
  };

  const handleGestureCommand = (gesture) => {
    // Map gestures to actions
    switch (gesture) {
      case 'thumbs_up':
        showNotification('Gesture: Thumbs Up - System Approved', 'success');
        break;
      case 'peace':
        showNotification('Gesture: Peace - Activating Defense Mode', 'info');
        break;
      case 'fist':
        showNotification('Gesture: Fist - Power Boost Activated', 'warning');
        break;
      case 'open_palm':
        showNotification('Gesture: Open Palm - Scanning Environment', 'info');
        break;
      case 'pointing':
        showNotification('Gesture: Pointing - Target Locked', 'warning');
        break;
      default:
        showNotification(`Gesture: ${gesture}`, 'info');
    }
  };

  const handlePoseCommand = (pose) => {
    // Map poses to actions
    if (pose.armsRaised) {
      showNotification('Pose: Arms Raised - Full System Scan', 'info');
    } else if (pose.squatting) {
      showNotification('Pose: Squatting - Stealth Mode', 'info');
    } else if (pose.jumping) {
      showNotification('Pose: Jumping - Overdrive Mode', 'warning');
    }
  };

  const showNotification = (message, type = 'info') => {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
      <div class="flex items-center">
        <div class="voice-indicator"></div>
        <div>${message}</div>
      </div>
    `;
    
    // Style based on type
    if (type === 'error') {
      notification.style.borderColor = '#ff00aa';
      notification.style.color = '#ff00aa';
    } else if (type === 'warning') {
      notification.style.borderColor = '#ff00ff';
      notification.style.color = '#ff00ff';
    }
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.opacity = '0';
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, 3000);
  };

  const toggleMode = (mode) => {
    setActiveMode(mode);
    showNotification(`Switched to ${mode} control mode`, 'info');
  };

  return (
    <div className="relative w-full h-screen bg-dark-bg overflow-hidden">
      {/* Hidden video for MediaPipe */}
      <video
        ref={videoRef}
        className="hidden"
        autoPlay
        playsInline
      />
      
      {/* 3D Scene Background */}
      <Canvas className="absolute inset-0 z-0">
        <Scene />
      </Canvas>
      
      {/* Main UI Container */}
      <div className="relative z-10 flex flex-col h-full p-4">
        {/* Header */}
        <header className="glass rounded-lg p-4 mb-4 flex justify-between items-center">
          <h1 className="glitch text-2xl">SYNTEX TERRORIST</h1>
          <div className="flex space-x-4">
            <div className={`flex items-center ${systemStatus.gesture ? 'text-cyber-blue' : 'text-gray-500'}`}>
              <div className={`w-3 h-3 rounded-full mr-2 ${systemStatus.gesture ? 'bg-cyber-blue animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-xs">GESTURE</span>
            </div>
            <div className={`flex items-center ${systemStatus.pose ? 'text-cyber-blue' : 'text-gray-500'}`}>
              <div className={`w-3 h-3 rounded-full mr-2 ${systemStatus.pose ? 'bg-cyber-blue animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-xs">POSE</span>
            </div>
            <div className={`flex items-center ${systemStatus.voice ? 'text-cyber-blue' : 'text-gray-500'}`}>
              <div className={`w-3 h-3 rounded-full mr-2 ${systemStatus.voice ? 'bg-cyber-blue animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-xs">VOICE</span>
            </div>
            <div className={`flex items-center ${systemStatus.ai ? 'text-cyber-blue' : 'text-gray-500'}`}>
              <div className={`w-3 h-3 rounded-full mr-2 ${systemStatus.ai ? 'bg-cyber-blue animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-xs">AI</span>
            </div>
          </div>
        </header>
        
        {/* Main Content */}
        <div className="flex flex-1 space-x-4">
          {/* Left Panel - Dashboard */}
          <div className="w-1/3">
            <Dashboard systemStatus={systemStatus} />
          </div>
          
          {/* Center Panel - 3D Visualization */}
          <div className="flex-1 glass rounded-lg p-4 flex flex-col items-center justify-center">
            <div className="text-center mb-4">
              <h2 className="text-xl mb-2">AI CORE INTERFACE</h2>
              <div className="flex justify-center space-x-2 mb-4">
                <button
                  className={`cyber-button ${activeMode === 'gesture' ? 'bg-cyber-blue bg-opacity-20' : ''}`}
                  onClick={() => toggleMode('gesture')}
                >
                  Gesture
                </button>
                <button
                  className={`cyber-button ${activeMode === 'pose' ? 'bg-cyber-blue bg-opacity-20' : ''}`}
                  onClick={() => toggleMode('pose')}
                >
                  Pose
                </button>
                <button
                  className={`cyber-button ${activeMode === 'voice' ? 'bg-cyber-blue bg-opacity-20' : ''}`}
                  onClick={() => toggleMode('voice')}
                >
                  Voice
                </button>
              </div>
            </div>
            
            <div className="w-full h-64 glass rounded-lg p-4 mb-4 overflow-y-auto">
              <h3 className="text-sm mb-2 text-cyber-purple">AI RESPONSES</h3>
              {aiResponse ? (
                <p className="text-sm">{aiResponse}</p>
              ) : (
                <p className="text-sm text-gray-400">Awaiting command...</p>
              )}
            </div>
            
            <div className="w-full h-32 glass rounded-lg p-4">
              <h3 className="text-sm mb-2 text-cyber-purple">SYSTEM LOG</h3>
              <div className="text-xs space-y-1">
                {isInitialized ? (
                  <p className="text-green-400">All systems operational</p>
                ) : (
                  <p className="text-yellow-400">Initializing systems...</p>
                )}
                {activeMode === 'voice' && (
                  <p className="text-cyber-blue">
                    Voice Mode: {isListening ? 'Listening...' : 'Standby'}
                  </p>
                )}
                {activeMode === 'gesture' && (
                  <p className="text-cyber-blue">
                    Gesture Mode: {gestureData ? `Detected: ${gestureData}` : 'Waiting for gesture...'}
                  </p>
                )}
                {activeMode === 'pose' && (
                  <p className="text-cyber-blue">
                    Pose Mode: {poseData ? 'Tracking pose...' : 'Waiting for pose...'}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          {/* Right Panel - Controls */}
          <div className="w-1/3">
            <ControlPanel />
            <div className="mt-4">
              <VoiceInterface
                isListening={isListening}
                startListening={startListening}
                stopListening={stopListening}
                transcript={transcript}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}