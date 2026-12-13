"use client"
import { Text, Float, Cylinder, Plane } from "@react-three/drei"
import * as THREE from "three"
import { useState } from "react"

export default function ContactSection() {
  const [hovered, setHovered] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const handlePointerOver = () => setHovered(true)
  const handlePointerOut = () => setHovered(false)
  
  const handleClick = () => {
    // Open a mailto link as the simplest contact form for now
    window.location.href = "mailto:aniketbharane2004@gmail.com"
  }

  return (
    <group>
      <Text
        position={[0, 1.2, 0]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        CONTACT
      </Text>

      {/* Message in a Bottle Concept */}
      <Float speed={1.5} rotationIntensity={1} floatIntensity={1} position={[0, -0.5, 0]}>
        <group
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        >
          {/* Small Bottle */}
          <Cylinder args={[0.3, 0.4, 1.2, 32]} rotation={[0, 0, Math.PI / 8]}>
            <meshPhysicalMaterial 
              color="#ffffff" 
              transmission={0.9} 
              opacity={0.8} 
              transparent 
              roughness={0.1} 
              ior={1.5}
            />
            
            {/* The Message Paper inside */}
            <Plane args={[0.4, 0.8]} position={[0, 0, 0]} rotation={[0, Math.PI / 4, 0]}>
              <meshBasicMaterial color="#ffeedd" side={THREE.DoubleSide} />
            </Plane>

            {/* Cork */}
            <Cylinder args={[0.15, 0.15, 0.2, 16]} position={[0, 0.7, 0]}>
              <meshStandardMaterial color="#8b5a2b" roughness={0.9} />
            </Cylinder>
          </Cylinder>

          <Text
            position={[0, -1.2, 0]}
            fontSize={0.08}
            color={hovered ? "#00ffcc" : "#a0a0a0"}
            anchorX="center"
            anchorY="middle"
          >
            {hovered ? "SEND A MESSAGE" : "MESSAGE IN A BOTTLE"}
          </Text>

          <Text
            position={[0, -1.5, 0]}
            fontSize={0.06}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
          >
            aniketbharane2004@gmail.com
          </Text>
        </group>
      </Float>
    </group>
  )
}
