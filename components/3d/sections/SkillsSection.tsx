"use client"
import { Text, Float, Sphere, MeshDistortMaterial } from "@react-three/drei"

const skills = [
  "Next.js", "TypeScript", "React", "Tailwind CSS",
  "Node.js", "PostgreSQL", "MongoDB", "Redux", "Framer Motion"
]

export default function SkillsSection() {
  return (
    <group>
      <Text
        position={[0, 1, 0]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        SKILLS
      </Text>

      <group position={[0, 0, 0]}>
        {skills.map((skill, index) => {
          // Arrange bubbles in a semi-random pattern or a grid
          const radius = 1.2
          const angle = (index / skills.length) * Math.PI * 2
          const yOffset = Math.sin(index * 2) * 0.5
          const xPos = Math.cos(angle) * radius
          const zPos = Math.sin(angle) * radius - 0.5

          return (
            <Float
              key={skill}
              speed={2 + Math.random()}
              rotationIntensity={1}
              floatIntensity={2}
              position={[xPos, yOffset, zPos]}
            >
              <Sphere args={[0.25, 32, 32]}>
                <MeshDistortMaterial
                  color="#ffffff"
                  transparent
                  opacity={0.3}
                  transmission={0.9}
                  roughness={0.1}
                  distort={0.3}
                  speed={2}
                />
              </Sphere>
              <Text
                position={[0, 0, 0]}
                fontSize={0.06}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
                outlineWidth={0.005}
                outlineColor="#000000"
              >
                {skill}
              </Text>
            </Float>
          )
        })}
      </group>
    </group>
  )
}
