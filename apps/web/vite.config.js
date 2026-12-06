import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { enhancedImages } from '@sveltejs/enhanced-img';
import { sveltekitOG } from '@ethercorps/sveltekit-og/plugin';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		enhancedImages(),
		sveltekit({
			adapter: adapter(),
			experimental: {
				remoteFunctions: true
			}
		}),
		tailwindcss(),
		sveltekitOG({
			esmImport: false
		}),
	],
	ssr: {
		// keep the OG renderer (satori/harfbuzzjs/resvg wasm) out of the server bundle:
		// harfbuzzjs relies on __dirname and breaks when bundled into ESM
		external: ['@ethercorps/sveltekit-og']
	},
	server: {
		proxy: {
			'/api/media': {
				target: 'http://localhost:3000',
				changeOrigin: true,
				// Optionally, rewrite the URL path if needed:
				// rewrite: (path) => path.replace(/^\/api\/media/, '/api/media')
			},
			'/api/user-media': {
				target: 'http://localhost:3000',
				changeOrigin: true,
			}
		}
	}
});
