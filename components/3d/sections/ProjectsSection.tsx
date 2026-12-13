"use client"
import { Text, Float, Box, Sphere, Torus, Octahedron } from "@react-three/drei"
import { projects } from "@/data/projects"
import { useState } from "react"

export default function ProjectsSection() {
  const [hovered, setHovered] = useState<number | null>(null)

  const shapes = [
    (props: any) => <Box args={[0.5, 0.5, 0.5]} {...props} />,
    (props: any) => <Octahedron args={[0.3]} {...props} />,
    (props: any) => <Torus args={[0.3, 0.1, 16, 32]} {...props} />,
  ]

  return (
    <group>
      <Text
        position={[0, 1.2, 0]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        PROJECTS
      </Text>

      <group position={[0, 0, 0]}>
        {projects.map((project, index) => {
          const Shape = shapes[index % shapes.length]
          const yPos = 0.2 - index * 0.8
          const isHovered = hovered === project.id

          return (
            <group 
              key={project.id} 
              position={[0, yPos, 0]}
              onPointerOver={() => setHovered(project.id)}
              onPointerOut={() => setHovered(null)}
            >
              <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                {/* 3D Representation of Project */}
                <group position={[-1, 0, -0.2]}>
                  <Shape>
                    <meshPhysicalMaterial 
                      color={isHovered ? "#00ffcc" : "#ffffff"} 
                      transmission={0.8}
                      opacity={0.8}
                      transparent
                      roughness={0.1}
                      emissive={isHovered ? "#00ffcc" : "#000000"}
                      emissiveIntensity={isHovered ? 0.5 : 0}
                    />
                  </Shape>
                </group>

                {/* Project Details */}
                <group position={[-0.2, 0, 0]}>
                  <Text
                    position={[0, 0.15, 0]}
                    fontSize={0.12}
                    color={isHovered ? "#00ffcc" : "#ffffff"}
                    anchorX="left"
                    anchorY="middle"
                  >
                    {project.title}
                  </Text>
                  <Text
                    position={[0, -0.05, 0]}
                    fontSize={0.06}
                    color="#a0a0a0"
                    anchorX="left"
                    anchorY="top"
                    maxWidth={2}
                    lineHeight={1.2}
                  >
                    {project.description.substring(0, 100)}...
                  </Text>
                </group>
              </Float>
            </group>
          )
        })}
      </group>
    </group>
  )
}
