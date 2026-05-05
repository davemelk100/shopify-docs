import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "ai-01-overview",
  title: "AI on Shopify: the four integration surfaces",
  topic: "ai",
  order: 1,
  summary:
    "Where LLMs plug into a Shopify build: Magic (admin AI), MCP servers (open protocol), custom apps (Admin/Storefront APIs + Claude), and theme-time content generation.",
};

export function Body() {
  return (
    <>
      <p>
        "AI in Shopify" is four different surfaces that get conflated. Picking
        the right one is the whole game — most failures here are picking the
        wrong tier, not implementing the right tier badly.
      </p>

      <h3 className="mt-6 text-lg font-semibold">1. Shopify Magic (built-in)</h3>
      <p>
        Magic is the AI features Shopify ships inside the admin: product
        descriptions, blog drafts, theme code suggestions, Sidekick (the
        merchant assistant). Zero code, zero API access — you toggle it in the
        admin and it Just Works for the merchant.
      </p>
      <Callout kind="tip">
        If the merchant just wants "make my product descriptions better,"
        recommend Magic before writing a line of code. Building a custom
        pipeline only makes sense when you need brand-voice consistency,
        bulk operations across thousands of SKUs, or controlled prompt logic.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">
        2. MCP — Model Context Protocol
      </h3>
      <p>
        MCP is an open protocol (originally from Anthropic) that lets an AI
        client connect to data and tools. Shopify ships MCP servers that
        expose the Storefront API and the Customer Account API as MCP tools.
        That means an LLM client (Claude Desktop, Claude Code, Cursor,
        ChatGPT — anything that speaks MCP) can browse a real store and read
        the customer's orders without you writing any glue.
      </p>
      <p className="mt-2">
        Use MCP when the <em>consumer</em> of the data is an existing AI
        client. Don't use MCP to power your own storefront UI — for that,
        call the Storefront API directly (see lesson 02).
      </p>

      <h3 className="mt-8 text-lg font-semibold">
        3. Custom apps with the Anthropic SDK
      </h3>
      <p>
        For app-shaped features — a storefront chatbot, a merchant tool that
        generates 5,000 product descriptions overnight, an automated review
        moderator — you write a normal Node/Next/Hydrogen app, call Claude
        via <code>@anthropic-ai/sdk</code>, and use Claude's{" "}
        <strong>tool use</strong> to bridge the model to Shopify's APIs.
      </p>
      <p className="mt-2">
        This is the most code, but the most control. Lessons 02 and 03 walk
        through it.
      </p>

      <h3 className="mt-8 text-lg font-semibold">
        4. Theme/Liquid + AI (build-time, not request-time)
      </h3>
      <p>
        Liquid is server-rendered with no runtime JS hooks for arbitrary AI
        calls — and you don't want an AI roundtrip on every page render
        anyway. The pattern: do the AI work <em>before</em> the page is
        served, and store the result on the resource.
      </p>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          Generate descriptions/SEO tags via Admin API → write to{" "}
          <code>product.body_html</code> or a metafield → Liquid renders the
          stored value.
        </li>
        <li>
          Generate metafield JSON for FAQ blocks → render with{" "}
          <code>product.metafields.custom.faq</code>.
        </li>
        <li>
          For interactive AI in the storefront (chat, search), embed a small
          JS app that hits <em>your</em> backend, which in turn talks to
          Claude. Don't call the Anthropic API from the browser — your API
          key is server-side.
        </li>
      </ul>

      <h3 className="mt-8 text-lg font-semibold">A decision tree</h3>
      <CodeBlock lang="bash" title="which surface?">{`Need: better product descriptions, ad-hoc, in admin
  → Shopify Magic (no code)

Need: AI client (Claude Desktop, Cursor, etc.) to browse a Shopify store
  → Shopify Storefront MCP server (configure in client, no code)

Need: storefront chat / semantic search / app-shaped feature
  → Custom app: Anthropic SDK + Storefront API tool calling (lesson 02)

Need: bulk content generation across many products
  → Custom app: Anthropic SDK + Admin GraphQL, with prompt caching for the
    brand-voice prefix (lesson 03)

Need: AI-generated content shown in a Liquid theme
  → Generate in advance, store on metafields, render normally`}</CodeBlock>

      <Callout kind="warn">
        Common mistake: trying to call Claude from inside Liquid. You can't,
        and you wouldn't want to — it would mean an LLM call on every page
        view, billed to you, with the latency to match. The pattern is
        always: generate and persist, then render the persisted value.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">What we'll build</h3>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          <strong>02:</strong> A storefront chatbot using Claude tool use over
          the Shopify Storefront API (the chatbot can answer "do you have
          this in size M for under $50?").
        </li>
        <li>
          <strong>03:</strong> A bulk product-description generator using the
          Admin GraphQL API and prompt caching for the brand voice prefix.
        </li>
        <li>
          <strong>04:</strong> Connect Shopify's official MCP server to Claude
          Desktop, then sketch a custom MCP server for an internal tool.
        </li>
      </ul>
    </>
  );
}
