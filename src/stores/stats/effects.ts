import { AGGREGATED_STATS_API } from "@/api/AggregatedStats";
import { createEffect } from "effector";

export const effectGetDaysRange = createEffect(() => {
    return AGGREGATED_STATS_API.getDaysRange();
});

export const effectGetStatsTotal = createEffect(() => {
    return AGGREGATED_STATS_API.getStatsCount();
});
