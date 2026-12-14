import { Outlet } from "react-router";
import ForbiddenPage from "@/pages/ForbiddenPage";
import { useCan } from "./useAuth";

export default function RequirePermission({ action }) {
    const can = useCan();
    return can(action) ? <Outlet /> : <ForbiddenPage />;
}
