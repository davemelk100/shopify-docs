import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import { HydrogenSandbox } from "@/components/HydrogenSandbox";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "hydrogen-04-cart",
  title: "Cart: state, mutations, and optimistic UI",
  topic: "hydrogen",
  order: 4,
  summary:
    "Hydrogen ships a cart handler in context. Read with cart.get(), mutate with cart.addLines/updateLines/removeLines. Render with optimistic UI from useOptimisticCart.",
};

export function Body() {
  return (
    <>
      <p>
        Hydrogen abstracts cart state into{" "}
        <code>context.cart</code>, configured in{" "}
        <code>server.ts</code> via <code>createCartHandler</code>. It's the same
        cart wherever you read or mutate it — there's no client-side cart store
        to keep in sync.
      </p>

      <CodeBlock lang="tsx" title="server.ts (excerpt)">{`import { createCartHandler, cartGetIdDefault, cartSetIdDefault } from '@shopify/hydrogen';

const cart = createCartHandler({
  storefront,
  customerAccount,
  getCartId: cartGetIdDefault(request.headers),
  setCartId: cartSetIdDefault({ maxage: 60 * 60 * 24 * 365 }),
});

// Made available to every loader/action via context.cart`}</CodeBlock>

      <h3 className="mt-6 text-lg font-semibold">Reading the cart</h3>
      <p>
        In a layout (typically <code>app/root.tsx</code>), defer the cart so it
        doesn't block the page:
      </p>
      <CodeBlock lang="tsx" title="app/root.tsx (excerpt)">{`export async function loader({ context }: Route.LoaderArgs) {
  return {
    cart: context.cart.get(),       // ⬅ note: not awaited — deferred
    isLoggedIn: context.customerAccount.isLoggedIn(),
  };
}

export function Layout({ children }: { children: React.ReactNode }) {
  const data = useRouteLoaderData<typeof loader>('root');
  return (
    <html>
      <body>
        <Suspense>
          <Await resolve={data?.cart}>{(cart) => <Header cart={cart} />}</Await>
        </Suspense>
        {children}
      </body>
    </html>
  );
}`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">Mutating the cart</h3>
      <p>
        Don't write fetch calls — submit a form to the cart route. The skeleton
        provides a <code>CartForm</code> helper:
      </p>
      <CodeBlock lang="tsx">{`import { CartForm } from '@shopify/hydrogen';

<CartForm
  route="/cart"
  inputs={{ lines: [{ merchandiseId: variantId, quantity: 1 }] }}
  action={CartForm.ACTIONS.LinesAdd}
>
  {(fetcher) => (
    <button disabled={fetcher.state !== 'idle'}>
      {fetcher.state !== 'idle' ? 'Adding…' : 'Add to cart'}
    </button>
  )}
</CartForm>`}</CodeBlock>

      <Callout kind="tip">
        <code>CartForm</code> is just a typed wrapper around{" "}
        <code>useFetcher</code>. Anything you can express with{" "}
        <code>fetcher.submit(...)</code> you can also do directly — useful when
        an action needs to fire from a non-form interaction (e.g. a quantity
        stepper).
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Optimistic UI</h3>
      <p>
        For "Add to cart" you almost always want the count to update before the
        roundtrip lands. Hydrogen ships{" "}
        <code>useOptimisticCart</code>:
      </p>
      <CodeBlock lang="tsx">{`import { useOptimisticCart } from '@shopify/hydrogen';

function CartCount({ cart }: { cart: CartApiQueryFragment | null }) {
  const optimistic = useOptimisticCart(cart);
  return <span>{optimistic?.totalQuantity ?? 0}</span>;
}`}</CodeBlock>

      <p>
        It reads the in-flight cart submissions from{" "}
        <code>useFetchers()</code>, applies them on top of the server state, and
        gives you a cart that already reflects the pending mutation. When the
        action finishes and the loader revalidates, the optimistic version is
        replaced with the real one — usually invisibly.
      </p>

      <Callout kind="warn">
        Always re-query the cart through the cart handler after a mutation —
        Shopify's cart engine can adjust quantities (inventory limits) or
        currency. The handler does this for you; rolling your own fetch will
        miss it.
      </Callout>

      <HydrogenSandbox label="Cart route + CartForm" filePath="app/routes/cart.tsx" />
    </>
  );
}
