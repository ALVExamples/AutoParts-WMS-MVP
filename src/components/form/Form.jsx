import { FormProvider } from "react-hook-form";

export default function Form({ form, onSubmit, className, children }) {
    return (
        <FormProvider {...form}>
            <form noValidate className={className} onSubmit={form.handleSubmit(onSubmit)}>
                {children}
            </form>
        </FormProvider>
    );
}
