import { Form } from 'react-bootstrap';
import { useUnit } from 'effector-react';
import { ChangeEvent } from 'react';
import { $userColorScheme, setUserColorScheme, TColorScheme } from '@/stores/colorScheme';
import { USER_COLOR_SCHEMES } from '@/stores/colorScheme/consts';

function handleChangeUserColorScheme(e: ChangeEvent<HTMLSelectElement>) {
    setUserColorScheme(e.target.value as TColorScheme);
}

export function UserColorSchemeSelector() {
    const userColorScheme = useUnit($userColorScheme);

    return (
        <Form.Select
            name='userColorScheme'
            size='sm'
            value={userColorScheme}
            onChange={handleChangeUserColorScheme}
        >
            {USER_COLOR_SCHEMES.map((colorScheme) => {
                return (
                    <option key={colorScheme} value={colorScheme}>
                        {colorScheme}
                    </option>
                );
            })}
        </Form.Select>
    );
}
