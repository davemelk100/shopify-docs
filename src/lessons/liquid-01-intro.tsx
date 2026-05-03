import { LiquidPlayground } from "@/components/LiquidPlayground";
import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "liquid-01-intro",
  title: "Liquid: what it is, where it runs",
  topic: "liquid",
  order: 1,
  summary:
    "Liquid is Shopify's templating language — server-rendered HTML with output and tag syntax. Two delimiters, one mental model.",
};

export function Body() {
  return (
    <>
      <p>
        Liquid is the templating language Shopify uses to render storefront HTML.
        If you've used Handlebars, Jinja, or ERB, the model is familiar — but the
        execution context is fixed: it runs <em>server-side</em>, on Shopify's
        infrastructure, against a request that already knows about the shop, the
        cart, the visitor, and the page being rendered.
      </p>

      <p className="mt-4">There are exactly two pieces of syntax to learn first:</p>

      <ul className="mt-2 list-disc pl-6">
        <li>
          <code className="font-mono">{"{{ ... }}"}</code> — <strong>output</strong>:
          render a value into HTML.
        </li>
        <li>
          <code className="font-mono">{"{% ... %}"}</code> — <strong>tags</strong>:
          control flow, assignment, includes. Produce no output by themselves.
        </li>
      </ul>

      <Callout kind="tip">
        Think <code>{"{{ x }}"}</code> ≈ <code>{`{x}`}</code> in JSX, and{" "}
        <code>{"{% if %}"}</code> ≈ a JS <code>if</code> block. The difference is
        Liquid runs on the server with a sandboxed object graph — you can't call
        arbitrary functions, only filters and tags Shopify exposes.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">A minimal template</h3>

      <CodeBlock lang="liquid" title="product-card.liquid">{`<article class="card">
  <h2>{{ product.title }}</h2>
  <p>{{ product.price | money }}</p>
  {% if product.available %}
    <button>Add to cart</button>
  {% else %}
    <p>Sold out</p>
  {% endif %}
</article>`}</CodeBlock>

      <p>
        Two outputs, one filter, one if/else. That's a real product card. Try it
        live — change the JSON on the right and watch the output update.
      </p>

      <LiquidPlayground
        initialTemplate={`<article class="card">
  <h2>{{ product.title }}</h2>
  <p>{{ product.price | money }}</p>
  {% if product.available %}
    <button>Add to cart</button>
  {% else %}
    <p>Sold out</p>
  {% endif %}
</article>`}
        initialContext={{
          product: {
            title: "Linen tee",
            price: 4500,
            available: true,
          },
        }}
        height={220}
      />

      <h3 className="mt-8 text-lg font-semibold">Where Liquid runs</h3>
      <p>
        Liquid is evaluated by Shopify when a storefront page is requested. It
        produces HTML which is then sent to the browser. There is no runtime
        Liquid in the browser — by the time the page lands, all{" "}
        <code>{"{{ }}"}</code> have already been replaced.
      </p>

      <Callout kind="warn">
        The playground here uses{" "}
        <a
          href="https://liquidjs.com"
          className="underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          liquidjs
        </a>
        , a faithful JavaScript implementation. Shopify's server-side Liquid
        adds storefront-specific objects (<code>product</code>,{" "}
        <code>collection</code>, <code>cart</code>, <code>shop</code>…) and
        filters (<code>money</code>, <code>img_url</code>, …) which we mock here.
        For production, the real environment is the source of truth.
      </Callout>
    </>
  );
}
