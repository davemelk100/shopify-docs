import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import { HydrogenSandbox } from "@/components/HydrogenSandbox";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "hydrogen-01-intro",
  title: "Hydrogen: what it is and when to reach for it",
  topic: "hydrogen",
  order: 1,
  summary:
    "Hydrogen is Shopify's React framework for headless storefronts. Built on Remix, deployed to Oxygen, talks to the Storefront API.",
};

export function Body() {
  return (
    <>
      <p>
        Hydrogen is Shopify's React framework for building <em>headless</em>{" "}
        storefronts. Where a Liquid theme is rendered by Shopify and styled to
        feel like Shopify, a Hydrogen storefront is a React app that you write,
        host on Shopify's edge runtime{" "}
        <a
          className="underline"
          href="https://shopify.dev/docs/storefronts/headless/hydrogen/oxygen"
          target="_blank"
          rel="noopener noreferrer"
        >
          Oxygen
        </a>
        , and which fetches data from Shopify's APIs.
      </p>

      <h3 className="mt-6 text-lg font-semibold">The pieces</h3>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          <strong>Remix:</strong> the routing/data-fetching framework Hydrogen is
          built on. Routes live in <code>app/routes/</code>; each can export a{" "}
          <code>loader</code> (server data) and an{" "}
          <code>action</code> (mutations).
        </li>
        <li>
          <strong>Storefront API:</strong> the GraphQL API Hydrogen queries to
          read products, collections, pages, and the cart.
        </li>
        <li>
          <strong>Customer Account API:</strong> the GraphQL API for logged-in
          customer data — orders, addresses, profile.
        </li>
        <li>
          <strong>Oxygen:</strong> the edge hosting Hydrogen deploys to. Same
          runtime semantics as Cloudflare Workers (V8 isolates, no Node APIs).
        </li>
        <li>
          <strong>UI primitives:</strong> components and hooks shipped as{" "}
          <code>@shopify/hydrogen</code> — <code>CartProvider</code>,{" "}
          <code>Money</code>, <code>Image</code>, <code>useAnalytics</code>, etc.
        </li>
      </ul>

      <h3 className="mt-8 text-lg font-semibold">When Hydrogen vs a Liquid theme?</h3>
      <table className="mt-3 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-zinc-300 dark:border-zinc-700">
            <th className="py-2 text-left">If you want…</th>
            <th className="py-2 text-left">Pick</th>
          </tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-zinc-200 dark:[&>tr]:border-zinc-800 [&_td]:py-2 [&_td]:pr-4">
          <tr>
            <td>Fastest path to a storefront, full theme editor support</td>
            <td>Liquid theme</td>
          </tr>
          <tr>
            <td>Bespoke UX, animation-heavy, app-like interactions</td>
            <td>Hydrogen</td>
          </tr>
          <tr>
            <td>Custom routing, multi-region SSR, edge personalization</td>
            <td>Hydrogen</td>
          </tr>
          <tr>
            <td>Merchant-editable layout (drag/drop sections in admin)</td>
            <td>Liquid (sections + JSON templates)</td>
          </tr>
          <tr>
            <td>React component reuse with an existing design system</td>
            <td>Hydrogen</td>
          </tr>
        </tbody>
      </table>

      <Callout kind="warn">
        Hydrogen is not "Liquid in React." Sections, the theme editor, and
        merchant-editable layouts don't carry over. If your client expects to
        rearrange the homepage in admin, that's a Liquid-shaped requirement.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Anatomy of a Hydrogen route</h3>
      <CodeBlock lang="tsx" title="app/routes/products.$handle.tsx">{`import { useLoaderData } from 'react-router';
import { Image, Money } from '@shopify/hydrogen';
import type { Route } from './+types/products.$handle';

export async function loader({ params, context }: Route.LoaderArgs) {
  const { product } = await context.storefront.query(PRODUCT_QUERY, {
    variables: { handle: params.handle },
  });
  if (!product) throw new Response('Not found', { status: 404 });
  return { product };
}

export default function Product() {
  const { product } = useLoaderData<typeof loader>();
  return (
    <article>
      <h1>{product.title}</h1>
      <Image data={product.featuredImage} aspectRatio="1/1" />
      <Money data={product.priceRange.minVariantPrice} />
    </article>
  );
}

const PRODUCT_QUERY = \`#graphql
  query Product($handle: String!) {
    product(handle: $handle) {
      id
      title
      featuredImage { url altText width height }
      priceRange { minVariantPrice { amount currencyCode } }
    }
  }
\`;`}</CodeBlock>

      <p className="mt-4">
        Read it server-first: the <code>loader</code> runs on Oxygen, hits the
        Storefront API via <code>context.storefront</code>, and the React
        component just renders the data.
      </p>

      <h3 className="mt-8 text-lg font-semibold">Run the skeleton</h3>
      <p>
        Below is the official Hydrogen skeleton template, booted live in
        StackBlitz. It takes ~10 seconds to install. Open the file tree in the
        sandbox and look around — start with{" "}
        <code className="font-mono">app/root.tsx</code> and{" "}
        <code className="font-mono">app/routes/_index.tsx</code>.
      </p>
      <HydrogenSandbox label="Skeleton template — overview" />

      <Callout kind="tip">
        Locally, Hydrogen runs via the Shopify CLI:{" "}
        <code>npm create @shopify/hydrogen@latest</code>, then{" "}
        <code>npm run dev</code>. The CLI proxies a real Shopify storefront's
        API into your dev server.
      </Callout>
    </>
  );
}
