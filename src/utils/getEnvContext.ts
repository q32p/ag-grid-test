export function getSelf() {
    try {
        return self;
    } catch(e){}
}
export function getWindow() {
    try {
        return window;
    } catch(e){}
}
export function getGlobal() {
    try {
        return global;
    } catch(e){}
}
export function getEnvContext() {
    return ENV_CONTEXT || (ENV_CONTEXT = getWindow() || getSelf() || getGlobal());
}
let ENV_CONTEXT: any;
