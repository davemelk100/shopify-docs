import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "ai-02-tool-calling",
  title: "Storefront chatbot: Claude tool use over the Storefront API",
  topic: "ai",
  order: 2,
  summary:
    "Wire Claude to your Storefront GraphQL API with the SDK's tool runner. Define typed tools with Zod, hand them to claude-opus-4-7, let it decide what to query.",
};

export function Body() {
  return (
    <>
      <p>
        The classic AI feature for a storefront: a chat where a shopper can
        ask "Do you have linen tees in medium under $50?" or "Is this back in
        stock?" and the LLM answers from <em>real</em> catalog data.
      </p>
      <p>
        The right pattern is{" "}
        <a
          href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview"
          className="underline"
          target="_blank"
          rel="noreferrer"
        >
          tool use
        </a>
        : you describe Storefront-API-shaped tools to Claude, the SDK runs the
        agent loop for you, and Claude decides which tool to call with which
        arguments. You never paste catalog data into the prompt.
      </p>

      <Callout kind="tip">
        Mental model: Claude doesn't talk to Shopify. <em>Your server</em>{" "}
        talks to Shopify. You give Claude a description of the tools your
        server exposes; Claude emits structured tool calls; the SDK's tool
        runner executes them and feeds results back.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Step 1 — install</h3>
      <CodeBlock lang="bash">{`npm install @anthropic-ai/sdk zod`}</CodeBlock>

      <h3 className="mt-6 text-lg font-semibold">
        Step 2 — define tools with Zod
      </h3>
      <p>
        Each tool is a Zod schema plus a <code>run</code> function that hits
        the Storefront API. Type-safe inputs come for free.
      </p>
      <CodeBlock lang="tsx" title="server/tools/storefront.ts">{`import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const STOREFRONT_URL = process.env.SHOPIFY_STOREFRONT_URL!; // e.g. https://my-shop.myshopify.com/api/2025-01/graphql.json
const STOREFRONT_TOKEN = process.env.SHOPIFY_STOREFRONT_TOKEN!;

async function storefront<T>(query: string, variables: object): Promise<T> {
  const res = await fetch(STOREFRONT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

export const searchProducts = betaZodTool({
  name: "search_products",
  description:
    "Search the storefront catalog. Use for shopper queries like 'linen tees', 'shoes under $50', 'in stock waterproof jackets'.",
  inputSchema: z.object({
    query: z
      .string()
      .describe("Free-text search. Combine attributes naturally: 'red wool sweater'."),
    maxPrice: z
      .number()
      .optional()
      .describe("Optional max price in shop currency."),
    available: z.boolean().optional().describe("Only return in-stock items."),
    limit: z.number().int().min(1).max(20).default(8),
  }),
  run: async ({ query, maxPrice, available, limit }) => {
    // Storefront API uses a query-string DSL: 'title:linen AND product_type:tshirt'
    const filters = [query];
    if (available) filters.push("available_for_sale:true");
    const data = await storefront<{ products: { nodes: ProductNode[] } }>(
      \`#graphql
        query Search($q: String!, $first: Int!) {
          products(first: $first, query: $q) {
            nodes {
              handle
              title
              availableForSale
              priceRange { minVariantPrice { amount currencyCode } }
              featuredImage { url altText }
            }
          }
        }
      \`,
      { q: filters.join(" AND "), first: limit },
    );
    const items = data.products.nodes
      .filter((p) =>
        maxPrice ? Number(p.priceRange.minVariantPrice.amount) <= maxPrice : true,
      )
      .map((p) => ({
        handle: p.handle,
        title: p.title,
        url: \`/products/\${p.handle}\`,
        price: \`\${p.priceRange.minVariantPrice.amount} \${p.priceRange.minVariantPrice.currencyCode}\`,
        inStock: p.availableForSale,
        image: p.featuredImage?.url ?? null,
      }));
    return JSON.stringify({ items });
  },
});

export const getProduct = betaZodTool({
  name: "get_product",
  description:
    "Fetch full details for one product by handle, including variants, sizes, and stock state.",
  inputSchema: z.object({
    handle: z.string().describe("The product handle (URL slug)."),
  }),
  run: async ({ handle }) => {
    const data = await storefront<{ product: ProductFull | null }>(
      \`#graphql
        query Product($handle: String!) {
          product(handle: $handle) {
            title
            descriptionHtml
            options { name values }
            variants(first: 50) {
              nodes {
                id
                title
                availableForSale
                quantityAvailable
                price { amount currencyCode }
                selectedOptions { name value }
              }
            }
          }
        }
      \`,
      { handle },
    );
    return JSON.stringify(data.product ?? { error: "not_found" });
  },
});

type ProductNode = {
  handle: string;
  title: string;
  availableForSale: boolean;
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
  featuredImage: { url: string; altText: string | null } | null;
};

type ProductFull = {
  title: string;
  descriptionHtml: string;
  options: Array<{ name: string; values: string[] }>;
  variants: {
    nodes: Array<{
      id: string;
      title: string;
      availableForSale: boolean;
      quantityAvailable: number | null;
      price: { amount: string; currencyCode: string };
      selectedOptions: Array<{ name: string; value: string }>;
    }>;
  };
};`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">
        Step 3 — run the agent loop
      </h3>
      <p>
        The SDK's tool runner handles the loop: it calls Claude, executes any
        tool calls, feeds results back, and repeats until Claude is done.
      </p>
      <CodeBlock lang="tsx" title="server/chat.ts">{`import Anthropic from "@anthropic-ai/sdk";
import { searchProducts, getProduct } from "./tools/storefront";

const client = new Anthropic();

const SYSTEM = \`You are a shopping assistant for a Shopify store.
- Use search_products for browsing and discovery.
- Use get_product when the shopper wants details about a specific item (sizes, stock).
- Always include the product URL when recommending an item.
- Never invent prices, stock, or specs — if a tool result doesn't have the answer, say so.
- Keep replies under 4 short lines unless the shopper asks for more.\`;

export async function reply(history: Anthropic.MessageParam[]) {
  const finalMessage = await client.beta.messages.toolRunner({
    model: "claude-opus-4-7",
    max_tokens: 1024,
    system: [
      // Cache the system prompt — it never changes.
      { type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } },
    ],
    tools: [searchProducts, getProduct],
    messages: history,
  });
  // Last assistant text block is the user-facing reply.
  const text = finalMessage.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\\n");
  return { text, full: finalMessage };
}`}</CodeBlock>

      <Callout kind="tip">
        The tool runner stops automatically when Claude's response has no more
        tool calls. You don't write a <code>while</code> loop. For
        finer-grained control (logging each iteration, human-in-the-loop
        approval), use the manual loop pattern from the SDK docs.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">
        Step 4 — wire it to a Next route
      </h3>
      <CodeBlock lang="tsx" title="app/api/chat/route.ts">{`import { reply } from "@/server/chat";

export async function POST(req: Request) {
  const { history } = (await req.json()) as { history: Array<{ role: "user" | "assistant"; content: string }> };
  const { text } = await reply(history);
  return Response.json({ text });
}`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">What you get for free</h3>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          <strong>Adaptive thinking</strong> — Claude decides per-turn whether
          to reason before answering. No <code>budget_tokens</code> to tune.
        </li>
        <li>
          <strong>Prompt caching</strong> — the system prompt and tool
          definitions are cached after the first request, dropping cost on
          every follow-up to ~10% of input tokens.
        </li>
        <li>
          <strong>Typed inputs</strong> — your <code>run</code> function
          receives Zod-validated arguments. No <code>any</code>.
        </li>
      </ul>

      <Callout kind="warn">
        <strong>Storefront API token, not Admin token.</strong> The Storefront
        API token is public-safe (browser-exposable, scoped to read-only
        catalog reads). The Admin token is privileged. Don't mix them up — and
        for a chatbot, you only need Storefront. Use Admin only when you
        genuinely need to <em>write</em> to the shop (lesson 03).
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Where to take this next</h3>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          Add <code>add_to_cart</code> as a tool — but route it through your
          Hydrogen cart handler (or shop-side cart) to do the real mutation.
          Claude proposes; your server disposes.
        </li>
        <li>
          Stream the reply — use{" "}
          <code>client.beta.messages.toolRunner({"{ ...opts, stream: true }"})</code>{" "}
          and iterate the messages.
        </li>
        <li>
          Add <code>tool_choice: {`{type: "any"}`}</code> on the first turn to
          force a tool call when the user is clearly browsing.
        </li>
      </ul>
    </>
  );
}
