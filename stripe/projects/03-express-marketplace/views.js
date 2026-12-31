// Plain HTML, no Stripe code here.
const money = (cents) => `$${(cents / 100).toFixed(2)}`;

// Always escape text that users typed. This stops XSS attacks.
const esc = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const sellerRow = (s) => `
  <li>
    <b>${esc(s.productName)}</b> by ${esc(s.shopName)}, ${money(s.price)}
    ${
      s.ready
        ? `<form method="post" action="/buy/${s.id}"><button>Buy</button></form>`
        : `<a href="/sellers/${s.id}/onboard">Finish seller setup</a>`
    }
  </li>`;

const orderRow = (o) =>
  `<li>${money(o.amount)}: ${o.status} (our fee: ${money(o.fee)})</li>`;

export const homePage = (sellers, orders) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Handmade market</title>
  <style>
    body { font: 18px system-ui; max-width: 560px; margin: 40px auto; padding: 0 16px }
    li, input { margin-bottom: 12px } label { display: block }
  </style>
</head>
<body>
  <h1>Handmade market</h1>
  <h2>Products</h2>
  <ul>${sellers.map(sellerRow).join('') || '<li>No sellers yet</li>'}</ul>

  <h2>Orders</h2>
  <ul>${orders.map(orderRow).join('') || '<li>No orders yet</li>'}</ul>

  <h2>Become a seller</h2>
  <form method="post" action="/sellers">
    <label>Shop name <input name="shopName" required></label>
    <label>Email <input name="email" type="email" required></label>
    <label>Product <input name="productName" required></label>
    <label>Price in dollars <input name="price" type="number" min="1" step="0.01" required></label>
    <button>Start selling</button>
  </form>
</body>
</html>`;
