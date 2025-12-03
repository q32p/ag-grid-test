import { TDataState } from "@/types/data.types";
import {
    type Effect,
    createStore
} from "effector";

export function effectToStore<P = any, R = any, E = Error>(effect: Effect<P, R, E>, initial: R) {
    const $state = createStore<TDataState<R>>([initial, false]);
    $state.on(effect.pending, ([data, inited], pending) => [data, inited || pending]);
    $state.on(effect.doneData, (_, data) => [data, true]);
    return $state;
};
