"use client";

import { Accordion, AccordionItem } from "@domoai/ui";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const FAQ = [
  { id: "modes", q: "What are Fast Mode and Relax Mode?", a: "Fast Mode uses credits and runs first. Relax Mode doesn't use credits — it just takes longer." },
  { id: "relax", q: "What’s unlimited relax generation?", a: "On Standard, Pro and Team plans you can generate in Relax Mode on supported models without spending credits." },
  { id: "promo", q: "How to use your promo code?", a: "Enter the code in the promotion code field at checkout before you pay." },
];

/** Accordion 调参面板：Figma FAQ 只有一种样式，可调的只有 allowsMultipleExpanded（同时展开多项）。 */
function AccordionPlayground() {
  return (
    <Playground
      defaults={{ allowsMultipleExpanded: false }}
      controls={[{ prop: "allowsMultipleExpanded", type: "switch" }]}
      code={(v) =>
        `import { Accordion, AccordionItem } from "@domoai/ui";\n\n<Accordion${v.allowsMultipleExpanded ? " allowsMultipleExpanded" : ""} defaultExpandedKeys={["modes"]}>\n${FAQ.map((f) => `  <AccordionItem id="${f.id}" title="${f.q}">\n    ${f.a}\n  </AccordionItem>`).join("\n")}\n</Accordion>`
      }
    >
      {(v) => (
        <div className="w-full max-w-[720px]">
          <Accordion key={String(v.allowsMultipleExpanded)} allowsMultipleExpanded={v.allowsMultipleExpanded} defaultExpandedKeys={["modes"]}>
            {FAQ.map((f) => (
              <AccordionItem key={f.id} id={f.id} title={f.q}>
                {f.a}
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}
    </Playground>
  );
}

export const accordionDocs: ComponentDocs = {
  compare: [],
  preview: () => (
    <div className="w-80">
      <Accordion>
        <AccordionItem id="a" title="Is DomoAI free to use?">
          Yes — new accounts get free credits to try every feature.
        </AccordionItem>
      </Accordion>
    </div>
  ),
  playground: AccordionPlayground,
  examples: [
    {
      id: "faq",
      title: "FAQ",
      description: "默认一次只展开一项；allowsMultipleExpanded 允许同时展开多项。",
      code: `<Accordion>\n  <AccordionItem id="modes" title="What are Fast Mode and Relax Mode?">…</AccordionItem>\n  …\n</Accordion>`,
      render: () => (
        <div className="w-full max-w-[720px]">
          <Accordion defaultExpandedKeys={["modes"]}>
            {FAQ.map((f) => (
              <AccordionItem key={f.id} id={f.id} title={f.q}>
                {f.a}
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      ),
    },
  ],
};
