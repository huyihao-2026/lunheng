import type { ConceptSeed } from "../types";
import { politicsNew } from "./politics";
import { logicNew } from "./logic";
import { economicsNew } from "./economics";
import { psychologyNew } from "./psychology";
import { englishNew } from "./english";
import { linguisticsNew } from "./linguistics";
import { sociologyNew } from "./sociology";

/** V4 扩充概念：232 条，全部为人工编排、带来源。 */
export const additionalConcepts: ConceptSeed[] = [
  ...politicsNew,
  ...logicNew,
  ...economicsNew,
  ...psychologyNew,
  ...englishNew,
  ...linguisticsNew,
  ...sociologyNew,
];
