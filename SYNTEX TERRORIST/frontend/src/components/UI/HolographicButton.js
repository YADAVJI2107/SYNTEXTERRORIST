import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

export default function HolographicButton({ 
  position = [0, 0, 0], 
  label = 'BUTTON', 
  onClick, 
  color = '#00ffff',
  size = [1.5, 0.5, 0.2]
}) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  const handleClick = () => {
    setClicked(true);
    if (onClick) onClick();
    
    // Reset animation after click
    setTimeout(() => setClicked(false), 300);
  };

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={clicked ? '#ff00ff' : hovered ? '#ffffff' : color}
          emissive={color}
          emissiveIntensity={hovered ? 0.8 : 0.3}
          transparent
          opacity={0.8}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
      
      {/* Holographic effect overlay */}
      <mesh position={[0, 0, size[2] / 2 + 0.01]}>
        <planeGeometry args={[size[0], size[1]]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.3}
        />
      </mesh>
      
      {/* Button text */}
      <Text
        position={[0, 0, size[2] / 2 + 0.02]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        font="/fonts/orbitron-bold.woff"
      >
        {label}
      </Text>
      
      {/* Glow effect when hovered */}
      {hovered && (
        <mesh>
          <boxGeometry args={[size[0] + 0.1, size[1] + 0.1, size[2] + 0.1]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.1}
          />
        </mesh>
      )}
    </group>
  );
}