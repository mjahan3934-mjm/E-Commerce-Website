const { useState, useEffect, useContext } = React;
const html = htm.bind(React.createElement);
const money = n => '৳' + n.toLocaleString('en-IN');

// Product management: edit this list to add or change products.
// options: [label, price change]
const P = (id, name, category, price, icon, color, about, label, options) =>
  ({ id, name, category, price, icon, color, about, label, options });
const PRODUCTS = [
  P(1,'Studio Headphones','Audio',4500,'🎧','#c9d6ff','Closed-back sound with soft cushions for long sessions.','Model',[['Wired',0],['Wireless',2000]]),
  P(2,'Desk Speaker','Audio',2800,'🔊','#ffd9c2','A compact speaker with warm, clear sound.','Pack',[['Single',0],['Stereo pair',2300]]),
  P(3,'Mechanical Keyboard','Tech',3800,'⌨️','#c8ecd9','Tactile keys and a sturdy frame.','Layout',[['Compact',0],['Full size',1000]]),
  P(4,'Wireless Mouse','Tech',1200,'🖱️','#e4d4ff','Quiet clicks and a comfortable shape.','Size',[['Small',0],['Large',300]]),
  P(5,'LED Desk Lamp','Workspace',1500,'💡','#ffedad','Adjustable brightness and warmth.','Base',[['Standard',0],['Charging base',600]]),
  P(6,'Desk Plant','Workspace',350,'🪴','#cfeac0','A low-care plant in a ceramic pot.','Pot',[['Small',0],['Large',250]]),
  P(7,'Dotted Notebook','Stationery',250,'📓','#ffd0dc','160 pages of smooth dotted paper.','Cover',[['Softcover',0],['Hardcover',150]]),
  P(8,'Ceramic Mug','Workspace',400,'☕','#d6e4ea','Holds 350 ml and keeps its heat.','Set',[['One',0],['Set of two',350]])
];

// Saved in this browser only
function useSaved(key, start) {
  const [value, set] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || start; } catch { return start; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [value]);
  return [value, set];
}

// Global cart state with React Context
const CartContext = React.createContext(null);

function CartProvider({ children }) {
  const [cart, setCart] = useSaved('deskside-cart-bdt', []);
  const [toast, notify] = useState('');
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => notify(''), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  function addLines(lines) {
    setCart(old => lines.reduce((c, l) => c.some(i => i.key === l.key)
      ? c.map(i => i.key === l.key ? { ...i, qty: i.qty + l.qty } : i)
      : [...c, l], old));
  }
  function add(p, opt, qty) {
    const [option, extra] = p.options[opt];
    addLines([{ key: p.id + '-' + opt, name: p.name, icon: p.icon, option, price: p.price + extra, qty }]);
    notify('Added to cart');
  }
  const change = (key, by) => setCart(c => c.map(i => i.key === key ? { ...i, qty: i.qty + by } : i).filter(i => i.qty > 0));
  const value = {
    cart, add, addLines, change, notify,
    clear: () => setCart([]),
    subtotal: cart.reduce((s, i) => s + i.price * i.qty, 0),
    count: cart.reduce((s, i) => s + i.qty, 0)
  };

  return html`<${CartContext.Provider} value=${value}>
    ${children}
    ${toast && html`<div className="toast" role="status">${toast}</div>`}
  <//>`;
}

// Shows images/<product id>.jpg, or the emoji if there is no photo
function Photo({ p }) {
  const [missing, setMissing] = useState(false);
  return missing ? p.icon : html`<img src=${'images/' + p.id + '.jpg'} alt="" onError=${() => setMissing(true)} />`;
}

function ProductCard({ p, open }) {
  const { add } = useContext(CartContext);
  return html`<article className="product">
    <button className="art" style=${{ background: p.color }} onClick=${() => open(p)} aria-label=${'View ' + p.name}><${Photo} p=${p} /></button>
    <b>${p.name}</b><span className="mute">${p.category}</span>
    <div className="row"><b>${money(p.price)}</b><button onClick=${() => add(p, 0, 1)}>Add to cart</button></div>
  </article>`;
}

