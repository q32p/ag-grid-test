import { effectToStore } from "@/utils/effectToStore";
import {
    effectGetDaysRange,
    effectGetStatsTotal
} from "./effects";

export const $daysRangeState = effectToStore(effectGetDaysRange, 0);
export const $statsTotalState = effectToStore(effectGetStatsTotal, 0);


export * from "./effects";
