import { pgTable, text, serial, integer, doublePrecision, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const routes = pgTable("routes", {
  id: serial("id").primaryKey(),
  routeId: text("route_id").notNull(),
  vesselType: text("vessel_type").notNull(),
  fuelType: text("fuel_type").notNull(),
  year: integer("year").notNull(),
  ghgIntensity: doublePrecision("ghg_intensity").notNull(), // gCO2e/MJ
  fuelConsumption: doublePrecision("fuel_consumption").notNull(), // tonnes
  distance: doublePrecision("distance").notNull(), // km
  totalEmissions: doublePrecision("total_emissions").notNull(), // tonnes CO2
  isBaseline: boolean("is_baseline").default(false).notNull(),
});

export const complianceStatus = pgTable("compliance_status", {
  id: serial("id").primaryKey(),
  shipId: text("ship_id").notNull(),
  year: integer("year").notNull(),
  cbGco2eq: doublePrecision("cb_gco2eq").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bankEntries = pgTable("bank_entries", {
  id: serial("id").primaryKey(),
  shipId: text("ship_id").notNull(),
  year: integer("year").notNull(),
  amountGco2eq: doublePrecision("amount_gco2eq").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pools = pgTable("pools", {
  id: serial("id").primaryKey(),
  year: integer("year").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const poolMembers = pgTable("pool_members", {
  id: serial("id").primaryKey(),
  poolId: integer("pool_id").notNull().references(() => pools.id),
  shipId: text("ship_id").notNull(),
  cbBefore: doublePrecision("cb_before").notNull(),
  cbAfter: doublePrecision("cb_after").notNull(),
});

// === BASE SCHEMAS ===

export const insertRouteSchema = createInsertSchema(routes).omit({ id: true });
export const insertComplianceSchema = createInsertSchema(complianceStatus).omit({ id: true, createdAt: true });
export const insertBankEntrySchema = createInsertSchema(bankEntries).omit({ id: true, createdAt: true });
export const insertPoolSchema = createInsertSchema(pools).omit({ id: true, createdAt: true });
export const insertPoolMemberSchema = createInsertSchema(poolMembers).omit({ id: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Route = typeof routes.$inferSelect;
export type InsertRoute = z.infer<typeof insertRouteSchema>;

export type ComplianceStatus = typeof complianceStatus.$inferSelect;
export type InsertCompliance = z.infer<typeof insertComplianceSchema>;

export type BankEntry = typeof bankEntries.$inferSelect;
export type InsertBankEntry = z.infer<typeof insertBankEntrySchema>;

export type Pool = typeof pools.$inferSelect;
export type InsertPool = z.infer<typeof insertPoolSchema>;

export type PoolMember = typeof poolMembers.$inferSelect;
export type InsertPoolMember = z.infer<typeof insertPoolMemberSchema>;

// Request/Response Types

export type SetBaselineRequest = { isBaseline: boolean };

export type ComplianceBalanceResponse = {
  shipId: string;
  year: number;
  cb: number;
  status: 'surplus' | 'deficit';
};

export type BankRequest = {
  shipId: string;
  year: number;
  amount: number;
};

export type PoolCreationRequest = {
  year: number;
  shipIds: string[];
};

export type PoolResponse = Pool & {
  members: PoolMember[];
};

export type ComparisonResponse = {
  baseline: Route | null;
  routes: (Route & {
    percentDiff: number;
    compliant: boolean;
  })[];
};
