export const wait = <A>(time = 0, params?: A) => new Promise<A>((resolve) => {
    setTimeout(resolve, time, params);
});
