const express = require("express");
const cors = require("cors");
const { createClient } = require("redis");

const PORT = Number(process.env.PORT || 4000);
const VALKEY_URL = process.env.VALKEY_URL || "redis://localhost:6379";

const rescueItems = [
  {
    id: "bakery-box-01",
    name: "Sunrise Bakery Rescue Box",
    seller: "Sunrise Bakery",
    category: "Food",
    distance: "0.8 km",
    trust: 98,
    rating: 4.9,
    quantity: 18,
    expiresIn: 47 * 60,
    originalPrice: 599,
    rescuePrice: 179,
    discount: 70,
    pickupWindow: "5:30 PM - 7:00 PM",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
    impact: "2.4 kg food rescued"
  },
  {
    id: "veggie-pack-02",
    name: "Farm-Fresh Veggie Pack",
    seller: "GreenLoop Grocers",
    category: "Grocery",
    distance: "1.2 km",
    trust: 96,
    rating: 4.8,
    quantity: 26,
    expiresIn: 63 * 60,
    originalPrice: 499,
    rescuePrice: 149,
    discount: 70,
    pickupWindow: "6:00 PM - 8:30 PM",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
    impact: "3.1 kg produce rescued"
  },
  {
    id: "meal-combo-03",
    name: "Cafe Meal Combo Drop",
    seller: "Metro Meals Cafe",
    category: "Food",
    distance: "1.9 km",
    trust: 94,
    rating: 4.7,
    quantity: 11,
    expiresIn: 31 * 60,
    originalPrice: 699,
    rescuePrice: 229,
    discount: 67,
    pickupWindow: "7:00 PM - 8:00 PM",
    image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=80",
    impact: "11 meals diverted"
  },
  {
    id: "electronics-04",
    name: "Open-Box Cable + Adapter Kit",
    seller: "Circuit Surplus Hub",
    category: "Electronics",
    distance: "2.4 km",
    trust: 92,
    rating: 4.6,
    quantity: 7,
    expiresIn: 128 * 60,
    originalPrice: 1299,
    rescuePrice: 499,
    discount: 62,
    pickupWindow: "Tomorrow 10:00 AM",
    image: "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=900&q=80",
    impact: "E-waste prevented"
  },
  {
    id: "grocery-bundle-05",
    name: "Grocery Essentials Bundle",
    seller: "Daily Basket Market",
    category: "Grocery",
    distance: "2.7 km",
    trust: 95,
    rating: 4.8,
    quantity: 14,
    expiresIn: 95 * 60,
    originalPrice: 899,
    rescuePrice: 349,
    discount: 61,
    pickupWindow: "Today 8:00 PM",
    image: "https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=900&q=80",
    impact: "Pantry surplus moved"
  },
  {
    id: "event-snacks-06",
    name: "Event Snacks Surplus Box",
    seller: "Hyderabad Events Pantry",
    category: "Event Surplus",
    distance: "3.1 km",
    trust: 91,
    rating: 4.5,
    quantity: 21,
    expiresIn: 52 * 60,
    originalPrice: 799,
    rescuePrice: 249,
    discount: 69,
    pickupWindow: "6:30 PM - 9:00 PM",
    image: "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=900&q=80",
    impact: "Event surplus rescued"
  },
  {
    id: "cleaning-kit-07",
    name: "Household Cleaning Kit",
    seller: "HomeStock Outlet",
    category: "Household",
    distance: "4.0 km",
    trust: 93,
    rating: 4.7,
    quantity: 9,
    expiresIn: 180 * 60,
    originalPrice: 999,
    rescuePrice: 449,
    discount: 55,
    pickupWindow: "Tomorrow 11:00 AM",
    image: "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=900&q=80",
    impact: "Shelf surplus cleared"
  },
  {
    id: "fruit-basket-08",
    name: "Fruit Basket Rescue Pack",
    seller: "Fresh Corner Co-op",
    category: "Grocery",
    distance: "1.6 km",
    trust: 97,
    rating: 4.9,
    quantity: 16,
    expiresIn: 78 * 60,
    originalPrice: 699,
    rescuePrice: 219,
    discount: 69,
    pickupWindow: "5:00 PM - 8:00 PM",
    image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=80",
    impact: "Fruit moved before spoilage"
  }
];

const memory = {
  carts: new Map(),
  activity: [
    "Memory fallback initialized for local preview",
    "Recommendation cache warmed with 45s TTL",
    "Seller trust metrics loaded for RescueCart AI"
  ],
  metrics: {
    reservations: 0,
    trendingEvents: 468,
    rateLimitHits: 0,
    searches: 129
  },
  lastCheckout: null
};

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

