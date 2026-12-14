export const INVENTORY_STATUSES = Object.freeze({
    IN_PROGRESS: "in_progress",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
});

export const INVENTORY_STATUS_LIST = Object.freeze(Object.values(INVENTORY_STATUSES));

export const isCounting = (status) => status === INVENTORY_STATUSES.IN_PROGRESS;
export const inventoryStatusLabelKey = (status) => `inventory.statuses.${status}`;
