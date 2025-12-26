# AI Agent Workflow Log

## Agents Used
- **Replit Agent (Experimental)**: Used for full-stack implementation, file generation, and architectural structuring.

## Prompts & Outputs

### Example 1: Schema Generation
**Prompt**: "Create shared/schema.ts with tables for routes, compliance_status, bank_entries, pools, pool_members using Drizzle ORM."
**Output**: generated `shared/schema.ts` with correct types, including `routes` table with `ghgIntensity`, `fuelConsumption`, etc.

### Example 2: Backend Logic
**Prompt**: "Implement server/routes.ts with endpoints for routes, comparison, banking, and pooling. Include CB calculation and greedy allocation algorithm for pooling."
**Output**: generated `server/routes.ts` containing the math: `(Target - Actual) * Energy` and the loop for transferring surplus to deficit ships.

## Validation / Corrections
- **Schema**: Verified that `ghgIntensity` is float (doublePrecision) not integer.
- **Pooling Logic**: Checked that the greedy allocation algorithm correctly sorts surplus ships descending and deficit ships ascending to optimize transfers.
- **Routes**: Ensured `isBaseline` flag handling correctly unsets previous baseline.

## Observations
- **Efficiency**: The agent generated the boilerplate for Express routes and Drizzle queries instantly, saving hours of typing.
- **Accuracy**: The mathematical formulas for Fuel EU compliance needed careful review but were implemented correctly based on the provided text.
- **Architecture**: The agent adhered to the request for separation of concerns, keeping schemas shared and logic in routes/storage.

## Best Practices Followed
- **Parallel Execution**: Used parallel tool calls to generate schema, routes, and frontend simultaneously.
- **Type Safety**: Used Zod schemas for all API inputs and outputs.
- **Seed Data**: Automatically injected seed data on startup to make the app testable immediately.
