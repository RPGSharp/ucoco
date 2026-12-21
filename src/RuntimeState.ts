/**
 * Ready callback; deferred bindings fire once as soon as the value is available.
 */
export type ReadyCallback<T> = (value: T) => void

// The Node constructor is injected at runtime; instanceof only needs a constructible target.
let Node: Function | undefined
let game: unknown
let gamePreparer: ReadyCallback<unknown> | undefined
let sys: unknown
let loader: unknown

const sysReadyCallbacks: Array<ReadyCallback<unknown>> = []
const loaderReadyCallbacks: Array<ReadyCallback<unknown>> = []
const gameReadyCallbacks: Array<ReadyCallback<unknown>> = []
const classes: Record<string, unknown> = {}
const classReadyCallbacks: Record<string, Array<ReadyCallback<unknown>>> = {}

/**
 * Registers a named class and wakes callbacks waiting for it.
 * @param Class name
 * @param Class constructor
 */
export function setClass(name: string, value: unknown): void {
    classes[name] = value
    const callbacks = classReadyCallbacks[name]
    if (callbacks) {
        delete classReadyCallbacks[name]
        callbacks.forEach((fn) => fn(value))
    }
}

/**
 * Runs a callback once a named class is ready; runs synchronously if already registered.
 * @param Class name
 * @param Callback
 */
export function onClassReady<T>(name: string, fn: ReadyCallback<T>): void {
    if (classes[name]) {
        fn(classes[name] as T)
    } else {
        if (!classReadyCallbacks[name]) classReadyCallbacks[name] = []
        classReadyCallbacks[name].push(fn as ReadyCallback<unknown>)
    }
}

/**
 * Returns a named class, or undefined when it has not been registered.
 * @param Class name
 * @returns Class constructor
 */
export function getClass<T = any>(name: string): T {
    return classes[name] as T
}

/**
 * Injects the game instance and wakes callbacks waiting for it.
 * @param Game instance
 */
export function setGame<T>(value: T): void {
    game = value
    if (gamePreparer) gamePreparer(game)
    gameReadyCallbacks.splice(0).forEach((fn) => fn(game))
}

/**
 * Sets the preparer invoked before ready callbacks receive the game.
 * @param Preparer callback
 */
export function setGamePreparer<T>(fn: ReadyCallback<T>): void {
    gamePreparer = fn as ReadyCallback<unknown>
}

/**
 * Returns the game instance.
 * @returns Game instance
 */
export function getGame<T = unknown>(): T {
    return game as T
}

/**
 * Injects the sys instance and wakes callbacks waiting for it.
 * @param Sys instance
 */
export function setSys<T>(value: T): void {
    sys = value
    sysReadyCallbacks.splice(0).forEach((fn) => fn(sys))
}

/**
 * Returns the sys instance.
 * @returns Sys instance
 */
export function getSys<T = any>(): T {
    return sys as T
}

/**
 * Runs a callback once sys is ready; runs synchronously if already available.
 * @param Callback
 */
export function onSysReady<T>(fn: ReadyCallback<T>): void {
    if (sys) fn(sys as T)
    else sysReadyCallbacks.push(fn as ReadyCallback<unknown>)
}

/**
 * Injects the loader instance and wakes callbacks waiting for it.
 * @param Loader instance
 */
export function setLoader<T>(value: T): void {
    loader = value
    loaderReadyCallbacks.splice(0).forEach((fn) => fn(loader))
}

/**
 * Runs a callback once loader is ready; runs synchronously if already available.
 * @param Callback
 */
export function onLoaderReady<T>(fn: ReadyCallback<T>): void {
    if (loader) fn(loader as T)
    else loaderReadyCallbacks.push(fn as ReadyCallback<unknown>)
}

/**
 * Runs a callback once game is ready; runs synchronously if already available.
 * @param Callback
 */
export function onGameReady<T>(fn: ReadyCallback<T>): void {
    if (game) fn(game as T)
    else gameReadyCallbacks.push(fn as ReadyCallback<unknown>)
}

/**
 * Injects the Node constructor used by instanceof checks.
 * @param Node constructor
 */
export function setNode(value: Function): void {
    Node = value
}

/**
 * Returns the Node constructor.
 * @returns Node constructor
 */
export function getNode(): Function | undefined {
    return Node
}

/**
 * Checks whether a value is a Node instance.
 * @param Value to test
 * @returns Whether the value is a Node
 */
export function isNode(value: unknown): boolean {
    return Node !== undefined && value instanceof Node
}

/**
 * Checks whether a value is a function.
 * @param Value to test
 * @returns Whether the value is a function
 */
export function isFunction(value: unknown): value is (...args: never[]) => unknown {
    return typeof value === 'function'
}

/**
 * Logs an error to the console when a condition is falsy.
 * @param Condition
 * @param Error message
 */
export function assert(cond: unknown, msg?: string, ...args: unknown[]): void {
    if (!cond) console.error(msg)
}
