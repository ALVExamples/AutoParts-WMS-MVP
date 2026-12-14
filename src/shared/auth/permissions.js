import { ROLES } from "../constants/roles";

const { ADMIN, MANAGER, STOREKEEPER } = ROLES;

export const PERMISSIONS = Object.freeze({
    "catalog.view": [ADMIN, MANAGER, STOREKEEPER],
    "catalog.edit": [ADMIN, MANAGER],
    "catalog.viewPurchasePrice": [ADMIN, MANAGER],
    "warehouse.view": [ADMIN, MANAGER, STOREKEEPER],
    "warehouse.edit": [ADMIN, MANAGER],
    "documents.view": [ADMIN, MANAGER, STOREKEEPER],
    "documents.edit": [ADMIN, MANAGER, STOREKEEPER],
    "documents.payment": [ADMIN, MANAGER],
    "inventory.view": [ADMIN, MANAGER, STOREKEEPER],
    "inventory.count": [ADMIN, MANAGER, STOREKEEPER],
    "inventory.manage": [ADMIN, MANAGER],
});

export function can(user, action) {
    if (!user) return false;
    const roles = PERMISSIONS[action];
    if (!roles) return false;
    return roles.includes(user.role);
}
