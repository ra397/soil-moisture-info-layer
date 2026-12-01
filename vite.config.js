import { defineConfig } from 'vite';

export default defineConfig({
    base: '/soil-moisture/',
    server: {
        proxy: {
            '/ifis2025/': {
                target: 'https://ifis.iowafloodcenter.org',
                changeOrigin: true,
                secure: false,
            }
        }
    }
});