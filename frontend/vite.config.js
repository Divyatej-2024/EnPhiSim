import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['REACT_APP_', 'VITE_']);
  // Fail closed if someone pastes a privileged database key into a public variable.
  for (const name of ['VITE_SUPABASE_PUBLISHABLE_KEY', 'REACT_APP_SUPABASE_PUBLISHABLE_KEY']) {
    if (env[name] && !env[name].startsWith('sb_publishable_')) {
      throw new Error(name + ' must contain a Supabase publishable key, not a secret or service-role key.');
    }
  }
  // Explicit compatibility mapping. Do not expose all old CRA variables.
  const legacy = Object.fromEntries([
    'SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'TURNSTILE_SITE_KEY',
  ].map(name => [
    'import.meta.env.REACT_APP_' + name,
    JSON.stringify(env['REACT_APP_' + name] || ''),
  ]));
  return {
    plugins: [react()],
    envPrefix: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_TURNSTILE_SITE_KEY'],
    define: legacy,
    test: { environment: 'jsdom', globals: true, include: ['src/training/**/*.test.{js,jsx}'] },
  };
});
