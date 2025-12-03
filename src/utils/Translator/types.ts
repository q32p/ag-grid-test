import type { TTemplate } from "./templateProvider";
export type TTranslatorValueFn = (scope?: any) => string;
export type TTranslatorResource<K extends string = string> = Record<K, string | TTranslatorValueFn>;
export type TTranslatorResources<
    Lang extends string = string,
    Key extends string = string
> = Record<Lang, TTranslatorResource<Key>>;
export type TTranslatorFn<Key extends string = string> = (key: Key, scope?: any, defaultValue?: string) => string;
export type TTranslatorTemplateMap<Key extends string = string> = Record<Key, TTemplate>;
export type TTranslatorTemplateMaps<
    Lang extends string = string,
    Key extends string = string
> = Record<Lang, TTranslatorTemplateMap<Key>>;
export type TTranslatorFnMaps<
    Lang extends string = string,
    Key extends string = string
> = Record<Lang, TTranslatorFn<Key>>;
export type TTranslatorOptions<
    Lang extends string = string,
    Key extends string = string
> = {
    resources?: TTranslatorResources<Lang, Key>,
};
