import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "ai-04-mcp",
  title: "MCP: Shopify's open AI integration protocol",
  topic: "ai",
  order: 4,
  summary:
    "MCP servers let any AI client (Claude Desktop, Cursor, Claude Code) talk to a Shopify store with no glue code. Connect Shopify's official MCP server, then build your own for internal tools.",
};

export function Body() {
  return (
    <>
      <p>
        MCP — the{" "}
        <a
          href="https://modelcontextprotocol.io"
          className="underline"
          target="_blank"
          rel="noreferrer"
        >
          Model Context Protocol
        </a>{" "}
        — is an open standard for giving AI clients access to tools and data.
        Originally from Anthropic, now widely adopted. Shopify ships an
        official MCP server that exposes the Storefront API and the Customer
        Account API as MCP tools. Plug it into any MCP-aware client and the
        client can browse a real store.
      </p>

      <Callout kind="tip">
        Tool-use API (lesson 02) and MCP look similar — both are LLM tool
        calling. The difference is <em>who</em> consumes them. Tool-use API
        is for tools <em>your app</em> exposes to a model <em>your app</em>{" "}
        owns. MCP is for tools you expose to{" "}
        <em>any AI client a user picks</em> — Claude Desktop, Cursor, etc.
        The protocol is the integration contract.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">
        Using Shopify's MCP server in Claude Desktop
      </h3>
      <p>
        Shopify hosts a public Storefront MCP server at{" "}
        <code>https://&lt;shop&gt;.myshopify.com/api/mcp</code>. Configure it
        in Claude Desktop and you can ask Claude things like "browse the
        store and tell me which products are in the new collection" — Claude
        calls the MCP tools, the MCP server calls the Storefront API, results
        come back.
      </p>

      <CodeBlock lang="json" title="~/Library/Application Support/Claude/claude_desktop_config.json">{`{
  "mcpServers": {
    "shopify-storefront": {
      "type": "url",
      "url": "https://my-shop.myshopify.com/api/mcp"
    }
  }
}`}</CodeBlock>

      <p>
        Restart Claude Desktop. The Shopify tools (search products, read a
        product, fetch a collection, etc.) now appear in the tools menu. No
        code, no auth for public storefront data.
      </p>

      <Callout kind="warn">
        For the <strong>Customer Account</strong> MCP server (orders,
        addresses, profile), the client has to handle OAuth — the user logs
        into the shop's customer account and the client receives a token. If
        you're configuring it in Claude Desktop yourself, follow Shopify's
        docs for the OAuth flow; you can't paste a static token like the
        Storefront case.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">When to build your own MCP server</h3>
      <p>
        Build a custom MCP server when you have <em>internal</em> Shopify
        tooling that you want a team's AI assistants to use — for example, a
        Hydrogen-only ops dashboard, a custom inventory system, an Admin-API
        wrapper your team has standardized on. The shape:
      </p>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          MCP server = a Node/Python process that speaks the MCP protocol
          (typically over stdio for desktop clients, or HTTP/SSE for hosted
          ones).
        </li>
        <li>
          Each tool is a typed function. Inputs are JSON-schema-defined,
          results are returned as content blocks.
        </li>
        <li>
          Auth is{" "}
          <em>your responsibility</em> — for Admin-scoped tools, store the
          shop's Admin token in your server's env, never expose it to the
          client.
        </li>
      </ul>

      <CodeBlock lang="tsx" title="mcp-shopify-admin/src/index.ts (sketch)">{`import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const ADMIN_URL = process.env.SHOPIFY_ADMIN_URL!;
const ADMIN_TOKEN = process.env.SHOPIFY_ADMIN_TOKEN!;

const server = new Server(
  { name: "shopify-admin-internal", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

const FindLowStockSchema = z.object({
  threshold: z.number().int().default(5),
  productType: z.string().optional(),
});

server.setRequestHandler("tools/list", async () => ({
  tools: [
    {
      name: "find_low_stock",
      description:
        "Find variants with inventory at or below threshold. Use to triage restock decisions.",
      inputSchema: {
        type: "object",
        properties: {
          threshold: { type: "number", default: 5 },
          productType: { type: "string" },
        },
      },
    },
  ],
}));

server.setRequestHandler("tools/call", async (req) => {
  if (req.params.name !== "find_low_stock") throw new Error("unknown tool");
  const args = FindLowStockSchema.parse(req.params.arguments);

  const data = await fetchAdmin(
    \`#graphql
      query LowStock($q: String) {
        productVariants(first: 100, query: $q) {
          nodes { id sku title inventoryQuantity product { title productType } }
        }
      }
    \`,
    { q: \`inventory_quantity:<=\${args.threshold}\` },
  );

  const filtered = args.productType
    ? data.productVariants.nodes.filter((v) => v.product.productType === args.productType)
    : data.productVariants.nodes;

  return {
    content: [{ type: "text", text: JSON.stringify(filtered, null, 2) }],
  };
});

await server.connect(new StdioServerTransport());`}</CodeBlock>

      <p>The corresponding Claude Desktop config:</p>
      <CodeBlock lang="json" title="claude_desktop_config.json (custom server)">{`{
  "mcpServers": {
    "shopify-admin-internal": {
      "type": "stdio",
      "command": "node",
      "args": ["/abs/path/to/mcp-shopify-admin/dist/index.js"],
      "env": {
        "SHOPIFY_ADMIN_URL": "https://my-shop.myshopify.com/admin/api/2025-01/graphql.json",
        "SHOPIFY_ADMIN_TOKEN": "shpat_…"
      }
    }
  }
}`}</CodeBlock>

      <Callout kind="tip">
        Custom MCP servers vs the tool-runner pattern (lesson 02): if the
        same tool surface needs to be used from <em>both</em> your app and a
        user's AI client, build it as an MCP server and consume it via{" "}
        <code>mcp_servers</code> in the Anthropic SDK. You don't write tools
        twice.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Choosing between the four surfaces</h3>
      <p>Now that you've seen all four, the recap:</p>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          <strong>Magic</strong> — merchant just wants better admin UX. Don't
          build code.
        </li>
        <li>
          <strong>MCP</strong> — give AI clients (theirs, not yours) access
          to your data and tools.
        </li>
        <li>
          <strong>Tool use in your own app</strong> (lessons 02–03) —
          app-shaped features where you control the model, the prompt, and
          the UX.
        </li>
        <li>
          <strong>Pre-generated content on Liquid</strong> — for anything the
          shopper sees rendered server-side.
        </li>
      </ul>

      <p className="mt-4">
        That's the AI integration map for Shopify. Pick by who consumes the
        result, not by which is most fashionable.
      </p>
    </>
  );
}
