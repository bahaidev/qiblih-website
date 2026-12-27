import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import legacy from '@vitejs/plugin-legacy'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function qiblihServiceWorkerPlugin() {
  return {
    name: 'qiblih-sw',
    apply: 'build',
    closeBundle() {
      const outDir = path.resolve(__dirname, 'public')
      const assetsDir = path.join(outDir, 'assets')
      const swSourcePath = path.resolve(__dirname, 'src/sw.js')

      const precacheUrls = [
        '/',
        '/manifest.webmanifest',
        '/icons/icon-192.png',
        '/icons/icon-512.png',
        '/icons/icon-maskable-512.png'
      ]

      if (fs.existsSync(assetsDir)) {
        const files = fs.readdirSync(assetsDir).sort()
        for (const file of files) {
          const isCss = file.endsWith('.css')
          const isModernJs = file.endsWith('.js') && !file.includes('-legacy-')
          const isWoff2 = file.endsWith('.woff2')
          const isAppIcon = /^(favicon|apple-touch-icon).*\.(png|ico)$/.test(file)
          if (isCss || isModernJs || isWoff2 || isAppIcon) {
            precacheUrls.push(`/assets/${file}`)
          }
        }
      }

      const swTemplate = fs.readFileSync(swSourcePath, 'utf8')
      const version = crypto
        .createHash('sha256')
        .update(swTemplate)
        .update(JSON.stringify(precacheUrls))
        .digest('hex')
        .slice(0, 12)

      const swOutput = swTemplate
        .replace('\'__PRECACHE_VERSION__\'', JSON.stringify(version))
        .replace('\'__PRECACHE_URLS__\'', JSON.stringify(precacheUrls))

      fs.writeFileSync(path.join(outDir, 'sw.js'), swOutput, 'utf8')
    }
  }
}

export default {
  root: path.resolve(__dirname, 'src'),
  publicDir: path.resolve(__dirname, 'static'),
  envDir: path.resolve(__dirname),
  resolve: {
    alias: {
      '~bootstrap': path.resolve(__dirname, 'node_modules/bootstrap')
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Remaining deprecations originate inside Bootstrap 5.3's own SCSS
        // (node_modules); silence those so our own warnings stay visible.
        quietDeps: true
      }
    }
  },
  server: {
    port: 8080,
    hot: true
  },
  plugins: [
    legacy({
      targets: ['defaults']
    }),
    qiblihServiceWorkerPlugin()
  ],
  build: {
    outDir: '../public',
    emptyOutDir: true,
    sourcemap: true
  }
}