function ProductModal({ p, close }) {
  const { add } = useContext(CartContext);
  const [opt, setOpt] = useState(0);
  const [qty, setQty] = useState(1);
  return html`<div className="overlay" onClick=${close}>
    <div className="modal" role="dialog" aria-label=${p.name} onClick=${e => e.stopPropagation()}>
      <div className="art" style=${{ background: p.color }}><${Photo} p=${p} /></div>
      <div className="row"><b>${p.name}</b><button onClick=${close}>Close</button></div>
      <p>${p.about}</p>
      <div>${p.label}<div className="chips">
        ${p.options.map(([l, d], i) => html`<button key=${l} className=${i === opt ? 'on' : ''} onClick=${() => setOpt(i)}>${l}${d ? ' +' + money(d) : ''}</button>`)}
      </div></div>
      <label>Quantity<input type="number" min="1" max="20" value=${qty} onChange=${e => setQty(Math.min(20, Math.max(1, parseInt(e.target.value) || 1)))} /></label>
      <button className="primary" onClick=${() => { add(p, opt, qty); close(); }}>Add to cart: ${money((p.price + p.options[opt][1]) * qty)}</button>
    </div>
  </div>`;
}

function CartDrawer({ close, checkout }) {
  const { cart, change, subtotal } = useContext(CartContext);
  return html`<div className="overlay" onClick=${close}>
    <aside className="drawer" onClick=${e => e.stopPropagation()}>
      <div className="row"><b>Your cart</b><button onClick=${close}>Close</button></div>
      <div className="items">
        ${!cart.length && html`<p>Your cart is empty. Add something from the shop.</p>`}
        ${cart.map(i => html`<div className="line" key=${i.key}>
          <span>${i.icon}</span>
          <div><b>${i.name}</b><div className="mute">${i.option}, ${money(i.price)}</div>
            <div className="qty">
              <button aria-label="Decrease" onClick=${() => change(i.key, -1)}>−</button><b>${i.qty}</b>
              <button aria-label="Increase" onClick=${() => change(i.key, 1)}>+</button>
            </div></div>
          <div><b>${money(i.price * i.qty)}</b><br/><button onClick=${() => change(i.key, -i.qty)}>Remove</button></div>
        </div>`)}
      </div>
      <div className="row"><span>Subtotal</span><b>${money(subtotal)}</b></div>
      <button className="primary" disabled=${!cart.length} onClick=${checkout}>Go to checkout</button>
    </aside>
  </div>`;
}

// Demo login: accounts are kept in this browser only, not on a server
const hash = t => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
const isEmail = v => /^\S+@\S+\.\S+$/.test(v);
const isPhone = v => /^(\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ''));

function Field({ label, error, value, set, type = 'text' }) {
  return html`<label>${label}
    <input type=${type} value=${value} onChange=${e => set(e.target.value)} />
    ${error && html`<span className="error">${error}</span>`}</label>`;
}

function Login({ onLogin }) {
  const [users, setUsers] = useSaved('deskside-users', []);
  const [isNew, setNew] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const set = k => v => setF({ ...f, [k]: v });

  function submit(e) {
    e.preventDefault();
    const email = f.email.trim().toLowerCase();
    const found = users.find(u => u.email === email);
    if (!isEmail(email)) return setError('Enter a valid email address.');
    if (f.password.length < 6) return setError('Password needs at least 6 characters.');
    if (isNew) {
      if (!f.name.trim()) return setError('Enter your name.');
      if (found) return setError('This email has an account. Log in instead.');
      const user = { name: f.name.trim(), email };
      setUsers([...users, { ...user, password: hash(f.password) }]);
      return setTimeout(() => onLogin(user));
    }
    if (!found || found.password !== hash(f.password)) return setError('Email or password is wrong, or you need to create an account.');
    onLogin({ name: found.name, email });
  }

  return html`<form className="panel narrow" onSubmit=${submit} noValidate>
    <h2>${isNew ? 'Create account' : 'Log in to order'}</h2>
    ${isNew && html`<${Field} label="Full name" value=${f.name} set=${set('name')} />`}
    <${Field} label="Email" type="email" value=${f.email} set=${set('email')} />
    <${Field} label="Password" type="password" value=${f.password} set=${set('password')} />
    ${error && html`<span className="error" role="alert">${error}</span>`}
    <button className="primary">${isNew ? 'Create account' : 'Log in'}</button>
    <button type="button" onClick=${() => { setNew(!isNew); setError(''); }}>${isNew ? 'I already have an account' : 'Create a new account'}</button>
  </form>`;
}

