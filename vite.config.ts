import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {exampleServerMiddleware} from "./src/server.ts";

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        {
            name: 'api-mock-plugin',
            configureServer(server) {
                server.middlewares.use(exampleServerMiddleware);
            },
        },
    ],
    server: {
        port: 8000,
    }
});
