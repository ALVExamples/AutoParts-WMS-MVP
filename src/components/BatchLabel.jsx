import { useBatchText } from "./useBatchText";

export default function BatchLabel({ batch, fallback = null }) {
    const text = useBatchText()(batch);
    return text ? <span className="whitespace-nowrap">{text}</span> : fallback;
}
