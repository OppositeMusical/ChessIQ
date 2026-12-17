// Shared test setup. vite.config.ts (test.setupFiles) loads this before every test file.
import { afterEach }  from 'vitest'
import { cleanup } from '@testing-library/react'
import { resetApiClient } from '../src/services/apiClient'
import { resetOpeningDownloads } from '../src/services/openingService'

// jsdom doesn't implement scrolling: window.scrollTo only logs "Not implemented".
// AppLayout scrolls to the top on every page change (Epic 10, US-53), so give it a
// silent stand-in. Tests that care can still spy on it.
window.scrollTo = (() => {}) as typeof window.scrollTo


// After EACH test, reset everything so tests can't affect one another:
afterEach(() => {
    // Unmount any React components a test rendered (removes them from the jsdom page).
    cleanup()
    // Delete saved users and sessions, so every test starts logged out with no accounts.
    localStorage.clear()
    // Empty the Lichess request queue and cache, so mocked responses can't leak between tests.
    resetApiClient()
    // Forget games downloaded for the Openings page (Epic 6).
    resetOpeningDownloads()
})