let valkey;
let valkeyReady = false;

function safeEmail(email) {
  return String(email || "guest").trim().toLowerCase();
}

function cartKey(email) {
  return `rescuecart:cart:${safeEmail(email)}`;
}

function sessionKey(email) {
  return `rescuecart:session:${safeEmail(email)}`;
}

function logActivity(line) {
  const entry = `${new Date().toISOString()} ${line}`;
  memory.activity.unshift(entry);
  memory.activity = memory.activity.slice(0, 30);
  if (valkeyReady) {
    valkey.lPush("rescuecart:activity", entry).catch(() => {});
    valkey.lTrim("rescuecart:activity", 0, 49).catch(() => {});
  }
}

async function getCart(email) {
  if (valkeyReady) {
    const value = await valkey.hGet(cartKey(email), "items");
    return value ? JSON.parse(value) : [];
  }
  return memory.carts.get(safeEmail(email)) || [];
}

async function setCart(email, items, metadata = {}) {
  if (valkeyReady) {
    await valkey.hSet(cartKey(email), {
      email: safeEmail(email),
      phone: metadata.phone || "",
      items: JSON.stringify(items),
      updatedAt: new Date().toISOString()
    });
    await valkey.expire(cartKey(email), 60 * 60 * 6);
    return;
  }
  memory.carts.set(safeEmail(email), items);
}

async function recordTrend(item, action) {
  memory.metrics.trendingEvents += 1;
  if (!valkeyReady) return;
  await Promise.all([
    valkey.zIncrBy("rescuecart:trending", action === "reserve" ? 7 : 1, item.id),
    valkey.zIncrBy("rescuecart:seller-trust", item.trust, item.seller),
    valkey.setEx(
      `rescuecart:recommendations:${item.category}`,
      45,
      JSON.stringify(rescueItems.filter((entry) => entry.category === item.category))
    )
  ]);
}

async function seedValkey() {
  if (!valkeyReady) return;
  const exists = await valkey.exists("rescuecart:catalog");
  if (exists) return;
  await valkey.set("rescuecart:catalog", JSON.stringify(rescueItems));
  await Promise.all(
    rescueItems.map((item, index) =>
      valkey
        .multi()
        .zAdd("rescuecart:trending", { score: 100 - index * 12, value: item.id })
        .zAdd("rescuecart:seller-trust", { score: item.trust, value: item.seller })
        .exec()
    )
  );
  logActivity("Seeded catalog, trending sorted sets, and seller trust metrics");
}

async function connectValkey() {
  valkey = createClient({
    url: VALKEY_URL,
    socket: {
      connectTimeout: 1200,
      reconnectStrategy: false
    }
  });
  valkey.on("error", () => {
    valkeyReady = false;
  });
  try {
    await valkey.connect();
    valkeyReady = true;
    await seedValkey();
  } catch (error) {
    valkeyReady = false;
    console.warn(`Valkey unavailable at ${VALKEY_URL}; using memory fallback.`);
  }
}

app.get("/api/health", async (req, res) => {
  res.json({
    ok: true,
    service: "RescueCart AI API",
    valkey: valkeyReady ? "connected" : "memory fallback",
    valkeyUrl: VALKEY_URL
  });
});

app.get("/api/rescue-items", async (req, res) => {
  if (valkeyReady) {
    await valkey.incr("rescuecart:analytics:searches");
  } else {
    memory.metrics.searches += 1;
  }
  await Promise.all(rescueItems.map((item) => recordTrend(item, "view")));
  res.json({ items: rescueItems });
});

app.post("/api/session", async (req, res) => {
  const { email, phone = "" } = req.body;
  if (!/.+@.+\..+/.test(email || "")) {
    res.status(400).json({ error: "Any valid-looking email is required." });
    return;
  }
  const session = { email: safeEmail(email), phone, updatedAt: new Date().toISOString() };
  if (valkeyReady) {
    await valkey.hSet(sessionKey(email), session);
    await valkey.expire(sessionKey(email), 60 * 60 * 24 * 7);
  }
  logActivity(`Demo login stored for ${safeEmail(email)} ${phone ? "with phone contact" : ""}`);
  res.json({ user: session });
});

app.get("/api/cart/:email", async (req, res) => {
  res.json({ items: await getCart(req.params.email) });
});

