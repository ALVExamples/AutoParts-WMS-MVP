import { Navigate, useLocation, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/auth/useAuth";
import Form from "@/components/form/Form";
import FormRootError from "@/components/form/FormRootError";
import TextField from "@/components/form/TextField";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { applyServerErrors } from "@/lib/formErrors";
import { loginSchema } from "@/lib/schemas";

export default function LoginPage() {
    const { t } = useTranslation();
    const { user, isLoading, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || "/";

    const form = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: { username: "", password: "" },
    });

    const mutation = useMutation({
        mutationFn: ({ username, password }) => login(username, password),
        onSuccess: () => navigate(from, { replace: true }),
        onError: (error) => {
            if (error.response?.status === 401) {
                form.setError("root.server", { message: "login.invalidCredentials" });
            } else {
                applyServerErrors(error, form);
            }
        },
    });

    if (!isLoading && user) {
        return <Navigate to={from} replace />;
    }

    return (
        <main className="relative min-h-screen flex items-center justify-center bg-muted p-6">
            <div className="absolute top-4 right-4 flex items-center gap-2">
                <LanguageSwitcher />
                <ThemeToggle />
            </div>
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>{t("app.name")}</CardTitle>
                    <CardDescription>{t("login.subtitle")}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form
                        form={form}
                        onSubmit={(values) => mutation.mutate(values)}
                        className="space-y-4"
                    >
                        <TextField
                            name="username"
                            label={t("login.username")}
                            autoComplete="username"
                            autoFocus
                        />
                        <TextField
                            name="password"
                            type="password"
                            label={t("login.password")}
                            autoComplete="current-password"
                        />
                        <FormRootError />
                        <Button type="submit" className="w-full" disabled={mutation.isPending}>
                            {mutation.isPending ? t("login.submitting") : t("login.submit")}
                        </Button>
                    </Form>
                </CardContent>
            </Card>
        </main>
    );
}
