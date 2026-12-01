import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { MotionGlobalConfig } from 'framer-motion'
import { afterEach } from 'vitest'

// jsdom has no layout or animation frames: finish animations instantly.
MotionGlobalConfig.skipAnimations = true

afterEach(() => cleanup())

// Stores remember state in localStorage for the prototype; start each test clean.
afterEach(() => window.localStorage.clear())

// jsdom has no IntersectionObserver (used by scroll-reveal animations): a no-op stand-in.
if (!('IntersectionObserver' in globalThis)) {
  class IO {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return [] }
  }
  ;(globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = IO
}
