import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Basket,
  CaretRight,
  CheckCircle,
  Clock,
  Cpu,
  ForkKnife,
  HouseLine,
  Leaf,
  MagnifyingGlass,
  MapPin,
  Minus,
  Package,
  Plus,
  SealPercent,
  ShieldCheck,
  ShoppingCartSimple,
  SignOut,
  SlidersHorizontal,
  Sparkle,
  Storefront,
  Trash,
  UserCircle,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import "./RagMartPage.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:4000/api";
const fallbackImage =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80";

const demoItems = [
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
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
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
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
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
    image:
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=80",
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
    image:
      "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=900&q=80",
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
    image:
      "https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=900&q=80",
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
    image:
      "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=900&q=80",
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
    image:
      "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=900&q=80",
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
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=80",
  },
];

const categories = ["All", "Food", "Grocery", "Electronics", "Household", "Event Surplus"];
const sortOptions = ["Expiring Soon", "Biggest Discount", "Price Low to High", "Trust Score"];
const fallbackMetrics = {
  valkeyStatus: "memory fallback",
  reservations: 0,
  carts: 0,
  trendingEvents: 0,
  rateLimitHits: 0,
  searches: 0,
  activity: ["Local preview ready"],
  lastCheckout: null,
};

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatTime = (seconds) => {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
};

const isValidDemoEmail = (email) => /\S+@\S+\.\S+/.test(email);

function parseActivity(line = "") {
  const timeMatch = line.match(/^(\d{4}-\d{2}-\d{2}T[^\s]+)\s+(.*)$/);
  const message = timeMatch ? timeMatch[2] : line;
  const timestamp = timeMatch
    ? new Intl.DateTimeFormat("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "short",
      }).format(new Date(timeMatch[1]))
    : "Demo";
  const lower = message.toLowerCase();

  if (lower.includes("checkout confirmed")) return { type: "checkout", label: "Checkout", message, timestamp };
  if (lower.includes("reserved")) return { type: "reserved", label: "Reserved", message, timestamp };
  if (lower.includes("removed")) return { type: "removed", label: "Removed", message, timestamp };
  if (lower.includes("contact")) return { type: "contact", label: "Contact", message, timestamp };
  return { type: "system", label: "System", message, timestamp };
}

function ProductImage({ src, alt }) {
  return (
    <img
      src={src || fallbackImage}
      alt={alt}
      loading="lazy"
      onError={(event) => {
        event.currentTarget.src = fallbackImage;
      }}
    />
  );
}

function LoginModal({ initialEmail = "", initialPhone = "", onClose, onLogin }) {
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    if (!isValidDemoEmail(email)) {
      setError("Use any valid-looking email for the demo.");
      return;
    }
    onLogin({ email: email.trim().toLowerCase(), phone: phone.trim() });
  };

  return (
    <div className="rc-modal" role="dialog" aria-modal="true">
      <form className="rc-modal__panel" onSubmit={submit}>
        <button className="rc-icon-button rc-modal__close" type="button" onClick={onClose}>
          <X size={18} weight="bold" />
        </button>
        <span className="rc-eyebrow">Demo login</span>
        <h2>Login to reserve surplus</h2>
        <p>Use any valid email. Add a phone number if you want pickup updates shown in checkout.</p>
        <label>
          Email
          <input
            autoFocus
            type="email"
            value={email}
            placeholder="judge@example.com"
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label>
          Phone number optional
          <input
            type="tel"
            value={phone}
            placeholder="+91 98765 43210"
            onChange={(event) => setPhone(event.target.value)}
          />
        </label>
        <span className="rc-helper">Add phone number for pickup updates.</span>
        {error && <span className="rc-error">{error}</span>}
        <button className="rc-primary" type="submit">Continue</button>
      </form>
    </div>
  );
}

