'use client'
import LoginForm from '../components/LoginForm'
import Characters from '../components/Characters'
import styles from '../styles/Page.module.css'
import { useState, useRef } from 'react'

export default function Home() {
  const [formState, setFormState] = useState('idle') // idle | email | password | peek
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  function handleMouseMove(e) {
    setMousePos({ x: e.clientX, y: e.clientY })
  }

  return (
    <main className={styles.main} onMouseMove={handleMouseMove}>
      <div className={styles.leftPanel}>
        <Characters formState={formState} mousePos={mousePos} />
      </div>
      <div className={styles.rightPanel}>
        <LoginForm onStateChange={setFormState} />
      </div>
    </main>
  )
}