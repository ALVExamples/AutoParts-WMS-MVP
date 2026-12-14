import { fileURLToPath, URL } from "node:url";
import process from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";

const vendor = (name, packages, priority) => ({
    name,
    priority,
    test: new RegExp(`node_modules[\\\\/](${packages.join("|")})[\\\\/]`),
});

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");
    const target = env.API_PROXY_TARGET || "http://127.0.0.1:8002";
    const proxy = { "/api": target, "/media": target };

    return {
        plugins: [react(), tailwindcss()],
        resolve: {
            alias: {
                "@": fileURLToPath(new URL("./src", import.meta.url)),
                shared: fileURLToPath(new URL("./src/shared", import.meta.url)),
            },
        },
        server: { proxy },
        preview: { proxy },
        build: {
            rolldownOptions: {
                output: {
                    codeSplitting: {
                        groups: [
                            vendor(
                                "react",
                                ["react", "react-dom", "scheduler", "react-router"],
                                30,
                            ),
                            vendor("forms", ["zod", "react-hook-form", "@hookform"], 20),
                            vendor(
                                "data",
                                ["axios", "@tanstack", "i18next", "react-i18next", "sonner"],
                                10,
                            ),
                        ],
                    },
                },
            },
        },
        test: {
            environment: "jsdom",
            setupFiles: ["./src/test/setup.js"],
            include: ["src/**/*.test.{js,jsx}"],
            restoreMocks: true,
            testTimeout: 20000,
            coverage: {
                include: ["src/**/*.{js,jsx}"],
                exclude: ["src/components/ui/**", "src/test/**", "src/main.jsx"],
            },
        },
    };
});
