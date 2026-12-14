import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { catalogApi } from "@/api";
import Can from "@/auth/Can";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { productKey } from "./useProduct";

const uploadErrorMessage = (error) => getFieldErrors(error).images ?? getErrorMessage(error);

export default function ProductImages({ product }) {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const fileInput = useRef(null);
    const [toDelete, setToDelete] = useState(null);

    const refresh = () => queryClient.invalidateQueries({ queryKey: productKey(product.id) });

    const upload = useMutation({
        mutationFn: (files) => catalogApi.products.uploadImages(product.id, files),
        onSuccess: () => {
            refresh();
            toast.success(t("products.images.uploaded"));
        },
        onError: (error) => toast.error(uploadErrorMessage(error)),
    });

    const remove = useMutation({
        mutationFn: (imageId) => catalogApi.products.deleteImage(product.id, imageId),
        onSuccess: () => {
            refresh();
            setToDelete(null);
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    });

    const handleFiles = (event) => {
        const files = [...event.target.files];
        event.target.value = "";
        if (files.length > 0) upload.mutate(files);
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{t("products.images.title")}</CardTitle>
                <Can action="catalog.edit">
                    <input
                        ref={fileInput}
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        aria-label={t("products.images.upload")}
                        onChange={handleFiles}
                    />
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={upload.isPending}
                        onClick={() => fileInput.current?.click()}
                    >
                        <ImagePlus />
                        {upload.isPending
                            ? t("products.images.uploading")
                            : t("products.images.upload")}
                    </Button>
                </Can>
            </CardHeader>
            <CardContent>
                {product.images.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t("products.images.empty")}</p>
                ) : (
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {product.images.map((image, index) => (
                            <li
                                key={image.id}
                                className="group relative aspect-square overflow-hidden rounded-lg border bg-muted"
                            >
                                <img
                                    src={image.image}
                                    alt={t("products.images.alt", {
                                        name: product.name,
                                        number: index + 1,
                                    })}
                                    className="size-full object-contain"
                                />
                                <Can action="catalog.edit">
                                    <Button
                                        variant="destructive"
                                        size="icon-sm"
                                        className="absolute top-2 right-2"
                                        aria-label={t("products.images.delete", {
                                            number: index + 1,
                                        })}
                                        onClick={() => setToDelete(image.id)}
                                    >
                                        <Trash2 />
                                    </Button>
                                </Can>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
            <ConfirmDialog
                open={toDelete !== null}
                onOpenChange={(open) => !open && setToDelete(null)}
                title={t("products.images.deleteTitle")}
                description={t("products.images.deleteDescription")}
                pending={remove.isPending}
                onConfirm={() => remove.mutate(toDelete)}
            />
        </Card>
    );
}
