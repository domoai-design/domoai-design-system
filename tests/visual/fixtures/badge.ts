import type { Fixture } from "../types.ts";

// Badge：accent / neutral × md / sm × single / double + dot × md / sm = 10（Figma #726:8033）
export const fixture: Fixture = {
  slug: "badge",
  title: "Badge",
  figmaNode: "726:8033",
  baseline: "badge.png",
  width: 155,
  height: 169,
  background: "transparent",
  cells: [
    { nodeId: "726:8034", label: "accent / md / single", x: 20, y: 20, w: 24, h: 24, state: "default", props: { variant: "accent", size: "md", digits: "single" } },
    { nodeId: "726:8036", label: "accent / md / double", x: 64, y: 20, w: 27, h: 24, state: "default", props: { variant: "accent", size: "md", digits: "double" } },
    { nodeId: "1573:2994", label: "neutral / md / single", x: 20, y: 54, w: 24, h: 24, state: "default", props: { variant: "neutral", size: "md", digits: "single" } },
    { nodeId: "1573:2976", label: "neutral / md / double", x: 64, y: 54, w: 27, h: 24, state: "default", props: { variant: "neutral", size: "md", digits: "double" } },
    { nodeId: "1206:258", label: "accent / sm / single", x: 20, y: 101, w: 20, h: 20, state: "default", props: { variant: "accent", size: "sm", digits: "single" } },
    { nodeId: "1206:256", label: "accent / sm / double", x: 60, y: 101, w: 24, h: 20, state: "default", props: { variant: "accent", size: "sm", digits: "double" } },
    { nodeId: "1573:2998", label: "neutral / sm / single", x: 20, y: 129, w: 20, h: 20, state: "default", props: { variant: "neutral", size: "sm", digits: "single" } },
    { nodeId: "1573:2978", label: "neutral / sm / double", x: 60, y: 129, w: 24, h: 20, state: "default", props: { variant: "neutral", size: "sm", digits: "double" } },
    { nodeId: "1191:2755", label: "dot / md", x: 123, y: 20, w: 12, h: 12, state: "default", props: { variant: "dot", size: "md" } },
    { nodeId: "1206:268", label: "dot / sm", x: 125, y: 111, w: 8, h: 8, state: "default", props: { variant: "dot", size: "sm" } },
  ],
};
