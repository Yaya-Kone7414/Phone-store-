
import { useEffect, useMemo, useState } from 'react';
import './App.css';
import { supabase } from './supabase';

const PHONE = '212680121641';

const money = value =>
  new Intl.NumberFormat('fr-FR').format(value) + ' €';

const tags = {
  Apple: 'BEST-SELLER',
  Samsung: 'NOUVEAU',
  Google: 'TENDANCE',
  Xiaomi: 'BON PRIX'
};

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('phoneStoreCart')) || [];
    } catch {
      return [];
    }
  });

  const [showCart, setShowCart] = useState(false);
  const [showOrder, setShowOrder] = useState(false);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tous');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setLoadError('');

      const { data, error } = await supabase
        .from('products')
        .select('id, name, brand, price, color, image_url, stock')
        .eq('active', true)
        .order('id', { ascending: true });

      if (error) {
        console.error('Erreur Supabase :', error);
        setLoadError('Impossible de charger les téléphones.');
        setLoading(false);
        return;
      }

      const formattedProducts = data.map(product => ({
        id: product.id,
        name: product.name,
        brand: product.brand,
        category: product.brand,
        price: Number(product.price),
        color: product.color || '',
        image: product.image_url || '',
        stock: product.stock,
        tag: tags[product.brand] || 'PHONE STORE'
      }));

      setProducts(formattedProducts);
      setLoading(false);
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem('phoneStoreCart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = product => {
    if (product.stock <= 0) {
      alert('Ce téléphone est indisponible.');
      return;
    }

    setCart(current => {
      const existing = current.find(item => item.id === product.id);

      if (existing) {
        if (existing.quantity >= product.stock) {
          alert('Stock insuffisant.');
          return current;
        }

        return current.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });

    setShowCart(true);
  };

  const updateQuantity = (id, amount) => {
    setCart(current =>
      current
        .map(item => {
          if (item.id !== id) return item;

          const product = products.find(p => p.id === id);
          const newQuantity = item.quantity + amount;

          if (newQuantity > (product?.stock ?? item.stock)) {
            alert('Stock insuffisant.');
            return item;
          }

          return { ...item, quantity: newQuantity };
        })
        .filter(item => item.quantity > 0)
    );
  };

  const removeFromCart = id => {
    setCart(current => current.filter(item => item.id !== id));
  };

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory =
        activeCategory === 'Tous' ||
        product.category === activeCategory;

      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.brand.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [products, search, activeCategory]);

  const sendOrder = e => {
    e.preventDefault();

    if (cart.length === 0) {
      alert('Votre panier est vide.');
      return;
    }

    const data = new FormData(e.currentTarget);

    const message = `
🛍️ NOUVELLE COMMANDE - PHONE STORE

👤 CLIENT
Nom : ${data.get('nom')}
Téléphone : ${data.get('telephone')}
Email : ${data.get('email') || 'Non renseigné'}

📍 LIVRAISON
Ville : ${data.get('ville')}
Adresse : ${data.get('adresse')}

💳 PAIEMENT
Paiement à la livraison

📱 PRODUITS COMMANDÉS
${cart.map(item =>
  `${item.name} x ${item.quantity} = ${money(item.price * item.quantity)}`
).join('\n')}

💰 TOTAL : ${money(totalPrice)}
    `;

    window.open(
      `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  };

  return (
    <div className="app">

      <div className="topbar">
        PHONE STORE — La technologie au meilleur prix
      </div>

      <header className="navbar">
        <a href="#home" className="logo">
          PHONE<span>STORE.</span>
        </a>

        <nav>
          <a href="#home">Accueil</a>
          <a href="#products">Téléphones</a>
          <a href="#brands">Marques</a>
          <a href="#contact">Contact</a>
        </nav>

        <button className="cart-button" onClick={() => setShowCart(true)}>
          🛒 Panier <span>{totalItems}</span>
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">BIENVENUE CHEZ PHONE STORE</span>

            <h1>
              Le smartphone<br />
              qui vous <span>ressemble.</span>
            </h1>

            <p>
              Découvrez les derniers smartphones des plus grandes marques
              au meilleur prix.
            </p>

            <a href="#products" className="hero-button">
              Découvrir la boutique →
            </a>
          </div>

          <div className="hero-visual">
            <div className="hero-circle"></div>
            <div className="hero-phone">📱</div>
            <span className="hero-label">NEW GENERATION</span>
          </div>
        </section>

        <section className="products-section" id="products">
          <div className="section-heading">
            <div>
              <span className="eyebrow">NOTRE COLLECTION</span>
              <h2>Nos smartphones</h2>
            </div>
          </div>

          <div className="catalog-controls">
            <div className="category-filters">
              {['Tous', 'Apple', 'Samsung', 'Google', 'Xiaomi'].map(category => (
                <button
                  key={category}
                  className={activeCategory === category ? 'active' : ''}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <input
              type="search"
              placeholder="Rechercher un téléphone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {loading && <p>Chargement des téléphones...</p>}

          {loadError && <p role="alert">{loadError}</p>}

          {!loading && !loadError && (
            <>
              <div className="products-grid">
                {filteredProducts.map(product => (
                  <article className="product-card" key={product.id}>
                    <div className="product-image">
                      <span className="product-tag">{product.tag}</span>

                      {product.image && (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="phone-image"
                          onError={e => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling.style.display = 'grid';
                          }}
                        />
                      )}

                      <div
                        className="image-placeholder"
                        style={{ display: product.image ? 'none' : 'grid' }}
                      >
                        📱
                        <span>{product.name}</span>
                      </div>
                    </div>

                    <div className="product-info">
                      <span className="product-brand">{product.brand}</span>
                      <h3>{product.name}</h3>
                      <p className="product-color">{product.color}</p>

                      <p className="product-color">
                        {product.stock > 0
                          ? `${product.stock} disponible(s)`
                          : 'Rupture de stock'}
                      </p>

                      <div className="product-bottom">
                        <strong>{money(product.price)}</strong>

                        <button
                          className="add-button"
                          onClick={() => addToCart(product)}
                          disabled={product.stock <= 0}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <p>Aucun téléphone trouvé.</p>
              )}
            </>
          )}
        </section>

        <section className="brands-section" id="brands">
          <div className="section-heading">
            <span className="eyebrow">NOS MARQUES</span>
            <h2>Les grandes marques au même endroit.</h2>
          </div>

          <div className="brands-grid">
            {['Apple', 'Samsung', 'Google', 'Xiaomi'].map(brand => (
              <button
                key={brand}
                className="brand-item"
                onClick={() => {
                  setActiveCategory(brand);
                  document.getElementById('products').scrollIntoView({
                    behavior: 'smooth'
                  });
                }}
              >
                {brand} ↗
              </button>
            ))}
          </div>
        </section>

        <section className="contact-section" id="contact">
          <h2>Besoin d'un renseignement ?</h2>
          <p>Notre équipe est à votre écoute.</p>

          <a href={`tel:+${PHONE}`} className="contact-button">
            📞 Appelez-nous : 06 80 12 16 41
          </a>

          <p>Contactez-nous également sur WhatsApp.</p>

          <a
            href={`https://wa.me/${PHONE}`}
            target="_blank"
            rel="noreferrer"
            className="contact-button"
          >
            Contacter PHONE STORE sur WhatsApp
          </a>
        </section>
      </main>

      <footer className="footer">
        <a href="#home" className="logo">
          PHONE<span>STORE.</span>
        </a>
        <p>© 2026 PHONE STORE. Tous droits réservés.</p>
      </footer>

      {showCart && (
        <div className="cart-overlay" onClick={() => setShowCart(false)}>
          <aside className="cart-panel" onClick={e => e.stopPropagation()}>

            <div className="cart-header">
              <h2>Mon panier ({totalItems})</h2>
              <button
                className="close-cart"
                onClick={() => setShowCart(false)}
              >
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">
                <h3>Votre panier est vide</h3>
                <p>Ajoutez un smartphone pour continuer.</p>
                <button
                  className="primary-button"
                  onClick={() => setShowCart(false)}
                >
                  Continuer mes achats
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map(item => (
                    <div className="cart-item" key={item.id}>
                      <img src={item.image} alt={item.name} />

                      <div className="cart-item-info">
                        <strong>{item.name}</strong>
                        <span>{money(item.price)}</span>

                        <div className="quantity-controls">
                          <button onClick={() => updateQuantity(item.id, -1)}>
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button onClick={() => updateQuantity(item.id, 1)}>
                            +
                          </button>
                        </div>

                        <button
                          className="remove-item"
                          onClick={() => removeFromCart(item.id)}
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div>
                    <span>Total</span>
                    <strong>{money(totalPrice)}</strong>
                  </div>

                  <button
                    className="checkout-button"
                    onClick={() => {
                      setShowCart(false);
                      setShowOrder(true);
                    }}
                  >
                    Passer commande →
                  </button>

                  <button
                    className="continue-button"
                    onClick={() => setShowCart(false)}
                  >
                    Continuer mes achats
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {showOrder && (
        <div className="order-overlay">
          <div className="order-container">

            <button
              className="close-cart"
              onClick={() => setShowOrder(false)}
            >
              ×
            </button>

            <div className="order-heading">
              <span>PHONE STORE</span>
              <h2>Vos coordonnées</h2>
              <p>
                Remplissez les informations suivantes pour finaliser
                votre commande.
              </p>
            </div>

            <div className="order-recap">
              <h3>Votre commande</h3>

              {cart.map(item => (
                <p key={item.id}>
                  {item.name} × {item.quantity}
                  <strong>{money(item.price * item.quantity)}</strong>
                </p>
              ))}

              <div className="order-total">
                <span>Total à payer</span>
                <strong>{money(totalPrice)}</strong>
              </div>
            </div>

            <form className="order-form" onSubmit={sendOrder}>
              <label>Nom et prénom *</label>
              <input
                name="nom"
                type="text"
                placeholder="Votre nom complet"
                required
              />

              <label>Numéro de téléphone *</label>
              <input
                name="telephone"
                type="tel"
                placeholder="06 XX XX XX XX"
                required
              />

              <label>Adresse e-mail</label>
              <input
                name="email"
                type="email"
                placeholder="exemple@email.com"
              />

              <label>Ville *</label>
              <input
                name="ville"
                type="text"
                placeholder="Votre ville"
                required
              />

              <label>Adresse de livraison *</label>
              <textarea
                name="adresse"
                placeholder="Votre quartier, rue, numéro de maison..."
                required
              />

              <button type="submit" className="submit-order">
                Envoyer ma commande sur WhatsApp →
              </button>

              <button
                type="button"
                className="continue-button"
                onClick={() => setShowOrder(false)}
              >
                Retour à la boutique
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
