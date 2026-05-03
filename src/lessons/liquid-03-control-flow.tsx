import { LiquidPlayground } from "@/components/LiquidPlayground";
import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "liquid-03-control-flow",
  title: "Control flow: if, for, assign, capture",
  topic: "liquid",
  order: 3,
  summary:
    "Tags are how you express logic in Liquid. Loops, conditionals, variables, and the under-used capture tag.",
};

export function Body() {
  return (
    <>
      <h3 className="text-lg font-semibold">Conditionals</h3>
      <CodeBlock lang="liquid">{`{% if customer %}
  Hi, {{ customer.first_name }}
{% elsif cart.item_count > 0 %}
  You have {{ cart.item_count }} items
{% else %}
  Browse the catalog
{% endif %}

{% unless product.available %}
  <p class="oos">Sold out</p>
{% endunless %}

{% case product.type %}
  {% when "Shirt" %}<span>👕</span>
  {% when "Shoe" %}<span>👟</span>
  {% else %}<span>🛍️</span>
{% endcase %}`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">Loops</h3>
      <p>
        <code>{`{% for %}`}</code> exposes a <code>forloop</code> object inside
        the loop body — index, length, first, last. You can also{" "}
        <code>limit</code>, <code>offset</code>, and <code>reversed</code>.
      </p>
      <CodeBlock lang="liquid">{`{% for item in cart.items limit: 3 %}
  <li>
    {{ forloop.index }}.
    {{ item.product.title }} × {{ item.quantity }}
    {% if forloop.last %} (last shown){% endif %}
  </li>
{% endfor %}`}</CodeBlock>

      <Callout kind="tip">
        Mental model: Liquid's <code>for</code> ≈ JS{" "}
        <code>arr.slice(offset, offset+limit).map((x, i) =&gt; ...)</code>.
        There's no break-from-outer-loop trick — keep loops simple.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Variables: assign vs capture</h3>
      <p>
        <code>assign</code> stores a value;{" "}
        <code>capture</code> stores rendered template output as a string. Use
        capture when you want to build up multi-line HTML and re-use it.
      </p>
      <CodeBlock lang="liquid">{`{% assign on_sale = product.compare_at_price > product.price %}

{% capture badge %}
  {% if on_sale %}<span class="badge sale">Sale</span>{% endif %}
  {% if product.tags contains 'new' %}<span class="badge new">New</span>{% endif %}
{% endcapture %}

{{ badge }}    {# render the captured HTML #}
{{ badge }}    {# again, no recomputation  #}`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">Try it: a tiny cart summary</h3>
      <LiquidPlayground
        initialTemplate={`{% assign total = 0 %}
{% for item in items %}
  {% assign line = item.price | times: item.qty %}
  {% assign total = total | plus: line %}
  - {{ item.title }} × {{ item.qty }} = {{ line | money }}
{% endfor %}

Subtotal: {{ total | money }}
{% if total > 5000 %}🎉 Free shipping unlocked{% endif %}`}
        initialContext={{
          items: [
            { title: "Linen tee", price: 4500, qty: 1 },
            { title: "Cap", price: 1800, qty: 2 },
          ],
        }}
        height={260}
      />
    </>
  );
}
