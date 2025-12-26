# FuelEU Maritime Compliance Platform

A full-stack application for managing Fuel EU Maritime compliance, featuring Route management, Compliance Balance (CB) calculation, Banking, and Pooling.

## Architecture

This project follows a Hexagonal-inspired architecture:
- **Core (Shared)**: `shared/schema.ts` and `shared/routes.ts` define the domain entities and API contracts.
- **Adapters (Frontend)**: React components (`client/src`) serve as the UI adapter.
- **Adapters (Backend)**: Express routes (`server/routes.ts`) and Drizzle storage (`server/storage.ts`) serve as infrastructure adapters.
- **Infrastructure**: PostgreSQL database and Node.js server.

## Features

1. **Routes Tab**: View and filter routes. Set baseline for comparison.
2. **Compare Tab**: Visualize GHG intensity against the 2025 target (89.3368 gCO2e/MJ).
3. **Banking Tab**: Bank surplus CB and apply it to deficits (Article 20).
4. **Pooling Tab**: Create pools to balance compliance across multiple ships (Article 21).

## Setup & Run

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Database Setup**:
   The app uses a PostgreSQL database. Ensure `DATABASE_URL` is set.
   ```bash
   npm run db:push
   ```

3. **Run Application**:
   ```bash
   npm run dev
   ```
   Server runs on port 5000.

## Testing

Run the test suite (if configured) or manually test via the UI:
1. Go to **Routes** tab to see seed data.
2. Click "Set Baseline" on a route.
3. Go to **Compare** to see the difference.
4. Go to **Pooling** to create a pool from the available ships.

## Screenshots

*(Screenshots would be placed here)*

## API Documentation

- `GET /api/routes`: List routes
- `GET /api/compliance/cb`: Get compliance balance
- `POST /api/pools`: Create a new pool

See `shared/routes.ts` for full API contract.
