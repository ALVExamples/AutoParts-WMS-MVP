import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./i18n";
import App from "./App.jsx";
import { BrowserRouter } from "react-router";
import ThemeProvider from "@/theme/ThemeProvider.jsx";
import { queryClient } from "@/lib/queryClient.js";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import AuthProvider from "@/auth/AuthProvider.jsx";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <ThemeProvider>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <AuthProvider>
                        <App />
                    </AuthProvider>
                </BrowserRouter>
                <Toaster richColors position="top-right" />
            </QueryClientProvider>
        </ThemeProvider>
    </StrictMode>,
);
