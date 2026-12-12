import { boolean, index, integer, jsonb, pgTable, real, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: varchar("id", { length: 40 }).primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 80 }).notNull(),
  price: integer("price").notNull(),
  stock: integer("stock").notNull().default(1),
  version: integer("version").notNull().default(1),
  condition: varchar("condition", { length: 32 }).notNull().default("Good"),
  location: varchar("location", { length: 100 }).notNull().default("Bengaluru"),
  imageUrl: text("image_url").notNull(),
  seller: varchar("seller", { length: 120 }).notNull().default("SmartWeb seller"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("products_category_idx").on(table.category),
  index("products_price_idx").on(table.price),
]);

export const productVersions = pgTable("product_versions", {
  id: serial("id").primaryKey(),
  productId: varchar("product_id", { length: 40 }).notNull().references(() => products.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  price: integer("price").notNull(),
  stock: integer("stock").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const evaluationRuns = pgTable("evaluation_runs", {
  id: serial("id").primaryKey(),
  datasetSize: integer("dataset_size").notNull(),
  category: varchar("category", { length: 80 }).notNull(),
  maxPrice: integer("max_price").notNull(),
  blockSize: integer("block_size").notNull(),
  operationCount: integer("operation_count").notNull(),
  blockReads: integer("block_reads").notNull(),
  elapsedMs: real("elapsed_ms").notNull(),
  expectedIds: jsonb("expected_ids").$type<string[]>().notNull(),
  observedIds: jsonb("observed_ids").$type<string[]>().notNull(),
  passed: boolean("passed").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const activityEvents = pgTable("activity_events", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 24 }).notNull(),
  anonymousId: varchar("anonymous_id", { length: 80 }).notNull(),
  query: text("query"),
  productId: varchar("product_id", { length: 40 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const inquiries = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  productId: varchar("product_id", { length: 40 }).notNull().references(() => products.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 200 }).notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const experimentNotes = pgTable("experiment_notes", {
  id: serial("id").primaryKey(),
  note: text("note").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type EvaluationRun = typeof evaluationRuns.$inferSelect;
