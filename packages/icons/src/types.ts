import type { SVGProps } from "react";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  /** 图标尺寸（px），默认 24。Figma 中按钮内图标为 14 / 16 / 18 / 20 / 22。 */
  size?: number | string;
  /** 无障碍标题；不传时图标视为装饰性（aria-hidden）。 */
  title?: string;
}
