export const invokeBase = (scope: any, path: string[], args?: any[], ctx?: any) => {
    const length = path.length;
    let i = 0;
    let context = null;
    while (scope && i < length) {
        context = scope;
        scope = scope[path[i++]];
    }
    if (i === length) {
        return scope.apply(ctx || context, args || []);
    }
};
export const invoke = (
    scope: any,
    path: string[] | string | number,
    args?: any[],
    ctx?: any
) => {
    return invokeBase(
        scope,
        Array.isArray(path) ? path : ('' + path).split('.'),
        args,
        ctx
    );
};
