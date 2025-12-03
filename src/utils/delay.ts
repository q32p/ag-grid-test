export function delay(
    fn: (...args: any[]) => void,
    timeout = 0,
    args?: any[],
    ctx?: any,
) {
    const id = setTimeout(() => {
        fn.apply(ctx, args || []);
    }, timeout);
    return () => {
        clearTimeout(id);
    };
}
