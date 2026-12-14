import { Link, useParams } from "react-router";
import { ArrowLeft, Printer } from "lucide-react";
import { useTranslation } from "react-i18next";
import QueryState from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import DocumentDetails from "./DocumentDetails";
import DocumentItemsTable from "./DocumentItemsTable";
import DocumentTypeLabel from "./DocumentTypeLabel";
import { useDocument } from "./useDocument";
import { usePriceVisibility } from "./usePriceVisibility";

function PrintView({ document }) {
    const { t } = useTranslation();
    const showPrice = usePriceVisibility(document.type) && document.total_amount !== undefined;

    return (
        <article className="space-y-6 print:[&_[data-slot=badge]]:border-border print:[&_[data-slot=badge]]:text-foreground">
            <header className="flex items-baseline justify-between border-b pb-4">
                <h1 className="text-2xl font-semibold">
                    <DocumentTypeLabel type={document.type} /> {document.number}
                </h1>
                <span className="text-sm text-muted-foreground">{t("app.name")}</span>
            </header>
            <DocumentDetails document={document} interactive={false} />
            <div className="print:[&_.font-mono]:text-xs print:[&_table]:text-xs print:[&_td]:px-1 print:[&_th]:px-1 print:[&_tfoot]:table-row-group">
                <DocumentItemsTable document={document} showPrice={showPrice} />
            </div>
            <footer className="grid grid-cols-2 gap-8 pt-12 text-sm">
                <p className="border-t pt-2">{t("documents.signatures.handedOver")}</p>
                <p className="border-t pt-2">{t("documents.signatures.received")}</p>
            </footer>
        </article>
    );
}

export default function DocumentPrintPage() {
    const { t } = useTranslation();
    const { id } = useParams();
    const query = useDocument(id);

    return (
        <div className="mx-auto max-w-4xl space-y-6 bg-background p-8 print:p-0">
            <div className="flex gap-2 print:hidden">
                <Button variant="outline" asChild>
                    <Link to={`/documents/${id}`}>
                        <ArrowLeft />
                        {t("documents.backToDocument")}
                    </Link>
                </Button>
                <Button onClick={() => window.print()} disabled={!query.data}>
                    <Printer />
                    {t("documents.print")}
                </Button>
            </div>
            {query.data ? <PrintView document={query.data} /> : <QueryState query={query} />}
        </div>
    );
}
