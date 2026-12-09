// Shared test setup. vite.config.ts (test.setupFiles) loads this before every test file.
import { afterEach }  from 'vitest'
import { cleanup } from '@testing-library/react'


// After EACH test, reset everything so tests can't affect one another:
afterEach(() => {
    // Unmount any React components a test rendered (removes them from the jsdom page).
    cleanup()
    // Delete saved users and sessions, so every test starts logged out with no accounts.
    localStorage.clear()
})
