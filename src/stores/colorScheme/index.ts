import { createStore, combine } from "effector";
import { TColorScheme } from "./types";
import {
    setBrowserColorScheme,
    setUserColorScheme,
    DEFAULT_COLOR_SCHEME,
} from "./events";
import { USER_COLOR_SCHEMES } from "./consts";

export const $browserColorScheme = createStore(DEFAULT_COLOR_SCHEME);
export const $userColorScheme = createStore<TColorScheme>('default');
export const $colorScheme = combine($browserColorScheme, $userColorScheme)
    .map(([browserColorScheme, userColorScheme]) => {
        return userColorScheme === 'default' || !USER_COLOR_SCHEMES.includes(userColorScheme)
            ? browserColorScheme
            : userColorScheme;
    });


$browserColorScheme.on(setBrowserColorScheme, (_, v) => v);
$userColorScheme.on(setUserColorScheme, (_, v) => v);

$colorScheme.watch(((
    html: HTMLHtmlElement,
    colorScheme: TColorScheme,
) => {
    html.setAttribute('data-color-scheme', colorScheme);
}).bind(null, document.getElementsByTagName('html')[0]));

export * from "./types";
export * from "./events";
export * from "./consts";
