import { useEffect, useRef } from 'react'

interface Node {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  magenta: boolean
}

export function NeuralField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const nodes: Node[] = []
    let frame = 0
    let running = true
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const seed = () => {
      nodes.length = 0
      const count = window.innerWidth < 720 ? 32 : 58
      for (let i = 0; i < count; i += 1) {
        nodes.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: Math.random() * 1.7 + 0.7,
          magenta: Math.random() > 0.62,
        })
      }
    }

    const draw = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      context.clearRect(0, 0, width, height)
      const maxDist = width < 720 ? 120 : 160

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i]
        if (!a) continue
        if (!reduce.matches) {
          a.x += a.vx
          a.y += a.vy
          if (a.x < -20 || a.x > width + 20) a.vx *= -1
          if (a.y < -20 || a.y > height + 20) a.vy *= -1
        }
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j]
          if (!b) continue
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.hypot(dx, dy)
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.42
            context.strokeStyle = a.magenta || b.magenta
              ? `rgba(255, 90, 200, ${alpha * 0.75})`
              : `rgba(110, 230, 255, ${alpha})`
            context.lineWidth = 1
            context.beginPath()
            context.moveTo(a.x, a.y)
            context.lineTo(b.x, b.y)
            context.stroke()
          }
        }
      }

      for (const node of nodes) {
        context.beginPath()
        context.fillStyle = node.magenta ? 'rgba(255, 77, 206, 0.9)' : 'rgba(94, 239, 255, 0.9)'
        context.arc(node.x, node.y, node.r, 0, Math.PI * 2)
        context.fill()
      }
    }

    const loop = () => {
      if (!running) return
      draw()
      if (!reduce.matches && document.visibilityState === 'visible') {
        frame = window.requestAnimationFrame(loop)
      }
    }

    const onResize = () => {
      resize()
      seed()
      draw()
    }

    resize()
    seed()
    loop()
    window.addEventListener('resize', onResize)
    const onMotion = () => {
      window.cancelAnimationFrame(frame)
      loop()
    }
    reduce.addEventListener('change', onMotion)

    return () => {
      running = false
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      reduce.removeEventListener('change', onMotion)
    }
  }, [])

  return <canvas ref={ref} className="neural" aria-hidden="true" />
}