function Checkout({ user, place, back }) {
  const { cart, subtotal } = useContext(CartContext);
  const [f, setF] = useState({ name: user.name, email: user.email, phone: '', address: '', card: '' });
  const [area, setArea] = useState('inside');
  const [method, setMethod] = useState('cod');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const discount = code.trim().toUpperCase() === 'SAVE10' ? Math.round(subtotal / 10) : 0;
  const fee = area === 'inside' ? 80 : 150;
  const total = subtotal - discount + fee;
  const payment = method === 'cod' ? 'Cash on delivery' : 'Card payment';

  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => place({ total, fee, payment, phone: f.phone, email: f.email, address: f.address }), 1200);
    return () => clearTimeout(t);
  }, [busy]);

  function submit(e) {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Enter your name.';
    if (!isEmail(f.email)) er.email = 'Enter a valid email address.';
    if (!isPhone(f.phone)) er.phone = 'Enter an 11-digit mobile number like 01712345678.';
    if (f.address.trim().length < 8) er.address = 'Enter your full delivery address.';
    if (method === 'card' && f.card.replace(/\s/g, '') !== '4242424242424242') er.card = 'Use the test card 4242 4242 4242 4242.';
    setErrors(er);
    if (cart.length && !Object.keys(er).length) setBusy(true);
  }
  const field = (k, label) => html`<${Field} label=${label} error=${errors[k]} value=${f[k]} set=${v => setF({ ...f, [k]: v })} />`;
  const radio = (name, value, current, set, text) => html`<label className="radio">
    <input type="radio" name=${name} checked=${current === value} onChange=${() => set(value)} />${text}</label>`;

  return html`<div><h2>Checkout</h2><form className="checkout" onSubmit=${submit} noValidate>
    <div className="panel">
      ${field('name', 'Full name')}${field('email', 'Email address')}${field('phone', 'Phone number')}${field('address', 'Delivery address')}
      <b>Delivery area</b>
      ${radio('area', 'inside', area, setArea, 'Inside Dhaka (৳80)')}
      ${radio('area', 'outside', area, setArea, 'Outside Dhaka (৳150)')}
      <b>Payment method</b>
      ${radio('pay', 'cod', method, setMethod, 'Cash on delivery')}
      ${radio('pay', 'card', method, setMethod, 'Card payment (demo)')}
      ${method === 'card' && field('card', 'Test card number (never enter a real card)')}
    </div>
    <div className="panel">
      ${cart.map(i => html`<div className="row" key=${i.key}><span>${i.qty} × ${i.name} (${i.option})</span><span>${money(i.price * i.qty)}</span></div>`)}
      <${Field} label="Promo code (try SAVE10)" value=${code} set=${setCode} />
      <div className="row"><span>Discount</span><span>−${money(discount)}</span></div>
      <div className="row"><span>Delivery fee</span><span>${money(fee)}</span></div>
      <div className="row"><b>Total</b><b>${money(total)}</b></div>
      <button className="primary" disabled=${busy || !cart.length}>${busy ? 'Placing order…' : 'Place order'}</button>
      <button type="button" disabled=${busy} onClick=${back}>Back to shop</button>
    </div>
  </form></div>`;
}

