"use client"
import { Text, Line, Float } from "@react-three/drei"
import { experiences } from "@/data/experience"
import * as THREE from "three"

export default function ExperienceSection() {
  return (
    <group>
      <Text
        position={[-1, 1, 0]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="left"
        anchorY="middle"
      >
        EXPERIENCE
      </Text>

      {/* Vertical Timeline Line */}
      <Line
        points={[[0, 0.8, -0.5], [0, -2, -0.5]]}
        color="#00ffcc"
        lineWidth={2}
        dashed
        dashScale={5}
        dashSize={0.1}
        dashOffset={0}
      />

      {experiences.map((exp, index) => {
        // Distribute experiences vertically along the line
        const yPos = 0.5 - index * 1
        return (
          <group key={exp.id} position={[0, yPos, 0]}>
            <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
              {/* Timeline dot */}
              <mesh position={[0, 0, -0.5]}>
                <circleGeometry args={[0.05, 16]} />
                <meshBasicMaterial color="#00ffcc" />
              </mesh>

              {/* Experience Card */}
              <group position={[0.2, 0, 0]}>
                <Text
                  position={[0, 0.15, 0]}
                  fontSize={0.12}
                  color="#ffffff"
                  anchorX="left"
                  anchorY="middle"
                >
                  {exp.role}
                </Text>
                <Text
                  position={[0, 0, 0]}
                  fontSize={0.08}
                  color="#a0a0a0"
                  anchorX="left"
                  anchorY="middle"
                >
                  {exp.company} • {exp.duration}
                </Text>
              </group>
            </Float>
          </group>
        )
      })}
    </group>
  )
}
