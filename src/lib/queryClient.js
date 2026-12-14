import { QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "./errors";

const NO_RETRY_STATUSES = [400, 401, 403, 404];

export const queryClient = new QueryClient({
    queryCache: new QueryCache({
        onError: (error, query) => {
            if (query.meta?.silent) return;
            toast.error(getErrorMessage(error));
        },
    }),
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: (failureCount, error) =>
                !NO_RETRY_STATUSES.includes(error?.response?.status) && failureCount < 2,
        },
    },
});