function Orders({ orders, cancel, again }) {
  return html`<div><h2>Your orders</h2>
    ${!orders.length && html`<p>No orders yet. Your purchases will appear here.</p>`}
    ${orders.map(o => html`<div className="panel" key=${o.id}>
      <div className="row"><b>Order ${o.id}</b><b>${money(o.total)}</b></div>
      <span className="mute">${o.date}, ${o.status}, ${o.payment}</span>
      <span className="mute">${o.address}, ${o.phone}. Delivery ${money(o.fee)}</span>
      ${o.items.map(i => html`<div key=${i.key}>${i.icon} ${i.qty} × ${i.name} (${i.option})</div>`)}
      <div className="chips">
        <button onClick=${() => again(o.items)}>Buy again</button>
        ${o.status === 'Processing' && html`<button onClick=${() => cancel(o.id)}>Cancel order</button>`}
      </div>
    </div>`)}
  </div>`;
}

function App() {
  const { cart, count, addLines, clear, notify } = useContext(CartContext);
  const [orders, setOrders] = useSaved('deskside-orders-bdt', []);
  const [user, setUser] = useSaved('deskside-user', null);
  const [page, setPage] = useState('shop');
  const [drawer, setDrawer] = useState(false);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('featured');

  useEffect(() => {
    const esc = e => { if (e.key === 'Escape') { setDrawer(false); setSelected(null); } };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  const shown = PRODUCTS
    .filter(p => (category === 'All' || p.category === category) && (p.name + p.about).toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : a.id - b.id);

  function place(details) {
    setOrders(o => [{ id: 'DS' + Date.now().toString().slice(-6), date: new Date().toLocaleDateString(), status: 'Processing', items: cart, user: user.email, ...details }, ...o]);
    clear();
    setPage('orders');
    notify('Order placed');
  }

  return html`<div>
    <header>
      <h1>Deskside</h1>
      <button className=${page === 'shop' ? 'on' : ''} onClick=${() => setPage('shop')}>Shop</button>
      <button className=${page === 'orders' ? 'on' : ''} onClick=${() => setPage('orders')}>Orders</button>
      ${user && html`<button onClick=${() => { setUser(null); setPage('shop'); }}>Log out</button>`}
      ${!user && html`<button onClick=${() => setPage('orders')}>Log in</button>`}
      <button className="cart" onClick=${() => setDrawer(true)}>Cart (${count})</button>
    </header>
    <main>
      ${page === 'shop' && html`<div>
        <h2>Good things for your desk.</h2>
        <div className="tools">
          <input type="search" placeholder="Search products" aria-label="Search products" value=${query} onChange=${e => setQuery(e.target.value)} />
          ${['All', ...new Set(PRODUCTS.map(p => p.category))].map(c => html`<button key=${c} className=${c === category ? 'on' : ''} onClick=${() => setCategory(c)}>${c}</button>`)}
          <select aria-label="Sort" value=${sort} onChange=${e => setSort(e.target.value)}>
            <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
          </select>
        </div>
        <div className="grid">${shown.map(p => html`<${ProductCard} key=${p.id} p=${p} open=${setSelected} />`)}</div>
        ${!shown.length && html`<p>No products match. Try another word or choose All.</p>`}
      </div>`}
      ${page !== 'shop' && !user && html`<${Login} onLogin=${setUser} />`}
      ${page === 'checkout' && user && html`<${Checkout} user=${user} place=${place} back=${() => setPage('shop')} />`}
      ${page === 'orders' && user && html`<${Orders} orders=${orders.filter(o => o.user === user.email)}
        cancel=${id => setOrders(o => o.map(x => x.id === id ? { ...x, status: 'Cancelled' } : x))}
        again=${items => { addLines(items); setDrawer(true); }} />`}
    </main>
    ${selected && html`<${ProductModal} p=${selected} close=${() => setSelected(null)} />`}
    ${drawer && html`<${CartDrawer} close=${() => setDrawer(false)}
      checkout=${() => { setDrawer(false); setPage('checkout'); }} />`}
  </div>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${CartProvider}><${App} /><//>`);
