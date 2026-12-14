import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DOCUMENT_STATUSES, DOCUMENT_TYPE_LIST, documentTypeLabelKey } from "shared";
import QueryState from "@/components/QueryState";
import NotFoundPage from "@/pages/NotFoundPage";
import DocumentForm from "./DocumentForm";
import { useDocument } from "./useDocument";

export default function DocumentFormPage() {
    const { t } = useTranslation();
    const { id, type: newType } = useParams();
    const isEdit = id !== undefined;
    const query = useDocument(id, { enabled: isEdit });
    const document = query.data;
    const type = isEdit ? document?.type : newType;

    if (!isEdit && !DOCUMENT_TYPE_LIST.includes(newType)) return <NotFoundPage />;

    const renderBody = () => {
        if (isEdit && !document) return <QueryState query={query} />;
        if (isEdit && document.status !== DOCUMENT_STATUSES.DRAFT) {
            return <p className="text-muted-foreground">{t("documents.onlyDraftEditable")}</p>;
        }
        return <DocumentForm key={id ?? newType} type={type} document={document} />;
    };

    return (
        <div className="max-w-6xl space-y-4">
            <Link
                to={isEdit ? `/documents/${id}` : "/documents"}
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" />
                {t(isEdit ? "documents.backToDocument" : "documents.backToList")}
            </Link>
            <h1 className="text-2xl font-semibold">
                {type && t(documentTypeLabelKey(type))}
                {isEdit && document && ` ${document.number}`}
                {!isEdit && ` · ${t("documents.new")}`}
            </h1>
            {renderBody()}
        </div>
    );
}
