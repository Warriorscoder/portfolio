"use client"
import { Text, Float, Plane } from "@react-three/drei"
import * as THREE from "three"
import { useState } from "react"

export default function ResumeSection() {
  const [hovered, setHovered] = useState(false)

  const handlePointerOver = () => setHovered(true)
  const handlePointerOut = () => setHovered(false)
  const handleClick = () => {
    window.open("/Aniket_Anand_Bharane_Resume.pdf", "_blank")
  }

  return (
    <group>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <group 
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
          position={[0, 0, 0]}
        >
          {/* Document Paper */}
          <Plane args={[1.5, 2]} position={[0, 0, -0.2]}>
            <meshPhysicalMaterial 
              color={hovered ? "#f0f0f0" : "#ffffff"} 
              transmission={0.2}
              transparent
              opacity={0.9}
              roughness={0.1}
              emissive={hovered ? "#ffffff" : "#000000"}
              emissiveIntensity={hovered ? 0.2 : 0}
              side={THREE.DoubleSide}
            />
          </Plane>

          {/* Document Content Simulation */}
          <Text
            position={[0, 0.7, 0]}
            fontSize={0.1}
            color="#333333"
            anchorX="center"
            anchorY="middle"
          >
            RESUME
          </Text>
          
          <Text
            position={[0, 0.4, 0]}
            fontSize={0.06}
            color="#666666"
            anchorX="center"
            anchorY="middle"
            maxWidth={1.2}
            lineHeight={1.5}
          >
            Aniket Anand Bharane
          </Text>

          {/* Fake lines */}
          {[0.1, -0.1, -0.3, -0.5, -0.7].map((y, i) => (
            <Plane key={i} args={[1.2, 0.02]} position={[0, y, 0]}>
              <meshBasicMaterial color="#cccccc" />
            </Plane>
          ))}

          {/* Hover overlay text */}
          {hovered && (
            <Text
              position={[0, -0.9, 0.1]}
              fontSize={0.08}
              color="#0066ff"
              anchorX="center"
              anchorY="middle"
            >
              CLICK TO DOWNLOAD
            </Text>
          )}
        </group>
      </Float>
    </group>
  )
}
