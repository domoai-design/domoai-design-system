"use client";

import { FormField, Input, Radio, RadioGroup, TextArea } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// 与 Figma 示例文字保持一致（含原拼写 "cotent"）
const INPUT_PLACEHOLDER = "Enter your cotent";
const TEXTAREA_PLACEHOLDER = "Describe your video, accurate prompt could make generation result better.";

/** Form：标签 "Label" + Input / TextArea（80px，只有缩放手柄）/ 5 个未选中的 "Radio"。 */
export function Render({ cell }: { cell: Cell }) {
  const { type, orientation } = cell.props as { type: "input" | "textarea" | "radio"; orientation: "vertical" | "horizontal" };
  return (
    <FormField label="Label" orientation={orientation} className="w-full">
      {type === "input" ? <Input placeholder={INPUT_PLACEHOLDER} /> : null}
      {type === "textarea" ? <TextArea isFilled height={80} isResizable placeholder={TEXTAREA_PLACEHOLDER} /> : null}
      {type === "radio" ? (
        <RadioGroup value={null}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Radio key={i} value={`radio-${i}`}>
              Radio
            </Radio>
          ))}
        </RadioGroup>
      ) : null}
    </FormField>
  );
}
