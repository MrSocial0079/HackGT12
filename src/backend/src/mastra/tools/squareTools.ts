import { Tool } from "@mastra/core/tools";  // ✅ correct import path
import { z } from "zod";

// Use CommonJS require to avoid TS import issues
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { Client } = require("square");

// Initialize Square client (sandbox by default unless NODE_ENV=production)
const client = new Client({
  environment: process.env.NODE_ENV === "production" ? "production" : "sandbox",
  accessToken: process.env.SQUARE_ACCESS_TOKEN!,
});

export const squareTool = new Tool({
  id: "list-square-orders",
  description: "List the last 3 Square orders from the sandbox account",
  inputSchema: z.object({}),
  outputSchema: z
    .object({
      id: z.string(),
      state: z.string().nullable(),
      total: z.string().nullable(),
    })
    .array(),
  execute: async () => {
    const { result } = await client.ordersApi.searchOrders({
      locationIds: [process.env.SQUARE_LOCATION_ID!], // make sure you set this in .env
      limit: 3,
      query: {
        sort: {
          sortField: "CREATED_AT",
          sortOrder: "DESC",
        },
      },
    });

    return (
      result.orders?.map((o: any) => ({
        id: o.id ?? "N/A",
        state: o.state ?? "UNKNOWN",
        total: o.totalMoney?.amount
          ? `$${(Number(o.totalMoney.amount) / 100).toFixed(2)}`
          : null,
      })) ?? []
    );
  },
});