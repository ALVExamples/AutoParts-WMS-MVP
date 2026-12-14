import { Suspense, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { LogOut, Menu, Warehouse } from "lucide-react";
import { useTranslation } from "react-i18next";
import { roleLabelKey } from "shared";
import { useAuth } from "@/auth/useAuth";
import ErrorBoundary from "@/components/ErrorBoundary";
import PageLoader from "@/components/PageLoader";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import MainNav from "./MainNav";

function Brand() {
    const { t } = useTranslation();
    return (
        <div className="h-14 flex items-center gap-2 px-4 border-b font-semibold">
            <Warehouse className="size-5" />
            {t("app.name")}
        </div>
    );
}

export default function MainLayout() {
    const { t } = useTranslation();
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username;

    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="min-h-screen flex bg-muted/40">
            <aside className="hidden w-60 shrink-0 border-r bg-background md:flex md:flex-col">
                <Brand />
                <MainNav />
            </aside>

            <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
                <DialogContent
                    className="top-0 left-0 flex h-full max-w-64 translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 sm:max-w-64"
                    aria-describedby={undefined}
                >
                    <DialogTitle className="sr-only">{t("layout.navigation")}</DialogTitle>
                    <Brand />
                    <MainNav onNavigate={() => setMenuOpen(false)} />
                </DialogContent>
            </Dialog>

            <div className="flex-1 flex flex-col min-w-0">
                <header className="min-h-14 border-b bg-background flex flex-wrap items-center gap-2 px-3 py-2 md:px-6">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="md:hidden"
                        aria-label={t("layout.openMenu")}
                        onClick={() => setMenuOpen(true)}
                    >
                        <Menu />
                    </Button>
                    <div className="ml-auto hidden min-w-0 truncate text-sm sm:block">
                        <span className="font-medium">{fullName}</span>
                        <span className="text-muted-foreground">
                            {" "}
                            · {t(roleLabelKey(user.role))}
                        </span>
                    </div>
                    <LanguageSwitcher />
                    <ThemeToggle />
                    <Button variant="ghost" size="sm" onClick={handleLogout}>
                        <LogOut className="size-4" />
                        <span className="hidden sm:inline">{t("common.signOut")}</span>
                    </Button>
                </header>
                <main className="flex-1 min-w-0 p-4 md:p-6">
                    <ErrorBoundary key={location.pathname}>
                        <Suspense fallback={<PageLoader />}>
                            <Outlet />
                        </Suspense>
                    </ErrorBoundary>
                </main>
            </div>
        </div>
    );
}
