import { ROLES } from "shared";

export const users = {
    admin: { id: 1, username: "root", first_name: "", last_name: "", role: ROLES.ADMIN },
    manager: { id: 2, username: "manager1", first_name: "", last_name: "", role: ROLES.MANAGER },
    storekeeper: {
        id: 3,
        username: "storekeeper1",
        first_name: "Ivan",
        last_name: "Petrenko",
        role: ROLES.STOREKEEPER,
    },
};
