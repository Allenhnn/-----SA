import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // 👉 1. 引入這行

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // 👉 2. 放在 plugins 陣列裡
  ],
})