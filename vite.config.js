import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Ant Design 4 theme, carried over from the old craco-less config.
const antdTheme = {
	'@primary-color': '#2E354B',
	'@link-color': '#83F6B1',
	'@success-color': '#83F6B1',
	'@warning-color': '#F9E65C',
	'@error-color': '#FF8080',
	'@heading-color': '#eee',
	'@text-color': '#eee',
	'@text-color-secondary': '#91ACD4',
	'@disabled-color': '#4D5972',
	'@border-radius-base': '3px',
	'@border-color-base': '#d9d9d9',
};

export default defineConfig({
	plugins: [react()],
	server: {
		port: 3000,
		// The API runs separately (server/); in production nginx routes /api to it.
		proxy: { '/api': { target: 'http://127.0.0.1:4000', ws: true } },
	},
	preview: { port: 3000 },
	build: {
		outDir: 'build',
		// Keep the ~250 country flags as separate files instead of inlining them into the JS bundle.
		assetsInlineLimit: (file) => (file.includes('/flags/') ? false : undefined),
	},
	css: {
		preprocessorOptions: {
			less: { javascriptEnabled: true, modifyVars: antdTheme },
			scss: {
				api: 'modern-compiler',
				quietDeps: true,
				silenceDeprecations: ['import', 'global-builtin', 'slash-div'],
			},
		},
	},
});
