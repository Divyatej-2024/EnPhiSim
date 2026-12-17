# EnPhiSim V2 frontend

Node 22.12+ and npm are required. The maintained portfolio frontend uses React 19, React Router 7, Vite and Vitest.

```sh
npm ci
npm start
npm test
npm run test:schema
npm run build
npm run preview
```

The production entrypoint is `index.html` → `src/index.jsx` → `src/App.jsx` → `src/training/`. The original pages/components/services and scenario templates remain in version history and source for offline, authorized research; they are not bundled by this entrypoint. Their old chart/HTTP and CRA dependencies are intentionally absent. To reproduce historical research, consult the historical commit and use an isolated environment; do not deploy that legacy app or use it for new research collection without review.

Use only the publishable Supabase key in `VITE_SUPABASE_PUBLISHABLE_KEY`, never a secret key. See the root README for setup and security validation.