app.post("/api/cart/reserve", async (req, res) => {
  const { email, phone = "", item } = req.body;
  if (!email || !item?.id) {
    res.status(400).json({ error: "email and item are required" });
    return;
  }
  const current = await getCart(email);
  const reservedItem = {
    ...item,
    cartQuantity: 1,
    phone,
    reservedAt: new Date().toISOString(),
    reservationId: `RSV-${Date.now()}`
  };
  const existing = current.find((entry) => entry.id === item.id);
  const items = existing
    ? current.map((entry) =>
        entry.id === item.id
          ? { ...entry, cartQuantity: Math.min((entry.cartQuantity || 1) + 1, item.quantity), phone }
          : entry
      )
    : [...current, reservedItem];
  await setCart(email, items, { phone });
  await recordTrend(item, "reserve");
  memory.metrics.reservations += 1;
  logActivity(`Reserved ${item.name} for ${safeEmail(email)} ${phone ? `(${phone})` : ""}`);
  res.json({ items });
});

app.patch("/api/cart/:email/items/:itemId", async (req, res) => {
  const { quantity = 1, phone = "" } = req.body;
  const current = await getCart(req.params.email);
  const items = current
    .map((entry) =>
      entry.id === req.params.itemId
        ? { ...entry, cartQuantity: Math.max(1, Math.min(Number(quantity) || 1, entry.quantity || 99)), phone: phone || entry.phone || "" }
        : entry
    )
    .filter(Boolean);
  await setCart(req.params.email, items, { phone });
  logActivity(`Cart quantity updated for ${req.params.itemId} by ${safeEmail(req.params.email)}`);
  res.json({ items });
});

app.delete("/api/cart/:email/items/:itemId", async (req, res) => {
  const current = await getCart(req.params.email);
  const items = current.filter((entry) => entry.id !== req.params.itemId);
  await setCart(req.params.email, items);
  logActivity(`Removed ${req.params.itemId} from cart for ${safeEmail(req.params.email)}`);
  res.json({ items });
});

app.patch("/api/cart/:email/contact", async (req, res) => {
  const { phone = "" } = req.body;
  const current = await getCart(req.params.email);
  const items = current.map((entry) => ({ ...entry, phone }));
  await setCart(req.params.email, items, { phone });
  logActivity(`Pickup contact updated for ${safeEmail(req.params.email)} ${phone ? `(${phone})` : ""}`);
  res.json({ items, phone });
});

app.post("/api/checkout", async (req, res) => {
  const { email, phone = "", items = [] } = req.body;
  if (!email) {
    res.status(400).json({ error: "email is required" });
    return;
  }
  if (!items.length) {
    res.status(400).json({ error: "cart is empty" });
    return;
  }
  const itemCount = items.reduce((sum, item) => sum + (item.cartQuantity || 1), 0);
  memory.lastCheckout = {
    email: safeEmail(email),
    phone,
    itemCount,
    total: items.reduce((sum, item) => sum + item.rescuePrice * (item.cartQuantity || 1), 0),
    checkedOutAt: new Date().toISOString()
  };
  await setCart(email, [], { phone });
  logActivity(`Checkout confirmed for ${safeEmail(email)} with ${itemCount} rescue item(s) ${phone ? `and contact ${phone}` : ""}`);
  res.json({ ok: true, items: [], checkout: memory.lastCheckout });
});

app.get("/api/metrics", async (req, res) => {
  let activity = memory.activity;
  let carts = memory.carts.size;
  let searches = memory.metrics.searches;
  let trust = rescueItems.map((item) => [item.seller, item.trust]);
  let trendingEvents = memory.metrics.trendingEvents;

  if (valkeyReady) {
    const keys = await valkey.keys("rescuecart:cart:*");
    const logs = await valkey.lRange("rescuecart:activity", 0, 8);
    const searchCount = await valkey.get("rescuecart:analytics:searches");
    const trending = await valkey.zRangeWithScores("rescuecart:trending", 0, -1);
    const trustRows = await valkey.zRangeWithScores("rescuecart:seller-trust", 0, -1);
    carts = keys.length;
    activity = logs.length ? logs : activity;
    searches = Number(searchCount || searches);
    trendingEvents = trending.reduce((sum, entry) => sum + entry.score, 0);
    trust = trustRows.map((entry) => [entry.value, entry.score]);
  }

  res.json({
    valkeyStatus: valkeyReady ? "connected" : "memory fallback",
    reservations: memory.metrics.reservations,
    carts,
    trendingEvents: Math.round(trendingEvents),
    rateLimitHits: memory.metrics.rateLimitHits,
    searches,
    activity,
    trust,
    lastCheckout: memory.lastCheckout
  });
});

connectValkey().finally(() => {
  app.listen(PORT, () => {
    console.log(`RescueCart AI API listening on http://localhost:${PORT}`);
  });
});
