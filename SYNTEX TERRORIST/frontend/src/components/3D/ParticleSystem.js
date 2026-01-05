import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function ParticleSystem({ 
  count = 500, 
  color = '#00ffff', 
  size = 0.05,
  area = [5, 5, 5],
  speed = 0.01
}) {
  const meshRef = useRef();
  
  // Generate random positions for particles
  const [positions, colors, sizes] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    
    const colorObj = new THREE.Color(color);
    
    for (let i = 0; i < count; i++) {
      // Random position within the specified area
      positions[i * 3] = (Math.random() - 0.5) * area[0];
      positions[i * 3 + 1] = (Math.random() - 0.5) * area[1];
      positions[i * 3 + 2] = (Math.random() - 0.5) * area[2];
      
      // Random color variations
      colors[i * 3] = colorObj.r + (Math.random() - 0.5) * 0.2;
      colors[i * 3 + 1] = colorObj.g + (Math.random() - 0.5) * 0.2;
      colors[i * 3 + 2] = colorObj.b + (Math.random() - 0.5) * 0.2;
      
      // Random size variations
      sizes[i] = size * (0.5 + Math.random() * 0.5);
    }
    
    return [positions, colors, sizes];
  }, [count, color, size, area]);
  
  // Animation
  useFrame((state) => {
    if (!meshRef.current) return;
    
    const positions = meshRef.current.geometry.attributes.position.array;
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Move particles
      positions[i3] += Math.sin(state.clock.elapsedTime * speed + i) * 0.01;
      positions[i3 + 1] += Math.cos(state.clock.elapsedTime * speed + i) * 0.01;
      positions[i3 + 2] += Math.sin(state.clock.elapsedTime * speed * 0.5 + i) * 0.01;
      
      // Wrap particles around the area
      if (Math.abs(positions[i3]) > area[0] / 2) positions[i3] *= -1;
      if (Math.abs(positions[i3 + 1]) > area[1] / 2) positions[i3 + 1] *= -1;
      if (Math.abs(positions[i3 + 2]) > area[2] / 2) positions[i3 + 2] *= -1;
    }
    
    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });
  
  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}