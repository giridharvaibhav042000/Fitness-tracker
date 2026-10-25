import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import { AUTH_BYPASS, BYPASS_USER } from '../config/auth'

export function useAuth() {
  const [user, setUser]       = useState<any>(AUTH_BYPASS ? BYPASS_USER : null)
  const [loading, setLoading] = useState(!AUTH_BYPASS)

  useEffect(() => {
    if (AUTH_BYPASS) return
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  const signIn = (email: string, password: string) =>
    AUTH_BYPASS
      ? Promise.resolve({ error: null })
      : supabase.auth.signInWithPassword({ email, password })

  const signOut = () =>
    AUTH_BYPASS
      ? Promise.resolve({ error: null })
      : supabase.auth.signOut()

  return { user, loading, signIn, signOut, bypassed: AUTH_BYPASS }
}
