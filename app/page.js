'use client'
import { useState, useCallback } from 'react'
import LoginForm from '../components/LoginForm'
import Characters from '../components/Characters'
import styles from '../styles/Page.module.css'

export default function Home() {
  const [formState, setFormState] = useState('idle')
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [isTouching, setIsTouching] = useState(false)

  const handleMouseMove = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY })
  }, [])

  const handleTouchMove = useCallback((e) => {
    const t = e.touches[0]
    setIsTouching(true)
    setMousePos({ x: t.clientX, y: t.clientY })
  }, [])

  const handleTouchEnd = useCallback(() => {
    setIsTouching(false)
  }, [])

  return (
    <main
      className={styles.main}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className={styles.leftPanel}>
        <Characters
          formState={formState}
          mousePos={mousePos}
          isTouching={isTouching}
        />
      </div>
      <div className={styles.rightPanel}>
        <LoginForm onStateChange={setFormState} />
      </div>
    </main>
  )
}