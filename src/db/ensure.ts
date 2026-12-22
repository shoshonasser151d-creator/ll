import { pool } from "./index";

// Creates the tables on first use so a fresh database works without a manual migration step.
// The definitions mirror src/db/schema.ts.
let ensured: Promise<void> | null = null;

export function ensureTables(): Promise<void> {
  if (!ensured) {
    ensured = pool
      .query(
        `CREATE TABLE IF NOT EXISTS orders (
          id serial PRIMARY KEY,
          order_number text NOT NULL,
          customer_name text NOT NULL,
          phone text NOT NULL,
          city text NOT NULL,
          address text NOT NULL,
          payment text NOT NULL,
          items jsonb NOT NULL,
          subtotal integer NOT NULL,
          delivery integer NOT NULL,
          total integer NOT NULL,
          created_at timestamp DEFAULT now() NOT NULL,
          CONSTRAINT orders_order_number_unique UNIQUE (order_number)
        );
        CREATE TABLE IF NOT EXISTS subscribers (
          id serial PRIMARY KEY,
          email text NOT NULL,
          created_at timestamp DEFAULT now() NOT NULL,
          CONSTRAINT subscribers_email_unique UNIQUE (email)
        );`,
      )
      .then(() => undefined)
      .catch((error) => {
        ensured = null;
        throw error;
      });
  }
  return ensured;
}
