import { Translator } from "@/utils/Translator";
import * as en from "./resources/en";
import * as ru from "./resources/ru";
import { TAppLocaleKey, TAppLocaleLang } from "./types";

export const translator = new Translator<TAppLocaleLang, TAppLocaleKey>({
    resources: {
        en: en.locale,
        ru: ru.locale,
    },
});
export const useTranslate = translator.useTranslate.bind(translator);

export * from './types';
