import { defineConfig } from 'vite';

const target = 'http://127.0.0.1:' + (process.env.PORT || '5000');
const proxy = { '/api': target, '/files': target };

export default defineConfig({
    esbuild: { jsx: 'automatic' },
    server: { port: 5173, strictPort: true, proxy },
    preview: { proxy }
});