function Toasts({ toasts, onDismiss }) {
  return (
    <div className="rc-toasts" aria-live="polite">
      {toasts.map((toast) => (
        <button className={`rc-toast rc-toast--${toast.type}`} key={toast.id} onClick={() => onDismiss(toast.id)}>
          {toast.type === "error" ? <WarningCircle size={18} /> : <CheckCircle size={18} weight="fill" />}
          <span>{toast.message}</span>
        </button>
      ))}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="rc-product-card rc-product-card--skeleton">
      <div className="rc-skeleton rc-skeleton--image" />
      <div className="rc-product-card__body">
        <div className="rc-skeleton rc-skeleton--line" />
        <div className="rc-skeleton rc-skeleton--title" />
        <div className="rc-skeleton rc-skeleton--line" />
        <div className="rc-skeleton rc-skeleton--button" />
      </div>
    </div>
  );
}

function ProductCard({ item, now, inCart, justAdded, busy, onReserve }) {
  const soldOut = item.quantity <= 0;

  return (
    <article className={`rc-product-card ${inCart ? "is-in-cart" : ""}`}>
      <div className="rc-product-card__image">
        <ProductImage src={item.image} alt={item.name} />
        <span className="rc-discount-badge">{item.discount}% off</span>
        <span className="rc-expiry-badge"><Clock size={14} weight="fill" /> {formatTime(item.expiresIn - now)}</span>
      </div>
      <div className="rc-product-card__body">
        <div className="rc-product-card__meta">
          <span className="rc-category-pill">{item.category}</span>
          <span><MapPin size={14} /> {item.distance}</span>
        </div>
        <h3>{item.name}</h3>
        <p>{item.seller}</p>
        <div className="rc-card-facts">
          <span><Package size={15} /> {item.quantity} left</span>
          <span><ShieldCheck size={15} /> {item.trust}% trust</span>
        </div>
        <span className="rc-pickup">Pickup {item.pickupWindow}</span>
        <div className="rc-price-row">
          <div>
            <del>{formatMoney(item.originalPrice)}</del>
            <strong>{formatMoney(item.rescuePrice)}</strong>
          </div>
          <button className="rc-primary rc-primary--compact" onClick={() => onReserve(item)} disabled={busy || soldOut}>
            {soldOut ? "Sold out" : busy ? "Adding" : justAdded ? "Added to cart" : inCart ? "Add another" : "Reserve"}
          </button>
        </div>
      </div>
    </article>
  );
}

