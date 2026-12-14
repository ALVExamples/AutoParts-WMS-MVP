import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import QueryState from "@/components/QueryState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DocumentActions from "./DocumentActions";
import DocumentDetails from "./DocumentDetails";
import DocumentItemsTable from "./DocumentItemsTable";
import DocumentTypeLabel from "./DocumentTypeLabel";
import { useDocument } from "./useDocument";
import { usePriceVisibility } from "./usePriceVisibility";

function DocumentView({ document }) {
    const { t } = useTranslation();
    const showPrice = usePriceVisibility(document.type) && document.total_amount !== undefined;

    return (
        <>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <h1 className="text-2xl font-semibold">
                    <DocumentTypeLabel type={document.type} /> {document.number}
                </h1>
                <DocumentActions document={document} />
            </div>
            <Card>
                <CardContent>
                    <DocumentDetails document={document} />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>{t("documents.lines")}</CardTitle>
                </CardHeader>
                <CardContent>
                    <DocumentItemsTable document={document} showPrice={showPrice} />
                </CardContent>
            </Card>
        </>
    );
}

export default function DocumentDetailPage() {
    const { t } = useTranslation();
    const { id } = useParams();
    const query = useDocument(id);

    return (
        <div className="max-w-6xl space-y-4">
            <Link
                to="/documents"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" />
                {t("documents.backToList")}
            </Link>
            {query.data ? <DocumentView document={query.data} /> : <QueryState query={query} />}
        </div>
    );
}
