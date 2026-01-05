import { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Ring } from '@react-three/drei';
import * as THREE from 'three';

export default function AICore({ position = [0, 0, 0], isActive = true }) {
  const coreRef = useRef();
  const ringsRef = useRef([]);
  const particlesRef = useRef([]);
  const [pulsePhase, setPulsePhase] = useState(0);
  
  // Create rings
  const rings = Array.from({ length: 5 }).map((_, i) => {
    const scale = 1.5 + i * 0.5;
    const rotation = [0, Math.random() * Math.PI, Math.random() * Math.PI * 0.5];
    const speed = 0.001 + Math.random() * 0.002;
    
    return { scale, rotation, speed };
  });
  
  // Create particles
  const particles = Array.from({ length: 30 }).map((_, i) => {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;
    const radius = 2 + Math.random() * 2;
    
    return {
      position: [
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      ],
      speed: 0.001 + Math.random() * 0.003,
      size: 0.05 + Math.random() * 0.1
    };
  });
  
  useFrame((state) => {
    if (!coreRef.current) return;
    
    // Rotate core
    coreRef.current.rotation.x = state.clock.elapsedTime * 0.1;
    coreRef.current.rotation.y = state.clock.elapsedTime * 0.15;
    
    // Pulse effect
    const pulseScale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    coreRef.current.scale.set(pulseScale, pulseScale, pulseScale);
    
    // Update rings
    ringsRef.current.forEach((ring, i) => {
      if (ring) {
        ring.rotation.x += rings[i].speed;
        ring.rotation.y += rings[i].speed * 0.7;
        ring.rotation.z += rings[i].speed * 0.5;
      }
    });
    
    // Update particles
    particlesRef.current.forEach((particle, i) => {
      if (particle) {
        const time = state.clock.elapsedTime;
        const offset = i * 0.1;
        
        particle.position.x = particles[i].position[0] * Math.cos(time * particles[i].speed + offset);
        particle.position.y = particles[i].position[1] * Math.sin(time * particles[i].speed + offset);
        particle.position.z = particles[i].position[2] * Math.cos(time * particles[i].speed * 0.7 + offset);
      }
    });
    
    setPulsePhase(state.clock.elapsedTime);
  });
  
  return (
    <group position={position}>
      {/* Core sphere */}
      <Sphere ref={coreRef} args={[1, 32, 32]}>
        <meshStandardMaterial
          color={isActive ? '#00ffff' : '#444444'}
          emissive={isActive ? '#00ffff' : '#222222'}
          emissiveIntensity={isActive ? 0.8 : 0.2}
          roughness={0.1}
          metalness={0.9}
          wireframe
        />
      </Sphere>
      
      {/* Inner core */}
      <Sphere args={[0.7, 16, 16]}>
        <meshStandardMaterial
          color={isActive ? '#ff00ff' : '#333333'}
          emissive={isActive ? '#ff00ff' : '#111111'}
          emissiveIntensity={isActive ? 0.6 : 0.1}
          roughness={0.2}
          metalness={0.8}
        />
      </Sphere>
      
      {/* Orbiting rings */}
      {rings.map((ring, i) => (
        <Ring
          key={i}
          ref={el => ringsRef.current[i] = el}
          args={[ring.scale, ring.scale + 0.1, 32]}
          rotation={ring.rotation}
        >
          <meshBasicMaterial
            color={i % 2 === 0 ? '#00ffff' : '#ff00ff'}
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
          />
        </Ring>
      ))}
      
      {/* Particles */}
      {particles.map((particle, i) => (
        <mesh
          key={i}
          ref={el => particlesRef.current[i] = el}
          position={particle.position}
        >
          <sphereGeometry args={[particle.size, 8, 8]} />
          <meshBasicMaterial
            color={i % 3 === 0 ? '#00ffff' : i % 3 === 1 ? '#ff00ff' : '#ff00aa'}
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}
      
      {/* Glow effect */}
      <mesh>
        <Sphere args={[1.2, 16, 16]}>
          <meshBasicMaterial
            color={isActive ? '#00ffff' : '#444444'}
            transparent
            opacity={0.1}
          />
        </Sphere>
      </mesh>
    </group>
  );
}