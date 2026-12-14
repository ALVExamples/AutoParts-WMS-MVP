import { useQuery } from "@tanstack/react-query";
import { documentsApi } from "@/api";

export const documentKey = (id) => ["documents", "detail", String(id)];

export function useDocument(id, { enabled = true } = {}) {
    return useQuery({
        queryKey: documentKey(id),
        queryFn: () => documentsApi.documents.get(id),
        enabled,
    });
}
