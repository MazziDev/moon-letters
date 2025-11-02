import { memo, useRef } from 'react'
import { motion as Motion } from 'framer-motion'

const Background = memo(() => {
  const particlesRef = useRef(null)

  if (!particlesRef.current) {
    particlesRef.current = Array.from({ length: 28 }, (_, index) => ({
      id: index,
      size: Math.random() * 8 + 4,
      left: Math.random() * 100,
      top: Math.random() * 100,
      duration: 14 + Math.random() * 12,
      delay: Math.random() * 8,
    }))
  }

  const particles = particlesRef.current

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="paper-fiber-overlay" aria-hidden="true" />
      <div className="moonlight-overlay" aria-hidden="true" />
      <Motion.div
        aria-hidden="true"
        className="absolute -left-1/3 -top-1/2 h-[70vh] w-[60vw] rounded-full bg-white/25 blur-[140px]"
        animate={{
          x: ['-8%', '10%', '-4%'],
          y: ['-6%', '12%', '-2%'],
          opacity: [0.35, 0.55, 0.3],
        }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
      />
      <Motion.div
        aria-hidden="true"
        className="absolute bottom-[-35%] right-[-25%] h-[65vh] w-[55vw] rounded-full bg-lunar-lilac/30 blur-[180px]"
        animate={{
          x: ['12%', '-6%', '14%'],
          opacity: [0.28, 0.5, 0.32],
        }}
        transition={{ duration: 32, repeat: Infinity, ease: 'easeInOut' }}
      />
      {particles.map((particle) => (
        <Motion.span
          key={particle.id}
          aria-hidden="true"
          className="absolute rounded-full bg-white/60 shadow-[0_0_12px_rgba(255,255,255,0.4)]"
          style={{
            left: `${particle.left}%`,
            top: `${particle.top}%`,
            width: particle.size,
            height: particle.size,
          }}
          animate={{
            y: ['0%', '-12%', '0%'],
            opacity: [0.15, 0.7, 0.18],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
})

export default Background
