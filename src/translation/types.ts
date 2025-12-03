import { TTranslatorResource } from "@/utils/Translator/types";

export type TAppLocaleLang = 'en' | 'ru';
export type TAppLocaleKey =
    // Title
    'Stats'

    // METRIC_LABELS
    | 'Cost'
    | 'Orders'
    | 'Returns'
    | 'Revenue'
    | 'Buyouts'

    // METADATA_LABELS
    | 'Supplier'
    | 'Brand'
    | 'Type'
    | 'Article'

    | 'Sum'
    | 'Average'
    | 'group'
    | 'rowCount'
    | 'updatingProgress';

export type TAppLocale = TTranslatorResource<TAppLocaleKey>;
