import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET = 'http://127.0.0.1:3000' } = loadEnv(mode, process.cwd(), '');

  return {
    esbuild: { jsx: 'automatic' },
    server: { proxy: { '/api': API_PROXY_TARGET } },
    preview: { proxy: { '/api': API_PROXY_TARGET } },
  };
});
