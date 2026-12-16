// Shared test setup. vite.config.ts (test.setupFiles) loads this before every test file.
import { afterEach }  from 'vitest'
import { cleanup } from '@testing-library/react'
import { resetApiClient } from '../src/services/apiClient'
import { resetOpeningDownloads } from '../src/services/openingService'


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
