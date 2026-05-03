import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import { HydrogenSandbox } from "@/components/HydrogenSandbox";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "hydrogen-03-routes-loaders",
  title: "Routes, loaders, and deferred data",
  topic: "hydrogen",
  order: 3,
  summary:
    "File-system routing via Remix v3. Loaders fetch on the server, useLoaderData consumes on the client. Defer the slow stuff.",
};

export function Body() {
  return (
    <>
      <p>
        Hydrogen uses Remix's file-system routing. Files in{" "}
        <code>app/routes/</code> become URL segments. The conventions are:
      </p>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          <code>_index.tsx</code> — the index route for that segment.
        </li>
        <li>
          <code>products.$handle.tsx</code> — <code>/products/:handle</code>.
        </li>
        <li>
          <code>collections.$handle._index.tsx</code> — nested layouts via{" "}
          <code>.</code>-separated segments.
        </li>
        <li>
          <code>($locale).tsx</code> — optional path segment (parens).
        </li>
      </ul>

      <h3 className="mt-8 text-lg font-semibold">Loaders run on the server</h3>
      <CodeBlock lang="tsx" title="app/routes/collections.$handle.tsx">{`import { useLoaderData } from 'react-router';
import type { Route } from './+types/collections.$handle';

export async function loader({ params, context, request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const cursor = url.searchParams.get('cursor') ?? null;

  const { collection } = await context.storefront.query(COLLECTION_QUERY, {
    variables: { handle: params.handle, cursor },
  });

  if (!collection) throw new Response('Not found', { status: 404 });
  return { collection };
}

export default function Collection() {
  const { collection } = useLoaderData<typeof loader>();
  return <ProductGrid products={collection.products.nodes} />;
}`}</CodeBlock>

      <Callout kind="tip">
        Throw a <code>Response</code> from a loader to render a status page. The
        nearest <code>ErrorBoundary</code> picks it up — same model as
        Remix/React Router.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Defer the slow stuff</h3>
      <p>
        If a route needs both fast data (the product) and slow data (related
        products, reviews), don't await both. Return the slow data as a{" "}
        <em>promise</em> and stream it in with <code>&lt;Await&gt;</code>:
      </p>

      <CodeBlock lang="tsx">{`export async function loader({ params, context }: Route.LoaderArgs) {
  // Critical: must finish before first byte.
  const { product } = await context.storefront.query(PRODUCT_QUERY, {
    variables: { handle: params.handle },
  });

  // Deferred: streamed in after first byte.
  const recommended = context.storefront.query(RECOMMENDED_QUERY, {
    variables: { productId: product.id },
  });

  return { product, recommended };
}

export default function Product() {
  const { product, recommended } = useLoaderData<typeof loader>();
  return (
    <>
      <ProductMain product={product} />
      <Suspense fallback={<Skeleton />}>
        <Await resolve={recommended}>
          {(data) => <Recommendations products={data.products.nodes} />}
        </Await>
      </Suspense>
    </>
  );
}`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">Actions for mutations</h3>
      <p>
        Forms post to a route's <code>action</code>. The cart routes are the
        canonical example — every cart mutation goes through{" "}
        <code>app/routes/cart.tsx</code>:
      </p>
      <CodeBlock lang="tsx" title="app/routes/cart.tsx (excerpt)">{`export async function action({ request, context }: Route.ActionArgs) {
  const { cart } = context;
  const form = await request.formData();
  const action = form.get('action');

  switch (action) {
    case 'LinesAdd':
      return cart.addLines(JSON.parse(form.get('lines') as string));
    case 'LinesUpdate':
      return cart.updateLines(JSON.parse(form.get('lines') as string));
    case 'LinesRemove':
      return cart.removeLines(JSON.parse(form.get('lineIds') as string));
    default:
      throw new Error(\`Unknown cart action: \${action}\`);
  }
}`}</CodeBlock>

      <p>
        On the client, you submit with <code>&lt;Form method="post"&gt;</code>{" "}
        or <code>useFetcher()</code>. Hydrogen revalidates loaders automatically
        after an action — your cart count updates without manual cache
        invalidation.
      </p>

      <HydrogenSandbox
        label="Routes and loaders"
        filePath="app/routes/_index.tsx"
      />
    </>
  );
}
