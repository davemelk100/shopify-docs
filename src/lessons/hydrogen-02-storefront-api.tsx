import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import { HydrogenSandbox } from "@/components/HydrogenSandbox";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "hydrogen-02-storefront-api",
  title: "Querying the Storefront API",
  topic: "hydrogen",
  order: 2,
  summary:
    "context.storefront.query is your one entry point for all read traffic. GraphQL only, with typed variables and built-in caching.",
};

export function Body() {
  return (
    <>
      <p>
        In a Hydrogen route, every read goes through{" "}
        <code>context.storefront.query()</code>. It's a thin wrapper around the
        Storefront GraphQL API that adds three things you actually care about:
        request-scoped caching, automatic auth, and typed variables when you
        generate types from your schema.
      </p>

      <CodeBlock lang="tsx" title="app/routes/_index.tsx (loader)">{`export async function loader({ context }: Route.LoaderArgs) {
  const { collections } = await context.storefront.query(
    HOME_QUERY,
    {
      variables: { first: 4 },
      cache: context.storefront.CacheLong(), // edge cache hint
    }
  );
  return { collections };
}

const HOME_QUERY = \`#graphql
  query Home($first: Int!) {
    collections(first: $first) {
      nodes {
        id
        handle
        title
        image { url altText width height }
      }
    }
  }
\`;`}</CodeBlock>

      <h3 className="mt-6 text-lg font-semibold">Cache strategies</h3>
      <p>
        Pass a <code>cache</code> hint to control Oxygen's edge cache:
      </p>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          <code>CacheNone()</code> — never cache (cart, customer-specific data).
        </li>
        <li>
          <code>CacheShort()</code> — ~1 second SWR.
        </li>
        <li>
          <code>CacheLong()</code> — 1 hour SWR. Use for product/collection
          metadata.
        </li>
        <li>
          <code>CacheCustom(&#123; mode, maxAge, staleWhileRevalidate &#125;)</code> — fine control.
        </li>
      </ul>

      <Callout kind="warn">
        Cart and customer queries should use <code>CacheNone()</code>. Caching a
        cart at the edge is the classic Hydrogen footgun — every visitor sees
        someone else's cart.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Fragments are your friend</h3>
      <p>
        GraphQL fragments deduplicate field selection and are the standard way
        Hydrogen organizes queries. The skeleton template ships a{" "}
        <code>PRODUCT_ITEM_FRAGMENT</code> you'll see reused across the
        collection page, the search page, and recommendations.
      </p>
      <CodeBlock lang="graphql" title="app/lib/fragments.ts (excerpt)">{`#graphql
fragment ProductItem on Product {
  id
  handle
  title
  featuredImage { id altText url width height }
  priceRange {
    minVariantPrice { amount currencyCode }
    maxVariantPrice { amount currencyCode }
  }
}`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">Live: poke around the queries</h3>
      <p>
        In the sandbox below, open{" "}
        <code className="font-mono">app/lib/fragments.ts</code> and{" "}
        <code className="font-mono">app/routes/_index.tsx</code>. Trace one
        field from the GraphQL fragment all the way to where it's rendered in
        the JSX.
      </p>
      <HydrogenSandbox
        label="Fragments and queries"
        filePath="app/lib/fragments.ts"
      />

      <Callout kind="tip">
        Type generation:{" "}
        <code>npx shopify hydrogen codegen</code> reads every{" "}
        <code>#graphql</code> tagged string in your project, hits the Storefront
        schema, and emits TS types for variables and results. Make this part of
        your dev loop early — it's the difference between Hydrogen feeling
        "magic" and feeling "guesswork."
      </Callout>
    </>
  );
}
