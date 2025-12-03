import { createEvent } from "effector";
import { TColorScheme } from "./types";

const MEDIA_QUERY_COLOR_SCHEME = window.matchMedia('(prefers-color-scheme: dark)');
export const DEFAULT_COLOR_SCHEME = getBrowserColorScheme();

export function getBrowserColorScheme() {
    return MEDIA_QUERY_COLOR_SCHEME.matches ? 'dark' : 'light';
}

export const setBrowserColorScheme = createEvent<TColorScheme>();
export const setUserColorScheme = createEvent<TColorScheme>();

MEDIA_QUERY_COLOR_SCHEME.addEventListener('change', () => {
    setBrowserColorScheme(getBrowserColorScheme());
});

