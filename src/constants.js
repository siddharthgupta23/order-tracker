export const MOCK_API_URL =
  process.env.EXPO_PUBLIC_ORDERS_API_URL || "https://raw.githubusercontent.com/siddharthgupta23/digital-heroes-order-tracker/main/mock-api/orders.json";

export const STATUS_STEPS = ["Processing", "Packed", "In Transit", "Delivered"];

export const STATUS_META = {
  Processing: {
    label: "Processing",
    color: "#8b5cf6",
    background: "#f3e8ff",
    description: "Order received and being prepared"
  },
  Packed: {
    label: "Packed",
    color: "#2563eb",
    background: "#dbeafe",
    description: "Packed and waiting for courier pickup"
  },
  "In Transit": {
    label: "In Transit",
    color: "#d97706",
    background: "#fef3c7",
    description: "Moving through the delivery network"
  },
  Delivered: {
    label: "Delivered",
    color: "#059669",
    background: "#d1fae5",
    description: "Delivered to the customer"
  },
  Cancelled: {
    label: "Cancelled",
    color: "#dc2626",
    background: "#fee2e2",
    description: "Order was cancelled before completion"
  }
};
