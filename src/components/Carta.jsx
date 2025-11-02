import { memo, useEffect } from 'react'
import { motion as Motion } from 'framer-motion'

const Carta = memo(function Carta({
  title,
  message,
  onAdvance,
  isLast,
  indexKey,
  playPaperSound,
}) {
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      playPaperSound?.()
    }, 380)

    return () => {
      window.clearTimeout(timeout)
    }
  }, [indexKey, playPaperSound])

  return (
    <div
      className="relative flex w-full items-center justify-center px-4 sm:px-6"
      style={{ perspective: '1600px' }}
    >
      <AnimateCard
        key={`carta-${indexKey}`}
        title={title}
        message={message}
        onAdvance={onAdvance}
        isLast={isLast}
      />
    </div>
  )
})

const AnimateCard = ({ title, message, onAdvance, isLast }) => (
  <Motion.div
    initial={{ rotateY: 75, opacity: 0 }}
    animate={{ rotateY: 0, opacity: 1 }}
    exit={{ rotateY: -60, opacity: 0 }}
    transition={{ duration: 1.2, ease: [0.26, 0.72, 0.17, 0.99] }}
    style={{ transformStyle: 'preserve-3d' }}
    className="w-full max-w-2xl"
  >
    <Motion.article
      className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-white/95 via-lunar-pearl/85 to-lunar-lilac/55 p-10 shadow-moon ring-1 ring-white/60 backdrop-blur-2xl sm:p-12"
      animate={{
        y: [0, -14, 0],
        rotateX: [0, 2, 0],
        rotateZ: [0, -0.6, 0],
      }}
      transition={{ duration: 8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.45),transparent_60%)] opacity-80" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(207,217,238,0.2)0%,rgba(255,255,255,0.15)45%,rgba(217,204,237,0.2)100%)] mix-blend-screen" />
      <div className="relative space-y-6 text-left text-[#322645]">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.45em] text-[#6e5a92]/80">dedicada à nightmoon</p>
          <h2 className="font-script text-4xl text-lunar-lilac drop-shadow-sm sm:text-5xl">{title}</h2>
        </header>
        <p className="font-serif text-[1.45rem] leading-relaxed text-[#3b2f55] sm:text-[1.6rem]">
          {message}
        </p>
        {!isLast && (
          <div className="pt-4">
            <button
              type="button"
              onClick={onAdvance}
              className="inline-flex items-center rounded-full border border-white/60 bg-gradient-to-r from-lunar-lilac/40 via-white/65 to-lunar-silver/55 px-8 py-3 text-sm font-semibold uppercase tracking-[0.35em] text-[#352547] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lunar-lilac hover:shadow-lg hover:shadow-lunar-lilac/35"
            >
              Abrir próxima carta
            </button>
          </div>
        )}
        {isLast && (
          <p className="pt-4 text-center text-sm uppercase tracking-[0.4em] text-[#6e5a92]/70">
            A última carta repousa em silêncio.
          </p>
        )}
      </div>
    </Motion.article>
  </Motion.div>
)

export default Carta
