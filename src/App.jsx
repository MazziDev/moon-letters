import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'

import Background from './components/Background.jsx'
import Carta from './components/Carta.jsx'

const App = () => {
  const cards = useMemo(
    () => [
      {
        title: 'Sob a primeira lua',
        message:
          'Entre véus de névoa violeta, seu nome se acende como constelação tímida. Escuto o rumor das marés sedosas, prometendo guardar cada sussurro que a noite lhe confia.',
      },
      {
        title: 'Quando a noite respira',
        message:
          'A brisa leva pétalas de prata e devolve promessas de abrigo. Cada batida distante ecoa um segredo cintilante, bordado em silêncio sobre um céu que só existe para nós.',
      },
      {
        title: 'Entre mares de cetim',
        message:
          'No balanço de uma maré lilás, deixo recados em garrafas de âmbar. Elas chegam aos seus olhos como pequenos faróis, guiando meus suspiros até o abrigo da sua noite.',
      },
      {
        title: 'Sob o ciclo crescente',
        message:
          'Vejo pétalas suspensas no ar, rodopiando em promessas de quietude. Cada volta guarda um juramento suave: o de que meus sonhos procuram sempre a sombra do seu luar.',
      },
      {
        title: 'No abraço da última névoa',
        message:
          'Deixo repousar nas suas mãos a fé macia de quem dança com o luar. Se o mundo adormece, que seja para ouvir seu riso refletido nas marés de vidro da madrugada.',
      },
    ],
    [],
  )

  const [currentCard, setCurrentCard] = useState(0)
  const [showFinalMessage, setShowFinalMessage] = useState(false)

  const audioContextRef = useRef(null)
  const ambientNodesRef = useRef(null)
  const ambientStartedRef = useRef(false)

  const ensureAudioContext = useCallback(async () => {
    if (audioContextRef.current) {
      if (audioContextRef.current.state === 'suspended') {
        try {
          await audioContextRef.current.resume()
        } catch (error) {
          console.warn('Não foi possível retomar o áudio ambiente.', error)
        }
      }
      return audioContextRef.current
    }

    const context = new (window.AudioContext || window.webkitAudioContext)()

    if (context.state === 'suspended') {
      try {
        await context.resume()
      } catch (error) {
        console.warn('O contexto de áudio aguarda uma interação do usuário.', error)
      }
    }

    audioContextRef.current = context
    return context
  }, [])

  const playAmbient = useCallback(async () => {
    if (ambientStartedRef.current) return

    const context = await ensureAudioContext()
    const bufferSize = Math.floor(context.sampleRate * 4.5)
    const buffer = context.createBuffer(1, bufferSize, context.sampleRate)
    const data = buffer.getChannelData(0)

    for (let i = 0; i < bufferSize; i += 1) {
      const progress = i / bufferSize
      const envelope = 0.22 + 0.12 * Math.sin(progress * Math.PI * 2)
      data[i] = (Math.random() * 2 - 1) * envelope
    }

    const source = context.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 750
    filter.Q.value = 0.8

    const gain = context.createGain()
    gain.gain.value = 0.08

    const lfo = context.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 0.085

    const lfoGain = context.createGain()
    lfoGain.gain.value = 0.04

    lfo.connect(lfoGain).connect(gain.gain)

    source.connect(filter).connect(gain).connect(context.destination)

    source.start(0)
    lfo.start(0)

    ambientNodesRef.current = { source, lfo }
    ambientStartedRef.current = true
  }, [ensureAudioContext])

  const playPaperSound = useCallback(async () => {
    try {
      const context = await ensureAudioContext()

      const duration = 0.48
      const frameCount = Math.floor(context.sampleRate * duration)
      const buffer = context.createBuffer(1, frameCount, context.sampleRate)
      const data = buffer.getChannelData(0)

      for (let i = 0; i < frameCount; i += 1) {
        const progress = i / frameCount
        const decay = Math.pow(1 - progress, 1.9)
        const flutter = Math.sin(progress * Math.PI * 1.6)
        const whisperNoise = (Math.random() * 2 - 1) * 0.55
        const softBrush = (Math.random() * 2 - 1) * 0.28
        data[i] = (whisperNoise * 0.6 + softBrush * 0.4) * decay * (0.35 + flutter * 0.25)
      }

      const source = context.createBufferSource()
      source.buffer = buffer

      const lowPass = context.createBiquadFilter()
      lowPass.type = 'lowpass'
      lowPass.frequency.value = 1350
      lowPass.Q.value = 0.7

      const highPass = context.createBiquadFilter()
      highPass.type = 'highpass'
      highPass.frequency.value = 220
      highPass.Q.value = 0.6

      const gain = context.createGain()
      gain.gain.value = 0.18

      gain.gain.setValueAtTime(0.0, context.currentTime)
      gain.gain.linearRampToValueAtTime(0.18, context.currentTime + 0.06)
      gain.gain.linearRampToValueAtTime(0.08, context.currentTime + duration - 0.1)
      gain.gain.linearRampToValueAtTime(0.0, context.currentTime + duration)

      source.connect(lowPass).connect(highPass).connect(gain).connect(context.destination)
      source.start(0)
    } catch (error) {
      console.warn('O som de papel aguardará uma interação do usuário.', error)
    }
  }, [ensureAudioContext])

  useEffect(() => {
    const handleFirstInteraction = () => {
      playAmbient().catch(() => null)
    }

    window.addEventListener('pointerdown', handleFirstInteraction, { once: true })
    window.addEventListener('keydown', handleFirstInteraction, { once: true })

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction)
      window.removeEventListener('keydown', handleFirstInteraction)
    }
  }, [playAmbient])

  useEffect(() => {
    if (currentCard === cards.length - 1) {
      const timeout = window.setTimeout(() => setShowFinalMessage(true), 1200)
      return () => window.clearTimeout(timeout)
    }

    setShowFinalMessage(false)
    return undefined
  }, [cards.length, currentCard])

  useEffect(() => {
    return () => {
      ambientNodesRef.current?.source?.stop?.(0)
      ambientNodesRef.current?.lfo?.stop?.(0)
      audioContextRef.current?.close?.()
    }
  }, [])

  const handleAdvance = useCallback(() => {
    setCurrentCard((index) => Math.min(index + 1, cards.length - 1))
  }, [cards.length])

  const handleRestart = useCallback(() => {
    setCurrentCard(0)
  }, [])

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Background />
      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center sm:px-10">
        <Motion.h1
          className="font-script text-5xl text-[#4a3568] drop-shadow-sm sm:text-6xl"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        >
          Cartas da Lua
        </Motion.h1>
        <Motion.p
          className="mt-4 max-w-xl text-lg uppercase tracking-[0.4em] text-[#6f5a91]/80"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.82, y: 0 }}
          transition={{ delay: 0.2, duration: 1.1, ease: 'easeOut' }}
        >
          Um livro místico de versos para nightmoon
        </Motion.p>

        <section className="mt-12 w-full max-w-3xl">
          <AnimatePresence mode="wait">
            <Carta
              key={currentCard}
              indexKey={currentCard}
              title={cards[currentCard].title}
              message={cards[currentCard].message}
              isLast={currentCard === cards.length - 1}
              onAdvance={handleAdvance}
              playPaperSound={playPaperSound}
            />
          </AnimatePresence>
        </section>

        <AnimatePresence>
          {showFinalMessage && (
            <Motion.div
              key="final-message"
              className="mt-10 max-w-2xl rounded-3xl bg-white/65 px-8 py-6 text-center text-[#301f47] shadow-lg shadow-lunar-lilac/35 ring-1 ring-white/60 backdrop-blur-xl"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 1, ease: 'easeOut' }}
            >
              <p className="font-serif text-2xl leading-relaxed">
                “Algumas palavras não precisam de sol — só de uma lua que escute.”
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center rounded-full border border-transparent bg-gradient-to-r from-lunar-silver/40 via-white/70 to-lunar-lilac/55 px-6 py-3 text-sm font-semibold uppercase tracking-[0.32em] text-[#36254b] transition hover:border-white/70 hover:shadow-lg hover:shadow-lunar-lilac/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lunar-lilac"
                >
                  Reabrir as cartas
                </button>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App
