export const ROLES = Object.freeze({
    ADMIN: "admin",
    MANAGER: "manager",
    STOREKEEPER: "storekeeper",
});

export const ROLE_LIST = Object.values(ROLES);

export const roleLabelKey = (role) => `roles.${role}`;
