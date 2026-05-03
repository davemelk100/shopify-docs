import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "liquid-04-sections",
  title: "Theme architecture: sections, blocks, snippets",
  topic: "liquid",
  order: 4,
  summary:
    "How Shopify themes are wired: layouts wrap templates, templates compose sections, sections expose blocks and a JSON schema to merchants.",
};

export function Body() {
  return (
    <>
      <p>
        A real Shopify theme is not one giant <code>.liquid</code> file. It's a
        small set of conventions:
      </p>

      <CodeBlock lang="bash" title="theme directory">{`theme/
├── layout/
│   └── theme.liquid       # the HTML shell (<html>, <head>, {{ content_for_layout }})
├── templates/
│   ├── product.json       # JSON template referencing sections
│   ├── collection.json
│   └── index.json
├── sections/
│   ├── header.liquid
│   ├── product-info.liquid
│   └── footer.liquid
├── snippets/
│   ├── price.liquid
│   └── product-card.liquid
├── assets/
│   ├── theme.css
│   └── theme.js
├── config/
│   └── settings_schema.json
└── locales/
    └── en.default.json`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">The layout</h3>
      <p>
        <code>theme.liquid</code> is the outer shell. The current page renders
        wherever you put <code>{`{{ content_for_layout }}`}</code>:
      </p>
      <CodeBlock lang="liquid" title="layout/theme.liquid">{`<!doctype html>
<html lang="{{ request.locale.iso_code }}">
  <head>
    <title>{{ page_title }}</title>
    {{ content_for_header }}
    {{ 'theme.css' | asset_url | stylesheet_tag }}
  </head>
  <body>
    {% section 'header' %}
    <main>{{ content_for_layout }}</main>
    {% section 'footer' %}
  </body>
</html>`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">Sections with a schema</h3>
      <p>
        A section is a Liquid file that ends with a <code>{`{% schema %}`}</code>{" "}
        block of JSON. The schema defines settings the merchant can edit in the
        theme editor.
      </p>
      <CodeBlock lang="liquid" title="sections/hero.liquid">{`<section class="hero" style="background: {{ section.settings.bg }}">
  <h1>{{ section.settings.heading }}</h1>
  {% for block in section.blocks %}
    {% case block.type %}
      {% when 'cta' %}
        <a href="{{ block.settings.link }}">{{ block.settings.label }}</a>
      {% when 'note' %}
        <p>{{ block.settings.text }}</p>
    {% endcase %}
  {% endfor %}
</section>

{% schema %}
{
  "name": "Hero",
  "settings": [
    { "type": "text",  "id": "heading", "label": "Heading", "default": "Hello" },
    { "type": "color", "id": "bg",      "label": "Background", "default": "#fafafa" }
  ],
  "blocks": [
    { "type": "cta",  "name": "Call to action", "settings": [
      { "type": "text", "id": "label", "label": "Label" },
      { "type": "url",  "id": "link",  "label": "Link" }
    ]},
    { "type": "note", "name": "Note", "settings": [
      { "type": "richtext", "id": "text", "label": "Text" }
    ]}
  ],
  "presets": [{ "name": "Hero" }]
}
{% endschema %}`}</CodeBlock>

      <Callout kind="tip">
        Settings inside a section are scoped to <code>section.settings</code>.
        Block settings live on each block: <code>block.settings.x</code>. Global
        theme settings (from <code>config/settings_schema.json</code>) live on{" "}
        <code>settings.x</code>.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">JSON templates</h3>
      <p>
        Modern themes use JSON templates that <em>compose</em> sections in an
        order the merchant controls:
      </p>
      <CodeBlock lang="json" title="templates/product.json">{`{
  "sections": {
    "main": { "type": "product-info" },
    "related": { "type": "related-products" }
  },
  "order": ["main", "related"]
}`}</CodeBlock>

      <h3 className="mt-8 text-lg font-semibold">Snippets</h3>
      <p>
        Snippets are reusable partials. Render with <code>render</code>{" "}
        (preferred over the older <code>include</code>):
      </p>
      <CodeBlock lang="liquid">{`{% render 'product-card', product: product, show_vendor: true %}`}</CodeBlock>

      <Callout kind="warn">
        <code>render</code> creates a new variable scope — variables from the
        parent template are not visible inside the snippet unless you pass them
        explicitly. <code>include</code> shares scope but is deprecated; don't
        use it in new code.
      </Callout>
    </>
  );
}
