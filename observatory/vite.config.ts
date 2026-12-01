import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' makes every asset path relative, so the built site works at
// https://<user>.github.io/<any-repo-name>/ without editing this file.
// Pages use hash routes (#/poverty), so no server rewrites are needed.
export default defineConfig({
  base: './',
  plugins: [react()],
})
