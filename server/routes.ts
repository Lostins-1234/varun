import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";

const TARGET_GHG_INTENSITY_2025 = 89.3368;
const ENERGY_PER_TONNE = 41000; // MJ/t

// Domain Logic Helpers
function calculateCB(ghgIntensity: number, fuelConsumption: number): number {
  // CB = (Target - Actual) * Energy
  const energy = fuelConsumption * ENERGY_PER_TONNE;
  return (TARGET_GHG_INTENSITY_2025 - ghgIntensity) * energy;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Routes
  app.get(api.routes.list.path, async (req, res) => {
    try {
      const filters = api.routes.list.input?.parse(req.query);
      const routes = await storage.getRoutes(filters);
      res.json(routes);
    } catch (e) {
      res.status(500).json({ message: "Failed to fetch routes" });
    }
  });

  app.post(api.routes.setBaseline.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const route = await storage.setBaseline(id);
    if (!route) return res.status(404).json({ message: "Route not found" });
    res.json(route);
  });

  app.get(api.routes.comparison.path, async (req, res) => {
    const routes = await storage.getRoutes();
    const baseline = await storage.getBaseline();

    const comparisonData = routes.map(route => {
      let percentDiff = 0;
      if (baseline) {
        // percentDiff = ((comparison / baseline) − 1) × 100
        percentDiff = ((route.ghgIntensity / baseline.ghgIntensity) - 1) * 100;
      }
      
      const compliant = route.ghgIntensity <= TARGET_GHG_INTENSITY_2025;
      return { ...route, percentDiff, compliant };
    });

    res.json({ baseline: baseline || null, routes: comparisonData });
  });

  // Compliance
  app.get(api.compliance.cb.path, async (req, res) => {
    const { shipId, year } = api.compliance.cb.input.parse(req.query);
    
    // In a real app, we'd look up the specific route(s) for this shipId/year to get actual data
    // For this assignment, we'll try to find a matching route by ID (assuming routeId maps to shipId for simplicity)
    const route = await storage.getRouteByRouteId(shipId); 
    
    if (!route) {
      // Mock data if not found, or error? Let's return error to be safe or calculate if we have data
      return res.status(404).json({ message: "Ship data not found" });
    }

    const cb = calculateCB(route.ghgIntensity, route.fuelConsumption);
    
    // Store snapshot
    await storage.saveComplianceStatus({ shipId, year, cbGco2eq: cb });

    res.json({
      shipId,
      year,
      cb,
      status: cb >= 0 ? 'surplus' : 'deficit'
    });
  });

  // Banking
  app.get(api.banking.records.path, async (req, res) => {
    const filters = api.banking.records.input?.parse(req.query);
    const records = await storage.getBankEntries(filters?.shipId, filters?.year);
    res.json(records);
  });

  app.post(api.banking.bank.path, async (req, res) => {
    const { shipId, year, amount } = api.banking.bank.input.parse(req.body);

    // Verify current CB
    const status = await storage.getComplianceStatus(shipId, year);
    if (!status || status.cbGco2eq <= 0) {
      return res.status(400).json({ message: "No surplus available to bank" });
    }

    if (amount > status.cbGco2eq) {
      return res.status(400).json({ message: "Cannot bank more than available surplus" });
    }

    const entry = await storage.createBankEntry({ shipId, year, amountGco2eq: amount });
    res.status(201).json(entry);
  });

  app.post(api.banking.apply.path, async (req, res) => {
    const { shipId, year, amount } = api.banking.apply.input.parse(req.body);
    
    // Get banked surplus (mocking "previous year" check by just checking all banked records for now)
    const records = await storage.getBankEntries(shipId);
    const totalBanked = records.reduce((sum, r) => sum + r.amountGco2eq, 0);

    if (totalBanked < amount) {
      return res.status(400).json({ message: "Insufficient banked surplus" });
    }

    // Apply to deficit (mock logic: just return result)
    // Real implementation would decrease a "banked_balance" and increase current year's compliance
    
    res.json({ applied: amount, remainingDeficit: 0 }); // Simplified
  });

  // Pooling
  app.get(api.pools.list.path, async (req, res) => {
    const pools = await storage.getPools();
    res.json(pools);
  });

  app.post(api.pools.create.path, async (req, res) => {
    const { year, shipIds } = api.pools.create.input.parse(req.body);
    
    // 1. Fetch data for all ships
    const memberData = [];
    for (const id of shipIds) {
      const route = await storage.getRouteByRouteId(id);
      if (!route) return res.status(400).json({ message: `Ship ${id} not found` });
      
      const cb = calculateCB(route.ghgIntensity, route.fuelConsumption);
      memberData.push({ id, cb, cbAfter: cb }); // Init cbAfter
    }

    // 2. Validate Sum(CB) >= 0
    const totalCB = memberData.reduce((sum, m) => sum + m.cb, 0);
    if (totalCB < 0) {
      return res.status(400).json({ message: "Pool total compliance balance must be non-negative" });
    }

    // 3. Allocations (Greedy: Surplus to Deficit)
    // Sort: Surplus (desc) then Deficit (asc)
    const surplusShips = memberData.filter(m => m.cb > 0).sort((a, b) => b.cb - a.cb);
    const deficitShips = memberData.filter(m => m.cb < 0).sort((a, b) => a.cb - b.cb);

    // Simple allocation logic:
    // This is a complex area. For this assignment, we will distribute surplus proportionally or greedy.
    // Spec says: "Sort members desc by CB. Transfer surplus to deficits."
    
    // Let's implement a simple greedy transfer
    let surplusIndex = 0;
    let deficitIndex = 0;
    
    while (surplusIndex < surplusShips.length && deficitIndex < deficitShips.length) {
      const donor = surplusShips[surplusIndex];
      const receiver = deficitShips[deficitIndex];
      
      const available = donor.cbAfter; // Using cbAfter as "current remaining surplus"
      const needed = -receiver.cbAfter; // Amount needed to reach 0
      
      if (available <= 0) {
        surplusIndex++;
        continue;
      }
      
      if (needed <= 0) {
        deficitIndex++;
        continue;
      }

      const transfer = Math.min(available, needed);
      donor.cbAfter -= transfer;
      receiver.cbAfter += transfer;
      
      if (donor.cbAfter === 0) surplusIndex++;
      if (receiver.cbAfter === 0) deficitIndex++;
    }

    // Validate exit conditions
    // Deficit ship cannot exit worse (handled: we only added to them)
    // Surplus ship cannot exit negative (handled: we only took available)
    
    // 4. Create Pool in DB
    const pool = await storage.createPool(
      { year },
      [...surplusShips, ...deficitShips].map(m => ({
        shipId: m.id,
        cbBefore: m.cb,
        cbAfter: m.cbAfter
      }))
    );

    res.status(201).json(pool);
  });

  // Seed Data
  if ((await storage.getRoutes()).length === 0) {
    const seedData = [
      { routeId: "R001", vesselType: "Container", fuelType: "HFO", year: 2024, ghgIntensity: 91.0, fuelConsumption: 5000, distance: 12000, totalEmissions: 4500, isBaseline: false },
      { routeId: "R002", vesselType: "BulkCarrier", fuelType: "LNG", year: 2024, ghgIntensity: 88.0, fuelConsumption: 4800, distance: 11500, totalEmissions: 4200, isBaseline: false },
      { routeId: "R003", vesselType: "Tanker", fuelType: "MGO", year: 2024, ghgIntensity: 93.5, fuelConsumption: 5100, distance: 12500, totalEmissions: 4700, isBaseline: false },
      { routeId: "R004", vesselType: "RoRo", fuelType: "HFO", year: 2025, ghgIntensity: 89.2, fuelConsumption: 4900, distance: 11800, totalEmissions: 4300, isBaseline: false },
      { routeId: "R005", vesselType: "Container", fuelType: "LNG", year: 2025, ghgIntensity: 90.5, fuelConsumption: 4950, distance: 11900, totalEmissions: 4400, isBaseline: false },
    ];
    for (const r of seedData) {
      await storage.createRoute(r);
    }
  }

  return httpServer;
}
