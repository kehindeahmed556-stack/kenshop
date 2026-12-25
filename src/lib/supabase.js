import { createClient } from '@supabase/supabase-js'

const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL     || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder'

const isConfigured =
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_ANON_KEY &&
  !import.meta.env.VITE_SUPABASE_URL.includes('placeholder')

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
      const response = await fetch(url, options)
      console.log(`[Supabase] Fetch succeeded (${response.status}):`, url)
      return response
    } catch (error) {
      console.error(`[Supabase] Fetch attempt ${i + 1}/${retries} failed:`, error.message)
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
    flowType: 'pkce',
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
