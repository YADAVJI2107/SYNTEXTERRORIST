import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function HandModel({ landmarks, color = '#00ffff' }) {
  const groupRef = useRef();
  const jointsRef = useRef([]);
  const bonesRef = useRef([]);
  
  useEffect(() => {
    if (!landmarks || landmarks.length === 0) return;
    
    // Clear previous joints and bones
    while (groupRef.current.children.length > 0) {
      groupRef.current.remove(groupRef.current.children[0]);
    }
    jointsRef.current = [];
    bonesRef.current = [];
    
    // Create joints for each landmark
    landmarks.forEach((landmark, i) => {
      const geometry = new THREE.SphereGeometry(0.02, 8, 8);
      const material = new THREE.MeshBasicMaterial({ color });
      const joint = new THREE.Mesh(geometry, material);
      
      // Convert normalized coordinates to 3D space
      joint.position.x = (landmark.x - 0.5) * 2;
      joint.position.y = -(landmark.y - 0.5) * 2;
      joint.position.z = landmark.z * 2;
      
      groupRef.current.add(joint);
      jointsRef.current.push(joint);
    });
    
    // Create connections between joints
    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
      [0, 5], [5, 6], [6, 7], [7, 8], // Index finger
      [5, 9], [9, 10], [10, 11], [11, 12], // Middle finger
      [9, 13], [13, 14], [14, 15], [15, 16], // Ring finger
      [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
      [0, 17] // Palm
    ];
    
    connections.forEach(([start, end]) => {
      if (jointsRef.current[start] && jointsRef.current[end]) {
        const geometry = new THREE.BufferGeometry().setFromPoints([
          jointsRef.current[start].position,
          jointsRef.current[end].position
        ]);
        const material = new THREE.LineBasicMaterial({ color, linewidth: 2 });
        const bone = new THREE.Line(geometry, material);
        
        groupRef.current.add(bone);
        bonesRef.current.push(bone);
      }
    });
  }, [landmarks, color]);
  
  useFrame(() => {
    // Update connections if landmarks change
    if (landmarks && landmarks.length > 0 && bonesRef.current.length > 0) {
      const connections = [
        [0, 1], [1, 2], [2, 3], [3, 4],
        [0, 5], [5, 6], [6, 7], [7, 8],
        [5, 9], [9, 10], [10, 11], [11, 12],
        [9, 13], [13, 14], [14, 15], [15, 16],
        [13, 17], [17, 18], [18, 19], [19, 20],
        [0, 17]
      ];
      
      connections.forEach(([start, end], i) => {
        if (jointsRef.current[start] && jointsRef.current[end] && bonesRef.current[i]) {
          const positions = bonesRef.current[i].geometry.attributes.position.array;
          positions[0] = jointsRef.current[start].position.x;
          positions[1] = jointsRef.current[start].position.y;
          positions[2] = jointsRef.current[start].position.z;
          positions[3] = jointsRef.current[end].position.x;
          positions[4] = jointsRef.current[end].position.y;
          positions[5] = jointsRef.current[end].position.z;
          bonesRef.current[i].geometry.attributes.position.needsUpdate = true;
        }
      });
    }
  });
  
  return <group ref={groupRef} />;
}