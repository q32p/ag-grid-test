import { Form } from 'react-bootstrap';
import { useUnit } from 'effector-react';
import { ChangeEvent } from 'react';
import { LANGUAGES } from '@/consts';
import { translator, TAppLocaleLang } from '@/translation';

function handleChangeLanguage(e: ChangeEvent<HTMLSelectElement>) {
    translator.setLanguage(e.target.value as TAppLocaleLang);
}

export function LanguageSelector() {
    const language = useUnit(translator.$language);

    return (
        <Form.Select
            name='lang'
            size='sm'
            value={language}
            onChange={handleChangeLanguage}
        >
            {LANGUAGES.map((v) => {
                return (
                    <option key={v.id} value={v.id}>
                        {v.name}
                    </option>
                );
            })}
        </Form.Select>
    );
}
