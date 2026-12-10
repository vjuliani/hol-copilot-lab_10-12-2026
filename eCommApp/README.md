# The Daily Harvest

The Daily Harvest is a small, frontend-only e-commerce demo built with React, TypeScript, and Vite. It lets users browse a sample product catalog, add in-stock products to a cart, submit product reviews, and complete a simulated checkout.

## Features

- **Product catalog** — Loads sample product data from JSON files and displays product details, images, prices, and stock availability.
- **Shopping cart** — Adds in-stock products and increases the quantity when the same product is added again.
- **Product reviews** — Displays existing reviews and lets users submit new ones during the current session.
- **Simulated checkout** — Shows a confirmation step, then displays the items in the completed order and clears the cart.
- **Admin demo pages** — Includes an admin login and a basic promotion control.

## Demo limitations

This project has no backend or database. Cart contents, submitted reviews, and promotion settings are held in browser memory and are lost when the page is reloaded. Checkout does not process a real payment or create a persistent order.

The admin login uses hard-coded demo credentials (`admin` / `admin`), and the promotion setting is not applied to product prices. These features are for demonstration only and are not suitable for production use.

## 🚀 Getting Started

### Prerequisites

- Node.js 20 or later
- npm (included with Node.js)
- A modern web browser

Node.js 20+ is recommended for the full development and test workflow. The test environment uses `jsdom`, which requires Node.js 20 or later.

### Set up and run locally

From the repository root:

```bash
cd eCommApp
npm ci
npm run dev
```

4. Open your browser and visit `http://localhost:3000`

## 📁 Project Structure

```
eCommApp/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable React components
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Utility functions
│   ├── App.tsx         # Main App component
│   ├── App.css         # App styles
│   ├── main.tsx        # Application entry point
│   └── index.css       # Global styles
├── index.html          # HTML template
├── package.json        # Project dependencies
├── tsconfig.json       # TypeScript configuration
├── vite.config.ts      # Vite configuration
└── README.md          # This file
```

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
