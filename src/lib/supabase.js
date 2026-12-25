import { createClient } from '@supabase/supabase-js'

const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL     || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder'

const isConfigured =
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_ANON_KEY &&
  !import.meta.env.VITE_SUPABASE_URL.includes('placeholder')

// Debug: log what we're using
if (typeof window !== 'undefined') {
  window.__KENSHOP_DEBUG = {
    supabaseUrl: supabaseUrl.substring(0, 30) + '...',
    supabaseAnonKeyPrefix: supabaseAnonKey.substring(0, 20) + '...',
    isConfigured,
  }
}

if (!isConfigured) {
  console.warn(
    '%c[Kenshop] Supabase is not configured.\n' +
    'Create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.\n' +
    'The app will render but data features will not work.',
    'color: orange; font-weight: bold'
  )
} else {
  console.log('%c[Kenshop] Supabase configured:', 'color: green; font-weight: bold', supabaseUrl)
}

// Custom fetch with retry logic for transient failures
const fetchWithRetry = async (url, options = {}, retries = 3, delay = 1000) => {
  for (let i = 0; i < retries; i++) {
    try {
      console.log(`[Supabase] Fetch attempt ${i + 1}/${retries}:`, url)
      
      // Add timeout to prevent hanging
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10s timeout
      
      try {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
        })
        clearTimeout(timeoutId)
        console.log(`[Supabase] Fetch succeeded (${response.status}):`, url)
        return response
      } finally {
        clearTimeout(timeoutId)
      }
    } catch (error) {
      console.error(`[Supabase] Fetch attempt ${i + 1}/${retries} failed:`, {
        message: error.message,
        name: error.name,
        url,
      })
      if (i < retries - 1) {
        console.log(`[Supabase] Retrying in ${delay}ms...`)
        await new Promise(resolve => setTimeout(resolve, delay))
      } else {
        throw error
      }
    }
  }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    // Try implicit flow instead of PKCE for compatibility
    flowType: 'implicit',
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  global: {
    headers: {
      'X-Client-Info': 'kenshop/1.0.0',
    },
    fetch: fetchWithRetry,
  },
})

export const supabaseConfigured = isConfigured
