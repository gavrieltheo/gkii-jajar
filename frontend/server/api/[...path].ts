import { fromNodeMiddleware } from 'h3'
import { app } from '../../../backend/src/app.js'

// Menjalankan API Express yang ada di Vercel melalui server Nuxt.
// Seluruh endpoint tetap menggunakan prefix /api, tanpa Railway.
export default fromNodeMiddleware(app)
