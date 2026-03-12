'use client'
import { useEffect, useRef } from 'react'
import styles from '../styles/Characters.module.css'

export default function Characters({ formState, mousePos }) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const stateRef = useRef(formState)
  const mousePosRef = useRef(mousePos)

  const lv = useRef({
    groupLean: 0, groupLeanTarget: 0,
    eyeLookX: 0, eyeLookXTarget: 0,
    eyeLookY: 0, eyeLookYTarget: 0,
    eyeOpen: 1, eyeOpenTarget: 1,
    browRaise: 0, browRaiseTarget: 0,
    breathe: 0, // subtle scale pulse
    t: 0,
  })

  useEffect(() => { stateRef.current = formState }, [formState])
  useEffect(() => { mousePosRef.current = mousePos }, [mousePos])

  const lerp = (a, b, t) => a + (b - a) * t
  const clamp = (v, mn, mx) => Math.max(mn, Math.min(mx, v))

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    function resize() {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // ── Rounded rect ──
    function rRect(x, y, w, h, r) {
      ctx.beginPath()
      ctx.moveTo(x + r, y)
      ctx.lineTo(x + w - r, y)
      ctx.quadraticCurveTo(x + w, y, x + w, y + r)
      ctx.lineTo(x + w, y + h - r)
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
      ctx.lineTo(x + r, y + h)
      ctx.quadraticCurveTo(x, y + h, x, y + h - r)
      ctx.lineTo(x, y + r)
      ctx.quadraticCurveTo(x, y, x + r, y)
      ctx.closePath()
    }

    // ── Expressive eye with iris, pupil, shine, brow ──
    function drawEye(cx, cy, rw, rh, lx, ly, open, brow, bg = '#fff') {
      const oh = rh * clamp(open, 0.025, 1.0)

      // Sclera
      ctx.save()
      ctx.beginPath()
      ctx.ellipse(cx, cy, rw, oh, 0, 0, Math.PI * 2)
      ctx.fillStyle = bg
      ctx.shadowColor = 'rgba(0,0,0,0.18)'
      ctx.shadowBlur = 5
      ctx.fill()
      ctx.restore()

      if (open > 0.08) {
        const ir = Math.min(rw, oh) * 0.60
        const px = cx + lx * rw * 0.28
        const py = cy + ly * oh * 0.28

        ctx.save()
        ctx.beginPath()
        ctx.ellipse(cx, cy, rw, oh, 0, 0, Math.PI * 2)
        ctx.clip()

        // Iris (colored ring)
        ctx.beginPath()
        ctx.arc(px, py, ir, 0, Math.PI * 2)
        ctx.fillStyle = '#1a1a2e'
        ctx.fill()

        // Pupil
        ctx.beginPath()
        ctx.arc(px, py, ir * 0.58, 0, Math.PI * 2)
        ctx.fillStyle = '#000'
        ctx.fill()

        // Primary shine
        ctx.beginPath()
        ctx.arc(px - ir * 0.28, py - ir * 0.3, ir * 0.28, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,255,255,0.95)'
        ctx.fill()

        // Secondary tiny shine
        ctx.beginPath()
        ctx.arc(px + ir * 0.18, py + ir * 0.18, ir * 0.12, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,255,255,0.5)'
        ctx.fill()

        ctx.restore()
      } else {
        // Closed squint
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(cx - rw * 0.88, cy)
        ctx.bezierCurveTo(
          cx - rw * 0.3, cy + oh * 4,
          cx + rw * 0.3, cy + oh * 4,
          cx + rw * 0.88, cy
        )
        ctx.strokeStyle = bg === '#fff' ? '#333' : '#555'
        ctx.lineWidth = Math.max(1.8, rh * 0.24)
        ctx.lineCap = 'round'
        ctx.stroke()
        ctx.restore()
      }

      // Eyebrow
      if (open > 0.18) {
        const gap = rh * (0.82 + brow * 1.1)
        const browY = cy - oh - gap
        const outerLift = brow > 0 ? -rh * 0.35 : rh * 0.22
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(cx - rw * 0.78, browY + outerLift)
        ctx.quadraticCurveTo(cx, browY - rh * 0.05, cx + rw * 0.78, browY + outerLift)
        ctx.strokeStyle = bg === '#fff' ? '#1a1a1a' : '#333'
        ctx.lineWidth = Math.max(1.8, rh * 0.27)
        ctx.lineCap = 'round'
        ctx.stroke()
        ctx.restore()
      }
    }

    // ── Mouth (quadratic curve) ──
    function drawMouth(cx, cy, w, mood, color = '#1a1a1a') {
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(cx - w, cy)
      ctx.quadraticCurveTo(cx, cy + w * mood * 1.15, cx + w, cy)
      ctx.strokeStyle = color
      ctx.lineWidth = Math.max(2.2, w * 0.19)
      ctx.lineCap = 'round'
      ctx.stroke()
      ctx.restore()
    }

    // ── Flat line mouth ──
    function drawFlatMouth(cx, cy, w, color = 'rgba(255,255,255,0.6)') {
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(cx - w, cy)
      ctx.lineTo(cx + w, cy)
      ctx.strokeStyle = color
      ctx.lineWidth = Math.max(2, w * 0.15)
      ctx.lineCap = 'round'
      ctx.stroke()
      ctx.restore()
    }

    function drawFrame(l) {
      const W = canvas.width
      const H = canvas.height
      ctx.clearRect(0, 0, W, H)

      const state = stateRef.current
      const isPeek = state === 'peek'
      const isEmail = state === 'email'
      const isPass = state === 'password'
      const mood = isPeek ? -0.7 : (isEmail || isPass) ? 0.9 : 0.38

      // Scale to canvas — fill more of the panel
      const S = Math.min(W, H) / 420

      // Group anchor — centered, ~72% down
      const AX = W * 0.46
      const AY = H * 0.78

      // Subtle breathing — very gentle scale pulse
      const breathScale = 1 + l.breathe * 0.012

      ctx.save()
      // Apply group lean + breathe scale around anchor
      ctx.translate(AX, AY)
      ctx.rotate(l.groupLean * 0.24)
      ctx.scale(breathScale, breathScale)
      ctx.translate(-AX, -AY)

      // ════════════════════════════════════════════
      // 1. PURPLE TALL RECTANGLE — back-left
      //    Tallest, stands proud behind the orange
      // ════════════════════════════════════════════
      const p1w = 118 * S
      const p1h = 210 * S
      const p1x = AX - 170 * S
      const p1y = AY - p1h

      ctx.save()
      ctx.translate(p1x + p1w / 2, AY)
      ctx.rotate(-0.03 + l.groupLean * 0.055)
      ctx.translate(-(p1x + p1w / 2), -AY)

      // Rich purple gradient — top lighter, bottom deeper
      const g1 = ctx.createLinearGradient(p1x, p1y, p1x + p1w, p1y + p1h)
      g1.addColorStop(0, '#8B7CF8')
      g1.addColorStop(0.5, '#6B4EE6')
      g1.addColorStop(1, '#4C2DB8')
      rRect(p1x, p1y, p1w, p1h, 10 * S)
      ctx.fillStyle = g1
      ctx.shadowColor = 'rgba(107,78,230,0.5)'
      ctx.shadowBlur = 28
      ctx.fill()

      // Subtle inner highlight strip
      ctx.save()
      rRect(p1x, p1y, p1w, p1h, 10 * S)
      ctx.clip()
      const hl1 = ctx.createLinearGradient(p1x, p1y, p1x + p1w * 0.5, p1y)
      hl1.addColorStop(0, 'rgba(255,255,255,0.12)')
      hl1.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = hl1
      ctx.fillRect(p1x, p1y, p1w * 0.5, p1h)
      ctx.restore()

      ctx.restore()

      // Purple eyes — positioned upper third
      const p1eyY = p1y + p1h * 0.24
      drawEye(p1x + p1w * 0.28, p1eyY, p1w * 0.12, p1w * 0.125, l.eyeLookX, l.eyeLookY, l.eyeOpen, l.browRaise, '#fff')
      drawEye(p1x + p1w * 0.72, p1eyY, p1w * 0.12, p1w * 0.125, l.eyeLookX, l.eyeLookY, l.eyeOpen, l.browRaise, '#fff')
      drawFlatMouth(p1x + p1w * 0.5, p1y + p1h * 0.40, p1w * 0.24, 'rgba(255,255,255,0.55)')

      // ════════════════════════════════════════════
      // 2. ORANGE SEMICIRCLE — center base (the mama)
      //    Wide, dominant, anchors whole scene
      // ════════════════════════════════════════════
      const oR = 168 * S
      const oX = AX + 0 * S
      const oY = AY

      ctx.save()
      const gOrange = ctx.createRadialGradient(oX - oR * 0.2, oY - oR * 0.3, oR * 0.05, oX, oY, oR)
      gOrange.addColorStop(0, '#FF9A45')
      gOrange.addColorStop(0.6, '#FF7A1A')
      gOrange.addColorStop(1, '#D45500')
      ctx.beginPath()
      ctx.arc(oX, oY, oR, Math.PI, 0)
      ctx.closePath()
      ctx.fillStyle = gOrange
      ctx.shadowColor = 'rgba(212,85,0,0.45)'
      ctx.shadowBlur = 36
      ctx.fill()

      // Inner rim highlight
      ctx.save()
      ctx.beginPath()
      ctx.arc(oX, oY, oR, Math.PI, 0)
      ctx.closePath()
      ctx.clip()
      const hlO = ctx.createLinearGradient(oX - oR, oY - oR, oX + oR, oY)
      hlO.addColorStop(0, 'rgba(255,255,255,0.14)')
      hlO.addColorStop(0.5, 'rgba(255,255,255,0)')
      ctx.fillStyle = hlO
      ctx.fill()
      ctx.restore()

      ctx.restore()

      // Orange face — large, expressive
      const oEyY = oY - oR * 0.42
      drawEye(oX - oR * 0.30, oEyY, oR * 0.10, oR * 0.105, l.eyeLookX, l.eyeLookY, l.eyeOpen, l.browRaise, '#fff')
      drawEye(oX + oR * 0.30, oEyY, oR * 0.10, oR * 0.105, l.eyeLookX, l.eyeLookY, l.eyeOpen, l.browRaise, '#fff')
      drawMouth(oX, oY - oR * 0.16, oR * 0.24, mood, '#1a1a1a')

      // ════════════════════════════════════════════
      // 3. NEAR-BLACK SQUARE — center, sits on orange
      //    Floating above the dome, slightly overlapping
      // ════════════════════════════════════════════
      const b3s = 90 * S
      const b3x = AX + 18 * S
      const b3y = AY - oR * 0.88 - b3s * 0.55

      ctx.save()
      ctx.translate(b3x + b3s / 2, AY)
      ctx.rotate(0.05 + l.groupLean * 0.13 + (isPeek ? 0.24 : 0))
      ctx.translate(-(b3x + b3s / 2), -AY)

      const gBlack = ctx.createLinearGradient(b3x, b3y, b3x + b3s, b3y + b3s)
      gBlack.addColorStop(0, '#2a2a2a')
      gBlack.addColorStop(1, '#0f0f0f')
      rRect(b3x, b3y, b3s, b3s, 7 * S)
      ctx.fillStyle = gBlack
      ctx.shadowColor = 'rgba(0,0,0,0.55)'
      ctx.shadowBlur = 20
      ctx.fill()

      // Subtle top highlight
      ctx.save()
      rRect(b3x, b3y, b3s, b3s, 7 * S)
      ctx.clip()
      const hlB = ctx.createLinearGradient(b3x, b3y, b3x, b3y + b3s * 0.4)
      hlB.addColorStop(0, 'rgba(255,255,255,0.08)')
      hlB.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = hlB
      ctx.fillRect(b3x, b3y, b3s, b3s)
      ctx.restore()

      ctx.restore()

      // Black square eyes
      const b3eyY = b3y + b3s * 0.38
      drawEye(b3x + b3s * 0.27, b3eyY, b3s * 0.155, b3s * 0.16, l.eyeLookX, l.eyeLookY, l.eyeOpen, l.browRaise, '#fff')
      drawEye(b3x + b3s * 0.73, b3eyY, b3s * 0.155, b3s * 0.16, l.eyeLookX, l.eyeLookY, l.eyeOpen, l.browRaise, '#fff')
      drawFlatMouth(b3x + b3s * 0.5, b3y + b3s * 0.64, b3s * 0.25, 'rgba(255,255,255,0.5)')

      // ════════════════════════════════════════════
      // 4. YELLOW ARCH — right side
      //    Rounded top, straight sides, like a tombstone
      // ════════════════════════════════════════════
      const y4w = 100 * S
      const y4h = 132 * S
      const y4x = AX + 82 * S
      const y4y = AY - y4h

      ctx.save()
      ctx.translate(y4x + y4w / 2, AY)
      ctx.rotate(0.055 + l.groupLean * 0.075 + (isPeek ? -0.20 : 0))
      ctx.translate(-(y4x + y4w / 2), -AY)

      const gYellow = ctx.createRadialGradient(y4x + y4w * 0.38, y4y + y4h * 0.2, y4h * 0.02, y4x + y4w / 2, y4y + y4h / 2, y4h * 0.7)
      gYellow.addColorStop(0, '#FFD93D')
      gYellow.addColorStop(0.6, '#FFC107')
      gYellow.addColorStop(1, '#E08A00')

      ctx.beginPath()
      ctx.moveTo(y4x, y4y + y4h)
      ctx.lineTo(y4x, y4y + y4w / 2)
      ctx.arc(y4x + y4w / 2, y4y + y4w / 2, y4w / 2, Math.PI, 0)
      ctx.lineTo(y4x + y4w, y4y + y4h)
      ctx.closePath()
      ctx.fillStyle = gYellow
      ctx.shadowColor = 'rgba(224,138,0,0.4)'
      ctx.shadowBlur = 20
      ctx.fill()

      // Inner highlight
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(y4x, y4y + y4h)
      ctx.lineTo(y4x, y4y + y4w / 2)
      ctx.arc(y4x + y4w / 2, y4y + y4w / 2, y4w / 2, Math.PI, 0)
      ctx.lineTo(y4x + y4w, y4y + y4h)
      ctx.closePath()
      ctx.clip()
      const hlY = ctx.createLinearGradient(y4x, y4y, y4x + y4w * 0.5, y4y + y4h * 0.5)
      hlY.addColorStop(0, 'rgba(255,255,255,0.18)')
      hlY.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = hlY
      ctx.fill()
      ctx.restore()

      ctx.restore()

      // Yellow eyes — dark on yellow
      const y4eyY = y4y + y4w * 0.58
      drawEye(y4x + y4w * 0.28, y4eyY, y4w * 0.125, y4w * 0.132, l.eyeLookX, l.eyeLookY, l.eyeOpen, l.browRaise, '#d2d2d2')
      drawEye(y4x + y4w * 0.72, y4eyY, y4w * 0.125, y4w * 0.132, l.eyeLookX, l.eyeLookY, l.eyeOpen, l.browRaise, '#d2d2d2')
      drawFlatMouth(y4x + y4w * 0.5, y4y + y4h * 0.74, y4w * 0.22, '#1C1C1C')

      ctx.restore() // end group lean+breathe

      // ── Ground shadow — soft ellipse ──
      ctx.save()
      const gs = ctx.createRadialGradient(AX + 20 * S, AY + 5 * S, 0, AX + 20 * S, AY + 5 * S, 200 * S)
      gs.addColorStop(0, 'rgba(0,0,0,0.16)')
      gs.addColorStop(0.5, 'rgba(0,0,0,0.07)')
      gs.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.beginPath()
      ctx.ellipse(AX + 20 * S, AY + 12 * S, 200 * S, 22 * S, 0, 0, Math.PI * 2)
      ctx.fillStyle = gs
      ctx.fill()
      ctx.restore()
    }

    function tick() {
      const l = lv.current
      const state = stateRef.current
      const mp = mousePosRef.current

      // State targets
      if (state === 'idle') {
        l.groupLeanTarget = 0
        l.eyeOpenTarget = 1
        l.browRaiseTarget = 0
      } else if (state === 'email') {
        l.groupLeanTarget = 0.70
        l.eyeOpenTarget = 1
        l.browRaiseTarget = 1.05
      } else if (state === 'password') {
        l.groupLeanTarget = 0.98
        l.eyeOpenTarget = 1
        l.browRaiseTarget = 0.62
      } else if (state === 'peek') {
        l.groupLeanTarget = -0.96
        l.eyeOpenTarget = 0.0
        l.browRaiseTarget = -0.62
      }

      // Eye tracking
      if (canvas && state !== 'peek') {
        const rect = canvas.getBoundingClientRect()
        const dx = ((mp.x - rect.left) / rect.width - 0.5) * 2
        const dy = ((mp.y - rect.top) / rect.height - 0.5) * 2
        l.eyeLookXTarget = clamp(dx * 1.3, -1, 1)
        l.eyeLookYTarget = clamp(dy * 1.3, -1, 1)
      } else {
        l.eyeLookXTarget = 0
        l.eyeLookYTarget = 0
      }

      // Breathing — very slow sine
      l.t += 0.018
      l.breathe = Math.sin(l.t * 0.8) // gentle inhale/exhale

      // Lerp everything
      l.groupLean = lerp(l.groupLean, l.groupLeanTarget, 0.048)
      l.eyeLookX  = lerp(l.eyeLookX,  l.eyeLookXTarget,  0.10)
      l.eyeLookY  = lerp(l.eyeLookY,  l.eyeLookYTarget,  0.10)
      l.eyeOpen   = lerp(l.eyeOpen,   l.eyeOpenTarget,   0.082)
      l.browRaise = lerp(l.browRaise, l.browRaiseTarget, 0.068)

      drawFrame(l)
      animRef.current = requestAnimationFrame(tick)
    }

    animRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className={styles.canvas} />
}