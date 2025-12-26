import { db } from "./db";
import {
  routes, complianceStatus, bankEntries, pools, poolMembers,
  type InsertRoute, type InsertCompliance, type InsertBankEntry, type InsertPool, type InsertPoolMember,
  type Route, type ComplianceStatus, type BankEntry, type Pool, type PoolMember
} from "@shared/schema";
import { eq, and, ne } from "drizzle-orm";

export interface IStorage {
  // Routes
  getRoutes(filters?: { vesselType?: string; fuelType?: string; year?: number }): Promise<Route[]>;
  getRoute(id: number): Promise<Route | undefined>;
  getRouteByRouteId(routeId: string): Promise<Route | undefined>;
  setBaseline(id: number): Promise<Route | undefined>;
  getBaseline(year?: number): Promise<Route | undefined>;
  createRoute(route: InsertRoute): Promise<Route>;

  // Compliance
  getComplianceStatus(shipId: string, year: number): Promise<ComplianceStatus | undefined>;
  saveComplianceStatus(status: InsertCompliance): Promise<ComplianceStatus>;
  
  // Banking
  getBankEntries(shipId?: string, year?: number): Promise<BankEntry[]>;
  createBankEntry(entry: InsertBankEntry): Promise<BankEntry>;
  
  // Pools
  getPools(): Promise<(Pool & { members: PoolMember[] })[]>;
  createPool(pool: InsertPool, members: InsertPoolMember[]): Promise<Pool & { members: PoolMember[] }>;
  getPool(id: number): Promise<(Pool & { members: PoolMember[] }) | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Routes Implementation
  async getRoutes(filters?: { vesselType?: string; fuelType?: string; year?: number }): Promise<Route[]> {
    let query = db.select().from(routes);
    const conditions = [];
    
    if (filters?.vesselType) conditions.push(eq(routes.vesselType, filters.vesselType));
    if (filters?.fuelType) conditions.push(eq(routes.fuelType, filters.fuelType));
    if (filters?.year) conditions.push(eq(routes.year, filters.year));
    
    if (conditions.length > 0) {
      // @ts-ignore - simple condition composition
      return await query.where(and(...conditions));
    }
    
    return await query;
  }

  async getRoute(id: number): Promise<Route | undefined> {
    const [route] = await db.select().from(routes).where(eq(routes.id, id));
    return route;
  }

  async getRouteByRouteId(routeId: string): Promise<Route | undefined> {
    const [route] = await db.select().from(routes).where(eq(routes.routeId, routeId));
    return route;
  }

  async setBaseline(id: number): Promise<Route | undefined> {
    // First, unset any existing baseline for consistency (simplification: one baseline global or per year)
    // For this assignment, assuming single baseline concept or per year. Let's do global for simplicity unless year is specified.
    
    const route = await this.getRoute(id);
    if (!route) return undefined;

    await db.update(routes)
      .set({ isBaseline: false })
      .where(and(eq(routes.year, route.year), ne(routes.id, id)));

    const [updated] = await db.update(routes)
      .set({ isBaseline: true })
      .where(eq(routes.id, id))
      .returning();
      
    return updated;
  }

  async getBaseline(year?: number): Promise<Route | undefined> {
    const conditions = [eq(routes.isBaseline, true)];
    if (year) conditions.push(eq(routes.year, year));

    const [baseline] = await db.select().from(routes).where(and(...conditions));
    return baseline;
  }

  async createRoute(route: InsertRoute): Promise<Route> {
    const [newRoute] = await db.insert(routes).values(route).returning();
    return newRoute;
  }

  // Compliance Implementation
  async getComplianceStatus(shipId: string, year: number): Promise<ComplianceStatus | undefined> {
    const [status] = await db.select().from(complianceStatus)
      .where(and(eq(complianceStatus.shipId, shipId), eq(complianceStatus.year, year)));
    return status;
  }

  async saveComplianceStatus(status: InsertCompliance): Promise<ComplianceStatus> {
    // Upsert logic
    const existing = await this.getComplianceStatus(status.shipId, status.year);
    if (existing) {
      const [updated] = await db.update(complianceStatus)
        .set({ cbGco2eq: status.cbGco2eq })
        .where(eq(complianceStatus.id, existing.id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(complianceStatus).values(status).returning();
    return created;
  }

  // Banking Implementation
  async getBankEntries(shipId?: string, year?: number): Promise<BankEntry[]> {
    let query = db.select().from(bankEntries);
    const conditions = [];
    if (shipId) conditions.push(eq(bankEntries.shipId, shipId));
    if (year) conditions.push(eq(bankEntries.year, year));
    
    if (conditions.length > 0) {
      // @ts-ignore
      return await query.where(and(...conditions));
    }
    return await query;
  }

  async createBankEntry(entry: InsertBankEntry): Promise<BankEntry> {
    const [newEntry] = await db.insert(bankEntries).values(entry).returning();
    return newEntry;
  }

  // Pools Implementation
  async getPools(): Promise<(Pool & { members: PoolMember[] })[]> {
    const allPools = await db.select().from(pools);
    const results = [];
    
    for (const pool of allPools) {
      const members = await db.select().from(poolMembers).where(eq(poolMembers.poolId, pool.id));
      results.push({ ...pool, members });
    }
    
    return results;
  }

  async createPool(poolData: InsertPool, membersData: InsertPoolMember[]): Promise<Pool & { members: PoolMember[] }> {
    const [newPool] = await db.insert(pools).values(poolData).returning();
    
    const members = await Promise.all(membersData.map(async (m) => {
      const [member] = await db.insert(poolMembers).values({ ...m, poolId: newPool.id }).returning();
      return member;
    }));
    
    return { ...newPool, members };
  }

  async getPool(id: number): Promise<(Pool & { members: PoolMember[] }) | undefined> {
    const [pool] = await db.select().from(pools).where(eq(pools.id, id));
    if (!pool) return undefined;
    
    const members = await db.select().from(poolMembers).where(eq(poolMembers.poolId, id));
    return { ...pool, members };
  }
}

export const storage = new DatabaseStorage();
