/**
 * Dynamic config layered over app.json.
 *
 * Expo reads app.json first and hands it in as `config`; everything here only
 * overrides what differs per build variant. APP_VARIANT is set by the matching
 * profile in eas.json, and is unset for a plain `expo start`, which therefore
 * behaves exactly as before.
 *
 * Staging gets its own package id and name so it installs alongside production
 * rather than replacing it — otherwise testing a staging build means losing the
 * production app and its local data.
 */
const VARIANT = process.env.APP_VARIANT

const VARIANTS = {
  development: { suffix: '.dev', label: ' (Dev)' },
  staging: { suffix: '.staging', label: ' (Staging)' },
}

module.exports = ({ config }) => {
  const variant = VARIANTS[VARIANT]
  if (!variant) return config

  return {
    ...config,
    name: `${config.name}${variant.label}`,
    android: {
      ...config.android,
      package: `${config.android.package}${variant.suffix}`,
    },
  }
}
