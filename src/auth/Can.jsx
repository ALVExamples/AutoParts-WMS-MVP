import { useCan } from "./useAuth";

export default function Can({ action, children, fallback = null }) {
    const can = useCan();
    return can(action) ? children : fallback;
}
