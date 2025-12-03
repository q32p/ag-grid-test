export const getBase = (scope: any, path: string[]) => {
    const length = path.length;
    let i = 0;
    while (scope && i < length) scope = scope[path[i++]];
    if (i === length) {
        return scope;
    }
};
export const get = (scope: any, path: string[] | string | number) => {
    return getBase(scope, Array.isArray(path) ? path : ('' + path).split('.'));
};
