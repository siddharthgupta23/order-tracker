import seededOrders from "../../mock-api/orders.json";
import { MOCK_API_URL } from "../constants";

const TIMEOUT_MS = 7000;
let cachedOrders = [];

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json"
      },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Request failed with ${response.status}`);
    }

    return response.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function loadCachedOrders() {
  return cachedOrders;
}

export async function saveCachedOrders(orders) {
  cachedOrders = orders;
}

export async function fetchOrders({ simulateError = false } = {}) {
  await wait(450);

  if (simulateError) {
    throw new Error("Demo error: the mock API was deliberately interrupted.");
  }

  let orders;

  try {
    orders = await fetchWithTimeout(MOCK_API_URL);
  } catch (error) {
    if (MOCK_API_URL.includes("YOUR_GITHUB_USERNAME")) {
      orders = seededOrders;
    } else {
      throw error;
    }
  }

  if (!Array.isArray(orders)) {
    throw new Error("Mock API returned an unexpected payload.");
  }

  await saveCachedOrders(orders);
  return orders;
}
