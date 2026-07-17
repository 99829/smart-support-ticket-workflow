import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The assignment spec asks for REACT_APP_ prefixed env vars loaded via
// process.env (a Create-React-App convention). We use Vite for speed,
// but configure envPrefix so REACT_APP_ variables are still picked up
// from the .env file and exposed on import.meta.env.
export default defineConfig({
  plugins: [react()],
  envPrefix: 'REACT_APP_',
})
