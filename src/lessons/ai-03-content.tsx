import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "ai-03-content",
  title: "Bulk product content with the Admin API + prompt caching",
  topic: "ai",
  order: 3,
  summary:
    "Generate brand-voice product descriptions across thousands of SKUs. The brand prefix is huge, identical, and reused — perfect for prompt caching at ~10× cheaper input.",
};

export function Body() {
  return (
    <>
      <p>
        The "AI rewrites my product descriptions" feature is everywhere — but
        most implementations leak money. The brand voice section of the
        prompt is enormous (style guide, banned words, sample paragraphs,
        category-specific tone) and{" "}
        <em>identical for every product</em>. Without prompt caching, you pay
        for it 10,000 times when you have 10,000 products. With caching, you
        pay for it once.
      </p>

      <h3 className="mt-6 text-lg font-semibold">The shape</h3>
      <CodeBlock lang="bash">{`for each product:
  prompt =
    [SYSTEM]   "You are a product copywriter for {brand}…" + 4KB style guide
    [USER]     {product JSON: title, type, current desc, attributes}
  → claude-opus-4-7 → new description
  → Admin API: productUpdate(id, body_html)`}</CodeBlock>

      <Callout kind="tip">
        Prompt caching is{" "}
        <strong>prefix match</strong>: any byte change anywhere in the prefix
        invalidates the cache from that point on. Keep the system prompt
        frozen, put the variable per-product data after it, and the prefix
        stays cacheable across the entire batch. See{" "}
        <a
          href="https://platform.claude.com/docs/en/build-with-claude/prompt-caching"
          className="underline"
          target="_blank"
          rel="noreferrer"
        >
          the caching docs
        </a>
        .
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Step 1 — pull products from Admin GraphQL</h3>
      <CodeBlock lang="tsx" title="scripts/list-products.ts">{`const ADMIN_URL = process.env.SHOPIFY_ADMIN_URL!; // https://{shop}.myshopify.com/admin/api/2025-01/graphql.json
const ADMIN_TOKEN = process.env.SHOPIFY_ADMIN_TOKEN!; // shpat_…

async function admin<T>(query: string, variables: object): Promise<T> {
  const res = await fetch(ADMIN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": ADMIN_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

// Cursor-paginate through every product. The Admin API caps at 250/page.
export async function* allProducts() {
  let cursor: string | null = null;
  while (true) {
    const data = await admin<ProductsPage>(
      \`#graphql
        query Products($cursor: String) {
          products(first: 100, after: $cursor) {
            pageInfo { hasNextPage endCursor }
            nodes {
              id
              handle
              title
              productType
              vendor
              tags
              descriptionHtml
            }
          }
        }
      \`,
      { cursor },
    );
    for (const p of data.products.nodes) yield p;
    if (!data.products.pageInfo.hasNextPage) return;
    cursor = data.products.pageInfo.endCursor;
  }
}

type ProductsPage = {
  products: {
    pageInfo: { hasNextPage: boolean; endCursor: string };
    nodes: Array<{
      id: string;
      handle: string;
      title: string;
      productType: string;
      vendor: string;
      tags: string[];
      descriptionHtml: string;
    }>;
  };
};`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">Step 2 — generate, cached</h3>
      <CodeBlock lang="tsx" title="scripts/rewrite.ts">{`import Anthropic from "@anthropic-ai/sdk";
import { allProducts } from "./list-products";

const client = new Anthropic();

// Imagine this is 4KB of brand voice — style guide, sample paragraphs,
// banned phrases, tone rules. The bigger it is, the more caching saves you.
const BRAND_VOICE = \`You write product descriptions for Linenfield, a slow-fashion
linen brand. House style:

- Warm, plainspoken. No hype words ('amazing', 'must-have', 'game-changer').
- Lead with the material story — where it's grown, how it's woven, why it matters.
- 80–110 words. Two short paragraphs.
- Mention care once, briefly.
- Never use 'crafted', 'curated', 'elevated', 'effortless'.

Examples:
[…paste 3 hand-written reference descriptions here…]
\`;

const SYSTEM = [
  // Cache the brand voice — it's identical for every product in the batch.
  { type: "text" as const, text: BRAND_VOICE, cache_control: { type: "ephemeral" as const } },
];

async function rewriteOne(p: { title: string; productType: string; tags: string[]; descriptionHtml: string }) {
  const userTurn = \`Product: \${p.title}
Type: \${p.productType}
Tags: \${p.tags.join(", ")}
Current description (rewrite this): \${p.descriptionHtml}\`;

  const response = await client.messages.create({
    model: "claude-opus-4-7",
    max_tokens: 400,
    system: SYSTEM,
    messages: [{ role: "user", content: userTurn }],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\\n");

  // Cache health check — first call has cache_creation_input_tokens > 0,
  // every subsequent call should have cache_read_input_tokens > 0.
  console.log(
    \`[\${p.title}] write=\${response.usage.cache_creation_input_tokens} read=\${response.usage.cache_read_input_tokens} input=\${response.usage.input_tokens}\`,
  );
  return text;
}

// Drive the batch sequentially so cache writes from request N benefit N+1.
// Parallelizing wastes cache writes — see the warning below.
async function main() {
  for await (const p of allProducts()) {
    const newHtml = await rewriteOne(p);
    await updateProduct(p.id, newHtml);
  }
}

main();`}</CodeBlock>

      <Callout kind="warn">
        <strong>Don't parallelize the first few requests.</strong> A cache
        entry only becomes readable after the response that wrote it{" "}
        <em>begins streaming</em>. If you fire 50 requests in parallel, all 50
        pay full price for the brand-voice prefix — none reads what the
        others are still writing. Run the first request to completion (or at
        least to first byte), then fan out. After warm-up, parallel is fine.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Step 3 — write back via productUpdate</h3>
      <CodeBlock lang="tsx" title="scripts/update.ts">{`async function updateProduct(id: string, descriptionHtml: string) {
  await admin(
    \`#graphql
      mutation UpdateDesc($input: ProductInput!) {
        productUpdate(input: $input) {
          product { id }
          userErrors { field message }
        }
      }
    \`,
    { input: { id, descriptionHtml } },
  );
}`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">Verifying caching is on</h3>
      <p>
        The first call's <code>usage.cache_creation_input_tokens</code> should
        be roughly the size of <code>BRAND_VOICE</code> in tokens. From the
        second call onward, that number should drop to zero and{" "}
        <code>cache_read_input_tokens</code> should be the same large number.
        If <code>cache_read_input_tokens</code> stays at zero, something in
        your "fixed" prefix is varying — a timestamp, a random ID, an unsorted
        JSON serialization.
      </p>

      <Callout kind="tip">
        Default cache TTL is 5 minutes. For an overnight batch you can extend
        with <code>cache_control: {`{type: "ephemeral", ttl: "1h"}`}</code> —
        but the write premium goes up (2× for 1h vs 1.25× for 5min), so it
        only pays off if there are real gaps in your traffic.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Variations on the same shape</h3>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          <strong>SEO meta descriptions</strong> — same loop, different prompt
          and write to the <code>seo</code> field on{" "}
          <code>productUpdate</code>.
        </li>
        <li>
          <strong>Category-specific FAQs</strong> — generate JSON, write to a
          <code> custom.faq</code> metafield, render with Liquid in the
          theme.
        </li>
        <li>
          <strong>Translation</strong> — wrap with{" "}
          <code>translationsRegister</code> mutations, cache the
          per-locale style guide.
        </li>
      </ul>
    </>
  );
}
