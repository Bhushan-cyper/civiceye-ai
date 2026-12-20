"use client";

import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  Leaf,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Sprout,
  TrendingDown,
} from "lucide-react";
import { useMemo, useState } from "react";

const categories = [
  { name: "Fresh produce", icon: "🥑" },
  { name: "Dairy & eggs", icon: "🥛" },
  { name: "Bakery", icon: "🥖" },
  { name: "Pantry staples", icon: "🫙" },
  { name: "Snacks", icon: "🥜" },
  { name: "Beverages", icon: "🍵" },
];

const products = [
  {
    name: "Avocados",
    detail: "2 pieces · ripe & ready",
    category: "Fresh produce",
    price: 89,
    was: 110,
    emoji: "🥑",
    color: "mint",
  },
  {
    name: "Farm fresh eggs",
    detail: "6 pieces · free-range",
    category: "Dairy & eggs",
    price: 72,
    emoji: "🥚",
    color: "butter",
  },
  {
    name: "Sourdough loaf",
    detail: "300 g · baked this morning",
    category: "Bakery",
    price: 125,
    emoji: "🍞",
    color: "peach",
  },
  {
    name: "Baby spinach",
    detail: "100 g · locally grown",
    category: "Fresh produce",
    price: 38,
    emoji: "🥬",
    color: "sage",
  },
];

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [basketCount, setBasketCount] = useState(0);
  const [lastAdded, setLastAdded] = useState("");

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        activeCategory === null || product.category === activeCategory;
      const searchableText =
        `${product.name} ${product.detail} ${product.category}`.toLowerCase();

      return matchesCategory && searchableText.includes(normalizedQuery);
    });
  }, [activeCategory, query]);

  function addToBasket(productName: string) {
    setBasketCount((count) => count + 1);
    setLastAdded(`${productName} added to your demo basket.`);
  }

  return (
    <main>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div className="announcement">
        <Sparkles aria-hidden="true" size={14} />
        <span>A little more thoughtful. A lot more convenient.</span>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="Tezly home">
            <span className="brand-mark">
              <Leaf aria-hidden="true" size={21} strokeWidth={2.5} />
            </span>
            <span>tezly</span>
          </a>

          <div className="delivery-location">
            <span className="location-icon">
              <MapPin aria-hidden="true" size={16} />
            </span>
            <span className="location-copy">
              <span className="eyebrow">DELIVERING TO · DEMO</span>
              <span className="location-name">Indiranagar, Bengaluru</span>
            </span>
          </div>

          <div className="header-promise">
            <Clock3 aria-hidden="true" size={16} />
            <span>Your neighbourhood, on your time</span>
          </div>

          <div className="basket-count" aria-live="polite">
            <ShoppingBasket aria-hidden="true" size={17} />
            <span>{basketCount} in demo basket</span>
          </div>
        </div>
      </header>

      <div className="demo-banner">
        <ShieldCheck aria-hidden="true" size={15} />
        <span>
          Preview store · sample products and location · no real orders
        </span>
      </div>

      <div className="page-shell" id="top">
        <aside className="side-rail" aria-label="Explore Tezly">
          <p className="rail-label">YOUR EVERYDAY, EASIER</p>
          <a className="rail-link rail-link-active" href="#main-content">
            <span>✦</span> Discover
          </a>
          <a className="rail-link" href="#smart-shopping">
            <span>◌</span> Smart shopping
          </a>
          <a className="rail-link" href="#catalog">
            <span>⌕</span> The essentials
          </a>

          <div className="rail-note">
            <span className="rail-note-icon">
              <Sprout aria-hidden="true" size={17} />
            </span>
            <p className="rail-note-title">Good choices, made simpler.</p>
            <p className="rail-note-copy">
              Thoughtful tools for your kitchen, your week, and your budget.
            </p>
          </div>

          <p className="rail-caption">MADE FOR YOUR NEIGHBOURHOOD</p>
        </aside>

        <div className="content-column" id="main-content">
          <section className="hero-panel" aria-labelledby="hero-title">
            <div className="hero-copy">
              <p className="hero-kicker">
                <span className="kicker-dot" />
                YOUR NEIGHBOURHOOD, IN RHYTHM
              </p>
              <h1 id="hero-title">
                A smarter kind
                <br />
                of grocery run.
              </h1>
              <p className="hero-description">
                Everyday goodness, picked with care and brought a little closer
                to home.
              </p>
              <a className="hero-link" href="#catalog">
                Find your favourites <ArrowRight aria-hidden="true" size={16} />
              </a>
              <div className="hero-proof">
                <span className="proof-icon">
                  <BadgeCheck aria-hidden="true" size={16} />
                </span>
                <span>Thoughtful picks for everyday living</span>
              </div>
            </div>

            <div className="hero-art" aria-hidden="true">
              <div className="art-sun" />
              <div className="art-leaf art-leaf-one" />
              <div className="art-leaf art-leaf-two" />
              <div className="art-basket">
                <span className="art-produce art-avocado">🥑</span>
                <span className="art-produce art-carrot">🥕</span>
                <span className="art-produce art-lemon">🍋</span>
                <span className="art-basket-body">
                  <span className="basket-stripe" />
                </span>
              </div>
              <div className="art-stamp">
                <Leaf aria-hidden="true" size={13} />
                <span>GOOD THINGS<br />GROW HERE</span>
              </div>
            </div>

            <div className="hero-delivery">
              <span className="delivery-clock">
                <Clock3 aria-hidden="true" size={16} />
              </span>
              <span>
                <strong>15–25 min</strong>
                <small>illustrative demo estimate</small>
              </span>
            </div>
          </section>

          <section className="search-section" aria-label="Search the demo catalog">
            <label className="search-box">
              <Search aria-hidden="true" size={19} />
              <span className="sr-only">Search sample groceries</span>
              <input
                type="search"
                placeholder="What sounds good today?"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <p className="search-caption">
              A good list starts with what you love.
            </p>
          </section>

          <section className="category-section" aria-labelledby="category-title">
            <div className="section-heading">
              <div>
                <p className="section-kicker">A GOOD PLACE TO START</p>
                <h2 id="category-title">The everyday, sorted.</h2>
              </div>
              <span className="section-aside">A few of life&apos;s essentials</span>
            </div>
            <div className="category-grid">
              {categories.map((category) => (
                <button
                  className={`category-card${activeCategory === category.name ? " category-card-active" : ""}`}
                  key={category.name}
                  type="button"
                  aria-pressed={activeCategory === category.name}
                  onClick={() =>
                    setActiveCategory((current) =>
                      current === category.name ? null : category.name,
                    )
                  }
                >
                  <span className="category-emoji" aria-hidden="true">
                    {category.icon}
                  </span>
                  <span>{category.name}</span>
                  <ArrowRight aria-hidden="true" className="category-arrow" size={15} />
                </button>
              ))}
            </div>
          </section>

          <section className="catalog-section" id="catalog" aria-labelledby="catalog-title">
            <div className="section-heading catalog-heading">
              <div>
                <p className="section-kicker">A FEW NEIGHBOURHOOD FAVOURITES</p>
                <h2 id="catalog-title">Good things for today.</h2>
              </div>
              <span className="demo-tag">SAMPLE CATALOG</span>
            </div>

            <div className="product-grid">
              {visibleProducts.map((product) => (
                <article className="product-card" key={product.name}>
                  <div className={`product-art product-art-${product.color}`}>
                    {product.was && (
                      <span className="deal-label">
                        <TrendingDown aria-hidden="true" size={12} />
                        GOOD VALUE
                      </span>
                    )}
                    <span className="product-emoji" aria-hidden="true">
                      {product.emoji}
                    </span>
                    <span className="product-art-caption">TEZLY · DEMO</span>
                  </div>
                  <div className="product-info">
                    <div className="product-title-row">
                      <h3>{product.name}</h3>
                      <span className="product-price">{formatPrice(product.price)}</span>
                    </div>
                    <p className="product-detail">{product.detail}</p>
                    <div className="product-action-row">
                      <span className="product-category">{product.category}</span>
                      <button
                        className="add-button"
                        type="button"
                        onClick={() => addToBasket(product.name)}
                        aria-label={`Add ${product.name} to the demo basket`}
                      >
                        Add <span aria-hidden="true">+</span>
                      </button>
                    </div>
                    {product.was && (
                      <p className="saving-note">
                        <span>{formatPrice(product.was)}</span>
                        Save {formatPrice(product.was - product.price)}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {visibleProducts.length === 0 && (
              <div className="empty-state" role="status">
                <span aria-hidden="true">🌱</span>
                <h3>Nothing on this little shelf yet.</h3>
                <p>Try another search or clear the category filter.</p>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveCategory(null);
                  }}
                >
                  Show all sample products
                </button>
              </div>
            )}
            <p className="basket-feedback" role="status" aria-live="polite">
              {lastAdded}
            </p>
          </section>

          <section className="smart-panel" id="smart-shopping" aria-labelledby="smart-title">
            <div className="smart-icon">
              <Sparkles aria-hidden="true" size={21} />
            </div>
            <div className="smart-copy">
              <p className="section-kicker">A LITTLE HELP, WHEN YOU NEED IT</p>
              <h2 id="smart-title">Your kitchen has a clever new companion.</h2>
              <p>
                Plan meals around your week, keep an eye on your spend, and make
                the most of what&apos;s already in your pantry.
              </p>
              <span className="coming-label">AI SHOPPING COMPANION · IN DEVELOPMENT</span>
            </div>
            <div className="smart-benefits">
              <span><Leaf aria-hidden="true" size={15} /> Less food waste</span>
              <span><TrendingDown aria-hidden="true" size={15} /> More budget clarity</span>
              <span><ShoppingBasket aria-hidden="true" size={15} /> Your choices, always</span>
            </div>
          </section>

          <footer className="page-footer">
            <a className="footer-brand" href="#top">
              <Leaf aria-hidden="true" size={15} /> tezly
            </a>
            <span>Shop smarter. Live better. Delivered in minutes.</span>
            <span>Preview experience · No real orders</span>
          </footer>
        </div>
      </div>
    </main>
  );
}
