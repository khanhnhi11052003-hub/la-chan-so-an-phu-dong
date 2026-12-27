import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['pwa-icon.svg', 'pwa-192x192.png', 'pwa-512x512.png'],
            manifest: {
                name: 'Lá Chắn Số – An Phú Đông',
                short_name: 'Lá Chắn Số',
                description: 'Sổ tay miễn phí giúp bà con An Phú Đông phòng tránh lừa đảo qua mạng và bảo vệ tài khoản an toàn.',
                theme_color: '#0F294A',
                background_color: '#EEF2F7',
                display: 'standalone',
                orientation: 'portrait',
                lang: 'vi',
                start_url: '/',
                icons: [
                    {
                        src: 'pwa-192x192.png',
                        sizes: '192x192',
                        type: 'image/png',
                    },
                    {
                        src: 'pwa-512x512.png',
                        sizes: '512x512',
                        type: 'image/png',
                    },
                    {
                        src: 'pwa-512x512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any maskable',
                    },
                ],
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,json}'],
            },
        }),
    ],
});