function CartDrawer({
  open,
  cart,
  user,
  phoneDraft,
  checkoutSuccess,
  setPhoneDraft,
  onClose,
  onQuantity,
  onRemove,
  onCheckout,
  onLogin,
  onSaveContact,
  checkoutBusy,
}) {
  const subtotal = cart.reduce((sum, item) => sum + item.rescuePrice * (item.cartQuantity || 1), 0);
  const itemCount = cart.reduce((sum, item) => sum + (item.cartQuantity || 1), 0);

  return (
    <div className={`rc-cart-shell ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <button className="rc-cart-scrim" onClick={onClose} />
      <aside className="rc-cart-drawer">
        <div className="rc-cart-drawer__header">
          <div>
            <span className="rc-eyebrow">Reservation cart</span>
            <h2>{itemCount} rescue item{itemCount === 1 ? "" : "s"}</h2>
          </div>
          <button className="rc-icon-button" onClick={onClose}>
            <X size={18} weight="bold" />
          </button>
        </div>

        {checkoutSuccess ? (
          <div className="rc-confirmation">
            <div className="rc-confirmation__icon"><CheckCircle size={42} weight="fill" /></div>
            <h3>Reservation confirmed</h3>
            <p>Pickup contact: {phoneDraft || user?.email}</p>
            <button className="rc-primary" onClick={onClose}>Back to deals</button>
          </div>
        ) : !user ? (
          <div className="rc-empty-state">
            <ShoppingCartSimple size={42} weight="duotone" />
            <h3>Login to reserve items</h3>
            <p>Your cart is connected to your demo email session.</p>
            <button className="rc-primary" onClick={onLogin}>Login</button>
          </div>
        ) : cart.length === 0 ? (
          <div className="rc-empty-state">
            <Basket size={42} weight="duotone" />
            <h3>Your cart is empty</h3>
            <p>Add a rescue deal to reserve pickup with a seller.</p>
          </div>
        ) : (
          <>
            <div className="rc-cart-items">
              {cart.map((item) => (
                <div className="rc-cart-item" key={item.id}>
                  <ProductImage src={item.image} alt={item.name} />
                  <div className="rc-cart-item__info">
                    <strong>{item.name}</strong>
                    <span>{item.seller}</span>
                    <b>{formatMoney(item.rescuePrice)}</b>
                    <div className="rc-quantity">
                      <button onClick={() => onQuantity(item, (item.cartQuantity || 1) - 1)} disabled={(item.cartQuantity || 1) <= 1}>
                        <Minus size={14} />
                      </button>
                      <span>{item.cartQuantity || 1}</span>
                      <button onClick={() => onQuantity(item, (item.cartQuantity || 1) + 1)}>
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <button className="rc-remove" onClick={() => onRemove(item)} aria-label={`Remove ${item.name}`}>
                    <Trash size={17} />
                  </button>
                </div>
              ))}
            </div>
            <div className="rc-cart-footer">
              <div className="rc-contact-box">
                <label>
                  Pickup phone
                  <input
                    type="tel"
                    value={phoneDraft}
                    placeholder="Add phone number for pickup updates"
                    onChange={(event) => setPhoneDraft(event.target.value)}
                  />
                </label>
                <button className="rc-secondary" onClick={onSaveContact}>Edit contact</button>
              </div>
              <div className="rc-cart-summary-card">
                <span>Subtotal</span>
                <strong>{formatMoney(subtotal)}</strong>
              </div>
              <button className="rc-primary rc-checkout" onClick={onCheckout} disabled={checkoutBusy}>
                {checkoutBusy ? "Reserving" : "Checkout and reserve"}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function RagMartPage() {
  const [items, setItems] = useState(demoItems);
  const [metrics, setMetrics] = useState(fallbackMetrics);
  const [cart, setCart] = useState([]);
  const [now, setNow] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sellerFilter, setSellerFilter] = useState("");
  const [sortBy, setSortBy] = useState("Expiring Soon");
  const [loading, setLoading] = useState(true);
  const [loginOpen, setLoginOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [pendingItem, setPendingItem] = useState(null);
  const [busyItemId, setBusyItemId] = useState("");
  const [addedItemId, setAddedItemId] = useState("");
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState("");
  const [toasts, setToasts] = useState([]);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("rescuecart:user")) || null;
    } catch (error) {
      return null;
    }
  });

  const addToast = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current, { id, message, type }].slice(-4));
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const request = useCallback(async (path, options) => {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  }, []);

  const refreshMetrics = useCallback(async () => {
    try {
      const data = await request("/metrics");
      setMetrics(data);
    } catch (error) {
      setMetrics(fallbackMetrics);
    }
  }, [request]);

  const refreshCart = useCallback(
    async (email) => {
      if (!email) {
        setCart([]);
        return;
      }
      try {
        const data = await request(`/cart/${encodeURIComponent(email)}`);
        const nextCart = data.items || [];
        setCart(nextCart);
        localStorage.setItem(`rescuecart:cart:${email}`, JSON.stringify(nextCart));
      } catch (error) {
        setCart(JSON.parse(localStorage.getItem(`rescuecart:cart:${email}`)) || []);
        addToast("Using local cart fallback", "warning");
      }
    },
    [addToast, request]
  );

  useEffect(() => {
    const timer = setInterval(() => setNow((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const hydrate = async () => {
      setLoading(true);
      try {
        const data = await request("/rescue-items");
        setItems(data.items || demoItems);
      } catch (error) {
        setItems(demoItems);
        addToast("Backend unavailable. Showing demo products.", "warning");
      } finally {
        setLoading(false);
        refreshMetrics();
      }
    };
    hydrate();
  }, [addToast, request, refreshMetrics]);

  useEffect(() => {
    if (user?.email) {
      localStorage.setItem("rescuecart:user", JSON.stringify(user));
      setPhoneDraft(user.phone || "");
      refreshCart(user.email);
    } else {
      localStorage.removeItem("rescuecart:user");
      setCart([]);
    }
  }, [refreshCart, user]);

  const cartCount = cart.reduce((sum, item) => sum + (item.cartQuantity || 1), 0);
  const inCartIds = new Set(cart.map((item) => item.id));
  const filtersActive = Boolean(search.trim() || category !== "All" || sellerFilter);
  const backendLabel = metrics.valkeyStatus === "connected" ? "Connected mode" : "Local preview mode";

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = items.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesSeller = !sellerFilter || item.seller === sellerFilter;
      const haystack = `${item.name} ${item.seller} ${item.category}`.toLowerCase();
      return matchesCategory && matchesSeller && (!query || haystack.includes(query));
    });

    return [...result].sort((a, b) => {
      if (sortBy === "Biggest Discount") return b.discount - a.discount;
      if (sortBy === "Price Low to High") return a.rescuePrice - b.rescuePrice;
      if (sortBy === "Trust Score") return b.trust - a.trust;
      return a.expiresIn - b.expiresIn;
    });
  }, [category, items, search, sellerFilter, sortBy]);

  const sellerSummaries = useMemo(
    () =>
      Object.values(
        items.reduce((acc, item) => {
          if (!acc[item.seller]) {
            acc[item.seller] = {
              seller: item.seller,
              category: item.category,
              distance: item.distance,
              trust: item.trust,
              deals: 0,
            };
          }
          acc[item.seller].deals += 1;
          acc[item.seller].trust = Math.max(acc[item.seller].trust, item.trust);
          return acc;
        }, {})
      ),
    [items]
  );

  const activity = useMemo(
    () => (metrics.activity || []).slice(0, 6).map(parseActivity),
    [metrics.activity]
  );

  const saveUserSession = async (nextUser) => {
    try {
      const data = await request("/session", {
        method: "POST",
        body: JSON.stringify(nextUser),
      });
      setUser(data.user || nextUser);
    } catch (error) {
      setUser(nextUser);
      addToast("Login saved locally while backend is unavailable", "warning");
    }
  };

  const login = async (nextUser) => {
    await saveUserSession(nextUser);
    setLoginOpen(false);
    addToast(`Logged in as ${nextUser.email}`);
    if (pendingItem) {
      await reserveItem(pendingItem, nextUser);
      setPendingItem(null);
    }
  };

  const reserveItem = async (item, sessionUser = user) => {
    if (!sessionUser?.email) {
      setPendingItem(item);
      setLoginOpen(true);
      return;
    }
    if (item.quantity <= 0) {
      addToast(`${item.name} is sold out`, "error");
      return;
    }

    setCheckoutSuccess(false);
    setBusyItemId(item.id);
    const optimistic = cart.some((entry) => entry.id === item.id)
      ? cart.map((entry) =>
          entry.id === item.id
            ? { ...entry, cartQuantity: Math.min((entry.cartQuantity || 1) + 1, entry.quantity || 99), phone: sessionUser.phone || phoneDraft }
            : entry
        )
      : [...cart, { ...item, cartQuantity: 1, phone: sessionUser.phone || phoneDraft }];

    setCart(optimistic);
    setAddedItemId(item.id);
    addToast(`${item.name} added to cart`);
    setCartOpen(true);

    try {
      const data = await request("/cart/reserve", {
        method: "POST",
        body: JSON.stringify({
          email: sessionUser.email,
          phone: sessionUser.phone || phoneDraft || "",
          item,
        }),
      });
      setCart(data.items || optimistic);
      localStorage.setItem(`rescuecart:cart:${sessionUser.email}`, JSON.stringify(data.items || optimistic));
    } catch (error) {
      localStorage.setItem(`rescuecart:cart:${sessionUser.email}`, JSON.stringify(optimistic));
      addToast("Backend unavailable. Cart saved locally.", "warning");
    } finally {
      setBusyItemId("");
      window.setTimeout(() => setAddedItemId(""), 1800);
      refreshMetrics();
    }
  };

  const updateQuantity = async (item, quantity) => {
    if (!user?.email) return;
    const safeQuantity = Math.max(1, Math.min(quantity, item.quantity || 99));
    const nextCart = cart.map((entry) => (entry.id === item.id ? { ...entry, cartQuantity: safeQuantity } : entry));
    setCart(nextCart);
    try {
      const data = await request(`/cart/${encodeURIComponent(user.email)}/items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity: safeQuantity, phone: phoneDraft }),
      });
      setCart(data.items || nextCart);
    } catch (error) {
      localStorage.setItem(`rescuecart:cart:${user.email}`, JSON.stringify(nextCart));
      addToast("Quantity saved locally", "warning");
    } finally {
      refreshMetrics();
    }
  };

  const removeItem = async (item) => {
    if (!user?.email) return;
    const nextCart = cart.filter((entry) => entry.id !== item.id);
    setCart(nextCart);
    addToast(`${item.name} removed`);
    try {
      const data = await request(`/cart/${encodeURIComponent(user.email)}/items/${item.id}`, {
        method: "DELETE",
      });
      setCart(data.items || nextCart);
    } catch (error) {
      localStorage.setItem(`rescuecart:cart:${user.email}`, JSON.stringify(nextCart));
      addToast("Remove saved locally", "warning");
    } finally {
      refreshMetrics();
    }
  };

  const saveContact = async () => {
    if (!user?.email) {
      setLoginOpen(true);
      return;
    }
    const nextUser = { ...user, phone: phoneDraft.trim() };
    setUser(nextUser);
    try {
      await request(`/cart/${encodeURIComponent(user.email)}/contact`, {
        method: "PATCH",
        body: JSON.stringify({ phone: phoneDraft.trim() }),
      });
      await request("/session", {
        method: "POST",
        body: JSON.stringify(nextUser),
      });
      addToast("Pickup contact updated");
    } catch (error) {
      addToast("Pickup contact saved locally", "warning");
    } finally {
      refreshCart(user.email);
      refreshMetrics();
    }
  };

  const checkout = async () => {
    if (!user?.email) {
      setLoginOpen(true);
      return;
    }
    if (!cart.length) {
      addToast("Add a rescue item before checkout", "error");
      return;
    }

    setCheckoutBusy(true);
    try {
      if (phoneDraft.trim() !== (user.phone || "")) await saveContact();
      const data = await request("/checkout", {
        method: "POST",
        body: JSON.stringify({
          email: user.email,
          phone: phoneDraft.trim(),
          items: cart,
        }),
      });
      setCart(data.items || []);
      localStorage.setItem(`rescuecart:cart:${user.email}`, JSON.stringify(data.items || []));
      const count = data.checkout?.itemCount || cartCount;
      setCheckoutSuccess(true);
      setCartOpen(true);
      addToast(`Reservation confirmed for ${count} item${count === 1 ? "" : "s"}`);
    } catch (error) {
      addToast("Checkout failed. Cart was not cleared.", "error");
    } finally {
      setCheckoutBusy(false);
      refreshMetrics();
    }
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSellerFilter("");
  };

  const logout = () => {
    setUser(null);
    setPhoneDraft("");
    setCheckoutSuccess(false);
    addToast("Logged out");
  };

  return (
    <main className="rescuecart-page">
      <header className="rc-header">
        <a href="#top" className="rc-brand" aria-label="RescueCart home">
          <span className="rc-brand__mark"><Leaf size={21} weight="fill" /></span>
          <span>RescueCart</span>
        </a>
        <div className="rc-header-search">
          <MagnifyingGlass size={18} />
          <input
            value={search}
            placeholder="Search products, sellers, categories"
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <nav className="rc-quick-nav" aria-label="Page sections">
          <a href="#deals">Deals</a>
          <a href="#activity">Activity</a>
          <a href="#nearby">Nearby</a>
          <a href="#ops">Ops</a>
        </nav>
        <div className="rc-header-actions">
          <button className="rc-ghost" onClick={() => setLoginOpen(true)}>
            <UserCircle size={19} weight="duotone" />
            {user ? user.email.split("@")[0] : "Login"}
          </button>
          {user && (
            <button className="rc-ghost rc-logout" onClick={logout}>
              <SignOut size={18} /> Logout
            </button>
          )}
          <button className="rc-cart-button" onClick={() => setCartOpen(true)}>
            <ShoppingCartSimple size={20} weight="fill" />
            <span key={cartCount}>{cartCount}</span>
          </button>
        </div>
      </header>

      <section id="top" className="rc-market-hero rc-reveal">
        <div className="rc-hero-copy">
          <span className="rc-eyebrow">Neighborhood surplus marketplace</span>
          <h1>Rescue surplus deals near you</h1>
          <p>Find discounted food, groceries, electronics, and essentials from trusted local sellers before they expire or go unused.</p>
          <div className="rc-hero-actions">
            <a className="rc-primary" href="#deals">Browse deals</a>
            <button className="rc-secondary" onClick={() => setCartOpen(true)}>View cart</button>
          </div>
          <div className="rc-trust-badges">
            <span><Clock size={15} /> Live pickup windows</span>
            <span><ShieldCheck size={15} /> Trusted local sellers</span>
            <span><SealPercent size={15} /> Up to 70% off</span>
          </div>
        </div>
        <div className="rc-market-board">
          <div className="rc-market-board__top">
            <span>Today nearby</span>
            <strong>{items.length} live deals</strong>
          </div>
          {items.slice(0, 3).map((item) => (
            <button className="rc-board-row" key={item.id} onClick={() => setSellerFilter(item.seller)}>
              <ProductImage src={item.image} alt={item.name} />
              <span>
                <b>{item.name}</b>
                <small>{item.distance} · pickup {item.pickupWindow}</small>
              </span>
              <CaretRight size={18} />
            </button>
          ))}
          <div className="rc-status-mini">
            <b>{backendLabel}</b>
            <span>admin mode in Ops</span>
          </div>
        </div>
      </section>

      <section className="rc-feature-strip rc-reveal" aria-label="Featured rescue deals">
        {items.slice(0, 3).map((item) => (
          <article className="rc-feature-card" key={item.id}>
            <ProductImage src={item.image} alt={item.name} />
            <div>
              <span>{item.category}</span>
              <strong>{item.name}</strong>
              <small>{formatMoney(item.rescuePrice)} · {item.discount}% off</small>
            </div>
          </article>
        ))}
      </section>

      <section className="rc-filter-panel rc-reveal" aria-label="Search and filters">
        <div className="rc-filter-panel__top">
          <div>
            <strong>Showing {filteredItems.length} of {items.length} rescue deals</strong>
            {sellerFilter && <span>Filtered by {sellerFilter}</span>}
          </div>
          {filtersActive && <button className="rc-clear-filter" onClick={clearFilters}>Clear filters</button>}
        </div>
        <div className="rc-filter-controls">
          <div className="rc-category-chips">
            {categories.map((name) => (
              <button
                key={name}
                className={category === name ? "is-active" : ""}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>
          <label className="rc-sort">
            <SlidersHorizontal size={17} />
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              {sortOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section id="deals" className="rc-products-section rc-reveal">
        <div className="rc-section-title">
          <h2>Available rescue deals</h2>
          <p>Reserve now, pick up during the seller window.</p>
        </div>
        <div className="rc-products-grid">
          {loading
            ? Array.from({ length: 8 }).map((_, index) => <ProductSkeleton key={index} />)
            : filteredItems.map((item) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  now={now}
                  inCart={inCartIds.has(item.id)}
                  justAdded={addedItemId === item.id}
                  busy={busyItemId === item.id}
                  onReserve={reserveItem}
                />
              ))}
        </div>
      </section>

      <section className="rc-dashboard-grid">
        <div id="activity" className="rc-activity-card rc-reveal">
          <div className="rc-section-title">
            <h2>Recent activity</h2>
            <p>Readable marketplace events from the backend log.</p>
          </div>
          <div className="rc-activity-list">
            {activity.map((event, index) => (
              <div className={`rc-activity-row rc-activity-row--${event.type}`} key={`${event.message}-${index}`}>
                <span className="rc-activity-icon"><Sparkle size={16} weight="fill" /></span>
                <div>
                  <strong>{event.label}</strong>
                  <p>{event.message}</p>
                </div>
                <time>{event.timestamp}</time>
              </div>
            ))}
          </div>
        </div>

        <div id="nearby" className="rc-nearby-card rc-reveal">
          <div className="rc-section-title">
            <h2>Nearby sellers</h2>
            <p>Tap a seller to highlight their active rescue deals.</p>
          </div>
          <div className="rc-mini-map">
            {sellerSummaries.slice(0, 5).map((seller, index) => (
              <button
                className={`pin pin-${index + 1} ${sellerFilter === seller.seller ? "is-active" : ""}`}
                key={seller.seller}
                onClick={() => setSellerFilter(sellerFilter === seller.seller ? "" : seller.seller)}
              >
                {index + 1}
              </button>
            ))}
          </div>
          <div className="rc-seller-list">
            {sellerSummaries.slice(0, 5).map((seller) => (
              <button
                className={`rc-seller-card ${sellerFilter === seller.seller ? "is-active" : ""}`}
                key={seller.seller}
                onClick={() => setSellerFilter(sellerFilter === seller.seller ? "" : seller.seller)}
              >
                <Storefront size={18} />
                <div>
                  <strong>{seller.seller}</strong>
                  <span>{seller.category} · {seller.distance}</span>
                </div>
                <b>{seller.trust}%</b>
                <small>{seller.deals} deal{seller.deals === 1 ? "" : "s"}</small>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="ops" className="rc-ops rc-reveal">
        <div className="rc-section-title rc-section-title--dark">
          <h2>Ops Command Center</h2>
          <p>Valkey-backed proof for cart hashes, trends, activity, rate limits, and checkout state.</p>
        </div>
        <div className="rc-ops-grid">
          <div><span>Backend mode</span><strong>{backendLabel}</strong></div>
          <div><span>Cart keys</span><strong>{metrics.carts}</strong></div>
          <div><span>Trending events</span><strong>{metrics.trendingEvents}</strong></div>
          <div><span>Rate limit count</span><strong>{metrics.rateLimitHits}</strong></div>
          <div><span>Logged-in user</span><strong>{user?.email ? user.email.split("@")[0] : "guest"}</strong></div>
          <div><span>Cart items</span><strong>{cartCount}</strong></div>
          <div className="rc-ops-wide">
            <span>Last checkout</span>
            <strong>
              {metrics.lastCheckout
                ? `${metrics.lastCheckout.itemCount} item(s), ${formatMoney(metrics.lastCheckout.total)}`
                : "none yet"}
            </strong>
          </div>
        </div>
        <div className="rc-ops-terminal">
          <div className="rc-terminal-bar">
            <span />
            <span />
            <span />
            <b>activity.log</b>
          </div>
          <div className="rc-terminal-scroll">
            {(metrics.activity || []).slice(0, 12).map((line) => <p key={line}>{line}</p>)}
          </div>
        </div>
      </section>

      <nav className="rc-mobile-nav">
        <a href="#top"><HouseLine size={21} /> Home</a>
        <a href="#deals"><ForkKnife size={21} /> Deals</a>
        <button onClick={() => setCartOpen(true)}><ShoppingCartSimple size={21} /> Cart {cartCount}</button>
        <a href="#ops"><Cpu size={21} /> Ops</a>
      </nav>

      <CartDrawer
        open={cartOpen}
        cart={cart}
        user={user}
        phoneDraft={phoneDraft}
        checkoutSuccess={checkoutSuccess}
        setPhoneDraft={setPhoneDraft}
        onClose={() => setCartOpen(false)}
        onQuantity={updateQuantity}
        onRemove={removeItem}
        onCheckout={checkout}
        onLogin={() => setLoginOpen(true)}
        onSaveContact={saveContact}
        checkoutBusy={checkoutBusy}
      />

      <Toasts toasts={toasts} onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))} />

      {loginOpen && (
        <LoginModal
          initialEmail={user?.email || ""}
          initialPhone={phoneDraft || user?.phone || ""}
          onClose={() => {
            setLoginOpen(false);
            setPendingItem(null);
          }}
          onLogin={login}
        />
      )}
    </main>
  );
}

export default RagMartPage;
