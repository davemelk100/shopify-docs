import { LiquidPlayground } from "@/components/LiquidPlayground";
import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import type { Lesson } from "./types";

export const meta: Omit<Lesson, "Body"> = {
  slug: "liquid-02-output-filters",
  title: "Output and filters",
  topic: "liquid",
  order: 2,
  summary:
    "Filters are pipes that transform an output value. Chain them left-to-right: { value | a | b | c }.",
};

export function Body() {
  return (
    <>
      <p>
        Filters transform output. They use the pipe character and chain
        left-to-right, like Unix shell pipelines:
      </p>

      <CodeBlock lang="liquid">{`{{ "hello world" | upcase }}              {# HELLO WORLD          #}
{{ "hello world" | capitalize }}          {# Hello world          #}
{{ "the-handle" | replace: "-", " " }}    {# the handle           #}
{{ 4500 | money }}                        {# $45.00 (Shopify)     #}
{{ product.title | escape }}              {# safe HTML            #}
{{ "now" | date: "%Y-%m-%d" }}            {# 2026-05-03           #}`}</CodeBlock>

      <Callout kind="tip">
        Filters never mutate. <code>{`{{ x | upcase }}`}</code> renders an
        upper-cased copy of <code>x</code>. <code>x</code> itself is unchanged
        for the rest of the template — you'd need <code>assign</code> to capture
        the result.
      </Callout>

      <h3 className="mt-8 text-lg font-semibold">Useful filter categories</h3>
      <ul className="mt-2 list-disc pl-6 leading-7">
        <li>
          <strong>Strings:</strong> <code>upcase</code>, <code>downcase</code>,{" "}
          <code>capitalize</code>, <code>strip</code>, <code>truncate</code>,{" "}
          <code>replace</code>, <code>split</code>, <code>join</code>,{" "}
          <code>escape</code>.
        </li>
        <li>
          <strong>Numbers / money:</strong> <code>plus</code>,{" "}
          <code>minus</code>, <code>times</code>, <code>divided_by</code>,{" "}
          <code>round</code>, <code>money</code>,{" "}
          <code>money_without_currency</code>.
        </li>
        <li>
          <strong>Arrays:</strong> <code>first</code>, <code>last</code>,{" "}
          <code>size</code>, <code>sort</code>, <code>map</code>,{" "}
          <code>where</code>, <code>uniq</code>, <code>reverse</code>.
        </li>
        <li>
          <strong>Shopify-specific:</strong> <code>img_url</code>,{" "}
          <code>handleize</code>, <code>asset_url</code>,{" "}
          <code>link_to</code>, <code>weight_with_unit</code>.
        </li>
      </ul>

      <h3 className="mt-8 text-lg font-semibold">Try it</h3>
      <p>
        Below: the same string through several filter chains. Edit the template
        and watch each line.
      </p>

      <LiquidPlayground
        initialTemplate={`raw:        {{ title }}
upcase:     {{ title | upcase }}
truncate:   {{ title | truncate: 12 }}
slug:       {{ title | handleize }}
escape:     {{ tagline | escape }}
math:       {{ price | times: quantity | money }}
chain:      {{ tags | join: ", " | upcase }}`}
        initialContext={{
          title: "Vintage Linen Tee",
          tagline: '<em>Soft</em> & "breathable"',
          price: 4500,
          quantity: 3,
          tags: ["new", "summer", "linen"],
        }}
        height={240}
      />

      <Callout kind="warn">
        Filter arguments use a colon, and multiple arguments are
        comma-separated:
        <code className="ml-1">{`{{ "abcdef" | slice: 1, 3 }}`}</code>. Mistakes
        here are the #1 silent Liquid bug — most filters fail quietly, returning
        the input unchanged.
      </Callout>
    </>
  );
}
