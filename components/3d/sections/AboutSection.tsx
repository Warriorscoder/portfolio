"use client"
import { Text, Float, Box } from "@react-three/drei"

export default function AboutSection() {
  return (
    <group>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <Box args={[2.5, 1.2, 0.05]} position={[0, 0, -0.5]}>
          <meshPhysicalMaterial 
            color="#ffffff" 
            transmission={0.5} 
            opacity={0.3} 
            transparent 
            roughness={0.2} 
          />
        </Box>
        <Text
          position={[-1, 0.3, 0]}
          fontSize={0.2}
          color="#ffffff"
          anchorX="left"
          anchorY="middle"
        >
          ABOUT ME
        </Text>
        <Text
          position={[-1, 0, 0]}
          fontSize={0.06}
          color="#dddddd"
          anchorX="left"
          anchorY="top"
          maxWidth={2}
          lineHeight={1.5}
        >
          Specialized in Next.js, TypeScript, API-driven architectures,{"\n"}
          dashboard systems, and modern SaaS platforms.{"\n"}
          Engineered with a product-focused, systematic mindset.
        </Text>
      </Float>
    </group>
  )
}
