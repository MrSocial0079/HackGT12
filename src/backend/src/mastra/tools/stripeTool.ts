import { Tool } from "@mastra/core/tools";
import { z } from "zod";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-08-27.basil" as any, // ✅ stable API version
});

export const stripeTool = new Tool({
  id: "list-stripe-transactions",
  description: "List the last 3 Stripe transactions",
  inputSchema: z.object({}),
  outputSchema: z
    .object({
      id: z.string(),
      amount: z.string(),
      status: z.string(),
      customer: z.string().nullable(),
    })
    .array(),
  execute: async () => {
    const charges = await stripe.charges.list({ limit: 3 });

    return charges.data.map((c) => ({
      id: c.id,
      amount: `$${(c.amount / 100).toFixed(2)}`,
      status: c.status,
      customer: typeof c.customer === "string" ? c.customer : c.customer?.id ?? null,
    }));
  },
});