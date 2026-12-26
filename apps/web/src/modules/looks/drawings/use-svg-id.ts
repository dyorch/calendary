import { useId } from "react";

/** Unique id that is safe inside `url(#…)`. */
export const useSvgId = () => `svg-${useId().replace(/[^\w-]/g, "")}`;
