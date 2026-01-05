import { useState, useRef, useEffect } from 'react';
import { Pose } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';

export function usePose() {
  const [poseData, setPoseData] = useState(null);
  const poseRef = useRef(null);
  const cameraRef = useRef(null);
  const previousPoseRef = useRef(null);

  const initPose = async (videoElement) => {
    if (!videoElement) return;

    poseRef.current = new Pose({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
      },
    });

    poseRef.current.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    poseRef.current.onResults(onPoseResults);

    cameraRef.current = new Camera(videoElement, {
      onFrame: async () => {
        if (poseRef.current && videoElement.readyState === 4) {
          await poseRef.current.send({ image: videoElement });
        }
      },
      width: 640,
      height: 480,
    });

    cameraRef.current.start();
  };

  const onPoseResults = (results) => {
    if (results.poseLandmarks) {
      const pose = analyzePose(results.poseLandmarks);
      setPoseData(pose);
      previousPoseRef.current = results.poseLandmarks;
    } else {
      setPoseData(null);
    }
  };

  const analyzePose = (landmarks) => {
    // Extract key body parts
    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];
    const leftElbow = landmarks[13];
    const rightElbow = landmarks[14];
    const leftWrist = landmarks[15];
    const rightWrist = landmarks[16];
    const leftHip = landmarks[23];
    const rightHip = landmarks[24];
    const leftKnee = landmarks[25];
    const rightKnee = landmarks[26];
    const leftAnkle = landmarks[27];
    const rightAnkle = landmarks[28];
    
    // Calculate poses
    const armsRaised = leftWrist.y < leftShoulder.y && rightWrist.y < rightShoulder.y;
    const leftArmRaised = leftWrist.y < leftShoulder.y;
    const rightArmRaised = rightWrist.y < rightShoulder.y;
    
    const squatting = leftKnee.y > leftHip.y && rightKnee.y > rightHip.y;
    const jumping = previousPoseRef.current && 
                   landmarks[23].y < previousPoseRef.current[23].y - 0.05;
    
    const leftArmExtended = Math.abs(leftWrist.x - leftShoulder.x) > 0.3;
    const rightArmExtended = Math.abs(rightWrist.x - rightShoulder.x) > 0.3;
    
    const tPose = leftArmExtended && rightArmExtended && !armsRaised;
    
    return {
      armsRaised,
      leftArmRaised,
      rightArmRaised,
      squatting,
      jumping,
      tPose,
      leftArmExtended,
      rightArmExtended
    };
  };

  return { poseData, initPose };
}