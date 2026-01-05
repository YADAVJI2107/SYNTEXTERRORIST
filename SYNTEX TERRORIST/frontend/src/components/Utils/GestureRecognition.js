import { useState, useRef, useEffect } from 'react';
import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

export function useGestureRecognition() {
  const [gestureData, setGestureData] = useState(null);
  const [handLandmarks, setHandLandmarks] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState(null);
  
  const handsRef = useRef(null);
  const cameraRef = useRef(null);
  const videoRef = useRef(null);

  const initGestureRecognition = async (videoElement) => {
    if (!videoElement) {
      setError('Video element is required');
      return;
    }

    videoRef.current = videoElement;

    try {
      handsRef.current = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        },
      });

      handsRef.current.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      handsRef.current.onResults(onHandsResults);

      cameraRef.current = new Camera(videoElement, {
        onFrame: async () => {
          if (handsRef.current && videoElement.readyState === 4) {
            await handsRef.current.send({ image: videoElement });
          }
        },
        width: 640,
        height: 480,
      });

      cameraRef.current.start();
      setIsInitialized(true);
    } catch (err) {
      setError(`Failed to initialize gesture recognition: ${err.message}`);
    }
  };

  const onHandsResults = (results) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      setHandLandmarks(landmarks);
      
      const gesture = recognizeGesture(landmarks);
      setGestureData(gesture);
    } else {
      setHandLandmarks(null);
      setGestureData(null);
    }
  };

  const recognizeGesture = (landmarks) => {
    if (!landmarks || landmarks.length === 0) return null;

    // Get key landmark positions
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];
    
    const thumbIP = landmarks[3];
    const indexPIP = landmarks[6];
    const middlePIP = landmarks[10];
    const ringPIP = landmarks[14];
    const pinkyPIP = landmarks[18];
    
    // Check which fingers are extended
    const isThumbExtended = thumbTip.y < thumbIP.y;
    const isIndexExtended = indexTip.y < indexPIP.y;
    const isMiddleExtended = middleTip.y < middlePIP.y;
    const isRingExtended = ringTip.y < ringPIP.y;
    const isPinkyExtended = pinkyTip.y < pinkyPIP.y;
    
    // Calculate hand orientation
    const palmNormal = calculatePalmNormal(landmarks);
    const isPalmFacingCamera = palmNormal.z > 0.5;
    
    // Recognize gestures based on finger positions and orientation
    if (isThumbExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      return { name: 'thumbs_up', confidence: 0.9 };
    } else if (!isThumbExtended && isIndexExtended && isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      return { name: 'peace', confidence: 0.9 };
    } else if (!isThumbExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      return { name: 'fist', confidence: 0.9 };
    } else if (isThumbExtended && isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended) {
      return { name: 'open_palm', confidence: 0.9 };
    } else if (!isThumbExtended && isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      return { name: 'pointing', confidence: 0.9 };
    } else if (isThumbExtended && isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      return { name: 'gun', confidence: 0.9 };
    } else if (!isThumbExtended && isIndexExtended && isMiddleExtended && isRingExtended && !isPinkyExtended) {
      return { name: 'three', confidence: 0.9 };
    } else if (isThumbExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended && isPinkyExtended) {
      return { name: 'shaka', confidence: 0.9 };
    } else if (isPalmFacingCamera && isThumbExtended && isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended) {
      return { name: 'stop', confidence: 0.8 };
    } else if (!isThumbExtended && isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended) {
      return { name: 'ok', confidence: 0.8 };
    }
    
    return { name: 'unknown', confidence: 0.5 };
  };

  const calculatePalmNormal = (landmarks) => {
    // Use wrist, middle finger MCP, and index finger MCP to calculate palm normal
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const indexMcp = landmarks[5];
    
    // Create vectors
    const v1 = {
      x: middleMcp.x - wrist.x,
      y: middleMcp.y - wrist.y,
      z: middleMcp.z - wrist.z
    };
    
    const v2 = {
      x: indexMcp.x - wrist.x,
      y: indexMcp.y - wrist.y,
      z: indexMcp.z - wrist.z
    };
    
    // Calculate cross product to get normal
    const normal = {
      x: v1.y * v2.z - v1.z * v2.y,
      y: v1.z * v2.x - v1.x * v2.z,
      z: v1.x * v2.y - v1.y * v2.x
    };
    
    // Normalize
    const length = Math.sqrt(normal.x * normal.x + normal.y * normal.y + normal.z * normal.z);
    return {
      x: normal.x / length,
      y: normal.y / length,
      z: normal.z / length
    };
  };

  const stopGestureRecognition = () => {
    if (cameraRef.current) {
      cameraRef.current.stop();
    }
  };

  return { 
    gestureData, 
    handLandmarks,
    isInitialized,
    error,
    initGestureRecognition, 
    stopGestureRecognition 
  };
}