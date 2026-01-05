import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function PoseModel({ landmarks, color = '#ff00ff' }) {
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
      const geometry = new THREE.SphereGeometry(0.03, 8, 8);
      const material = new THREE.MeshBasicMaterial({ color });
      const joint = new THREE.Mesh(geometry, material);
      
      // Convert normalized coordinates to 3D space
      joint.position.x = (landmark.x - 0.5) * 4;
      joint.position.y = -(landmark.y - 0.5) * 4;
      joint.position.z = landmark.z * 4;
      
      groupRef.current.add(joint);
      jointsRef.current.push(joint);
    });
    
    // Create connections between joints
    const connections = [
      // Face
      [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8],
      [9, 10], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
      [11, 12], [13, 14], [15, 16], [15, 17], [16, 18], [17, 18], [17, 19], [18, 20],
      
      // Torso
      [11, 23], [12, 24], [23, 24],
      
      // Arms
      [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [17, 19],
      [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [18, 20],
      
      // Legs
      [23, 25], [25, 27], [27, 29], [27, 31], [29, 31],
      [24, 26], [26, 28], [28, 30], [28, 32], [30, 32]
    ];
    
    connections.forEach(([start, end]) => {
      if (jointsRef.current[start] && jointsRef.current[end]) {
        const geometry = new THREE.BufferGeometry().setFromPoints([
          jointsRef.current[start].position,
          jointsRef.current[end].position
        ]);
        const material = new THREE.LineBasicMaterial({ color, linewidth: 3 });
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
        // Face
        [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8],
        [9, 10], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
        [11, 12], [13, 14], [15, 16], [15, 17], [16, 18], [17, 18], [17, 19], [18, 20],
        
        // Torso
        [11, 23], [12, 24], [23, 24],
        
        // Arms
        [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [17, 19],
        [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [18, 20],
        
        // Legs
        [23, 25], [25, 27], [27, 29], [27, 31], [29, 31],
        [24, 26], [26, 28], [28, 30], [28, 32], [30, 32]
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