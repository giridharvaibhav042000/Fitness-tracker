/**
 * Auth bypass switch.
 *
 * While `AUTH_BYPASS` is true the Supabase login flow is skipped entirely:
 * `useAuth` reports `BYPASS_USER` immediately and `signIn`/`signOut` become
 * no-ops. The `(auth)` route group and the real Supabase calls are left in
 * place, so flipping this back to `false` restores the login gate with no
 * other edits.
 */
export const AUTH_BYPASS = true

/**
 * Stand-in user used while the bypass is on. The id is a syntactically valid
 * uuid because every workout, nutrition and PR row stamps it into a `user_id`
 * column — a non-uuid would be rejected by Postgres on the first write.
 */
export const BYPASS_USER = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'bypass@local',
}
