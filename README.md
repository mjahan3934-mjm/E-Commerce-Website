# Deskside: E-Commerce Website

A small online shop for desk and workspace products, built with HTML, CSS, JavaScript and React.js.

## Features
- Product listing with search, category filter and price sorting
- Product details with options that change the price
- Cart drawer with quantity controls, using React Context
- Demo sign up, log in and log out (login is required to order)
- Checkout with name, email, phone and delivery address
- Cash on delivery or card payment (demo)
- Delivery fee: ৳80 inside Dhaka, ৳150 outside Dhaka
- Promo code `SAVE10` for 10% off
- Order history with "Cancel order" and "Buy again"
- Responsive layout for mobile and desktop

## Technologies
- HTML, CSS, JavaScript
- React 18 (loaded from a CDN)
- htm (JSX-like syntax with no build step)
- localStorage for saving data in the browser

## How to run
1. Keep `index.html`, `style.css` and `script.js` in the same folder.
2. Open `index.html` in a browser.

An internet connection is needed to load React. No installation is required.

## Product photos (optional)
Add an `images` folder with `1.jpg` to `8.jpg`, matching the product numbers in `script.js`. Products without a photo show an emoji.

## Testing card payment
Use the test card `4242 4242 4242 4242`. Never enter a real card number.

## Project structure
```
├── index.html    Page and CDN links
├── style.css     Design and responsive layout
├── script.js     Products, components and app logic
└── images/       Optional product photos
```

## Limitations
This is a demo project. It has no backend server, so accounts and orders are saved only in the current browser. The login is not secure and no real payment is taken.
