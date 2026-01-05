import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, OrbitControls, Box, Sphere } from '@react-three/drei';
import * as THREE from 'three';

function AICore() {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;
      
      // Pulsing effect
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      meshRef.current.scale.set(scale, scale, scale);
    }
  });
  
  return (
    <group>
      <Sphere
        ref={meshRef}
        args={[1, 32, 32]}
        position={[0, 0, 0]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={hovered ? '#ff00ff' : '#00ffff'}
          emissive={hovered ? '#ff00ff' : '#00ffff'}
          emissiveIntensity={0.5}
          wireframe
        />
      </Sphere>
      
      {/* Orbiting particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <Particle key={i} index={i} />
      ))}
    </group>
  );
}

function Particle({ index }) {
  const meshRef = useRef();
  const angle = (index / 20) * Math.PI * 2;
  const radius = 2;
  
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.elapsedTime;
      meshRef.current.position.x = Math.cos(angle + time * 0.5) * radius;
      meshRef.current.position.y = Math.sin(angle + time * 0.5) * radius;
      meshRef.current.position.z = Math.sin(time + index) * 0.5;
    }
  });
  
  return (
    <Sphere ref={meshRef} args={[0.05, 8, 8]}>
      <meshStandardMaterial
        color="#ff00aa"
        emissive="#ff00aa"
        emissiveIntensity={1}
      />
    </Sphere>
  );
}

function GridFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, 0]}>
      <planeGeometry args={[20, 20, 20, 20]} />
      <meshBasicMaterial color="#00ffff" wireframe opacity={0.2} transparent />
    </mesh>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={0.5} color="#00ffff" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff00ff" />
      
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade />
      
      <AICore />
      <GridFloor />
      
      <OrbitControls enableZoom={false} enablePan={false} />
    </>
  );
}

export default Scene;