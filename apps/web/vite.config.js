import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { enhancedImages } from '@sveltejs/enhanced-img';
import { sveltekitOG } from '@ethercorps/sveltekit-og/plugin';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
	// The CMS serves media and is the only other origin the browser talks to
	const env = loadEnv(mode, process.cwd(), 'PUBLIC_');
	const cmsOrigin = env.PUBLIC_API_URL ? new URL(env.PUBLIC_API_URL).origin : '';
	const withCms = (/** @type {string[]} */ sources) =>
		cmsOrigin ? [...sources, cmsOrigin] : sources;

	return {
		plugins: [
			enhancedImages(),
			sveltekit({
				adapter: adapter(),
				experimental: {
					remoteFunctions: true
				},
				// SvelteKit hashes its own inline scripts; hooks.server.js adds a nonce for mode-watcher's.
				csp: {
					mode: 'hash',
					directives: {
						'default-src': ['self'],
						'script-src': ['self'],
						'style-src': ['self', 'unsafe-inline'],
						'img-src': withCms(['self', 'data:', 'blob:']),
						'font-src': ['self', 'data:'],
						'connect-src': withCms(['self']),
						'media-src': withCms(['self']),
						'frame-src': ['none'],
						'object-src': ['none'],
						'base-uri': ['self'],
						'form-action': ['self'],
						'frame-ancestors': ['self']
					}
				}
			}),
			tailwindcss(),
			sveltekitOG({
				esmImport: false
			})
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
					changeOrigin: true
					// Optionally, rewrite the URL path if needed:
					// rewrite: (path) => path.replace(/^\/api\/media/, '/api/media')
				},
				'/api/user-media': {
					target: 'http://localhost:3000',
					changeOrigin: true
				}
			}
		}
	};
});
