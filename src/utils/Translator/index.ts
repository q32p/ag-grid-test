import { combine, createEvent, createStore } from "effector";
import { useUnit } from "effector-react";
import type {
    TTranslatorFnMaps,
    TTranslatorOptions,
    TTranslatorResource,
    TTranslatorResources,
    TTranslatorTemplateMap,
    TTranslatorTemplateMaps,
    TTranslatorValueFn,
} from "./types";
import { templateProvider } from "./templateProvider";


export class Translator<
    Lang extends string | 'en' = string,
    Key extends string = string,
>{
    static DEFAULT_LANGUAGE = 'en';

    setLanguage = createEvent<Lang>();
    setResources = createEvent<Partial<TTranslatorResources<Lang, Key>>>();

    useTranslate() {
        return useUnit(this.$translate);
    }

    translate(key: Key, scope?: any, defaultValue?: string) {
        return this.$translate.getState()(key, scope, defaultValue);
    }

    $language = createStore<Lang>((window.navigator?.language as any) || Translator.DEFAULT_LANGUAGE);
    private $templateMaps = createStore<TTranslatorTemplateMaps<Lang, Key>>({} as TTranslatorTemplateMaps<Lang, Key>);
    private $translateFns = this.$templateMaps.map((templateMaps) => {
        const translateFns: Partial<TTranslatorFnMaps<Lang, Key>> = {};
        for (const lang in templateMaps) {
            translateFns[lang] = Translator.aggregateTemplateMap(
                templateMaps[lang],
                lang === Translator.DEFAULT_LANGUAGE
                    ? null
                    : templateMaps[Translator.DEFAULT_LANGUAGE as Lang]
            );
        }
        return translateFns;
    });
    private $translate = combine(this.$language, this.$translateFns)
        .map(([
            lang,
            translateFns
        ]) => translateFns[lang] || translateFns[Translator.DEFAULT_LANGUAGE as Lang] || Translator.defaultTranslate);

    private static aggregateTemplateMap<K extends string>(
        templateMap: TTranslatorTemplateMap<K>,
        defaultTemplateMap?: TTranslatorTemplateMap<K> | null,
    ) {
        return (key: K, scope?: any, defaultValue?: string) => {
            return (templateMap[key] || defaultTemplateMap?.[key])?.(scope) || defaultValue || key;
        };
    }

    private static defaultTranslate<K extends string>(key: K): K {
        return key;
    }

    constructor(options?: TTranslatorOptions<Lang>) {
        this.$language.on(this.setLanguage, (_, lang) => lang);
        this.$templateMaps.on(this.setResources, (state, nextRes) => {
            const next = {...state};
            for (const lang in nextRes) {
                next[lang] = {
                    ...(state[lang] || {}),
                    ...Translator.templatesProvider(nextRes[lang] as TTranslatorResource<K>),
                };
            }
            return next;
        });

        this.setResources(options?.resources || {});
    }

    private static templatesProvider<K extends string = string>(
        resource: TTranslatorResource<K>
    ): TTranslatorTemplateMap<K> {
        const transactions = {} as TTranslatorTemplateMap<K>;
        for (const key in resource) {
            const templateValue = resource[key];
            transactions[key] = typeof templateValue === 'function'
                ? templateValue as TTranslatorValueFn
                : templateProvider(templateValue);
        }
        return transactions;
    }
}

