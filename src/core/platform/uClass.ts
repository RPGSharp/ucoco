import { getGame, isNode } from '../../RuntimeState.js'

/**
 * Indexable property dictionary used by legacy class definitions.
 */
export type ClassProps = Record<string, any>

/**
 * Class prototype preserving legacy getter/setter registries and instance IDs.
 */
export interface ClassPrototype {
    constructor?: ClassConstructor
    __pid?: number
    __getters__?: Record<string, string>
    __setters__?: Record<string, string>
    [key: string]: any
}

/**
 * Class constructor supporting new, extend and implement.
 */
export interface ClassConstructor {
    new (...args: any[]): any
    (...args: any[]): any
    extend: (...props: ClassProps[]) => ClassConstructor
    implement: (prop: ClassProps) => void
    prototype: ClassPrototype
    __getters__?: Record<string, string>
    __setters__?: Record<string, string>
    [key: string]: any
}

/**
 * Configures getters/setters on a prototype and records method-to-property mappings.
 * @param value - Target prototype
 * @param value - Property name
 * @param value - Getter function
 * @param value - Setter function
 * @param value - Getter method name
 * @param value - Setter method name
 */
export let defineGetterSetter!: (
    proto: any,
    prop: string,
    getter?: (...args: any[]) => any,
    setter?: (...args: any[]) => any,
    getterName?: string,
    setterName?: string,
) => void

/**
 * Copies an object and its enumerable properties while preserving the prototype chain.
 * @param value - Source object
 * @returns New object
 */
export let clone!: <T>(obj: T) => T

/**
 * Injects properties from one prototype into another.
 * @param value - Source prototype
 * @param value - Target prototype
 */
export let inject!: (srcPrototype: ClassProps, destPrototype: ClassProps) => void

/**
 * Base Class; create subclasses with `Class.extend()`.
 */
export let Class!: ClassConstructor

type Getter = (...args: any[]) => any

defineGetterSetter = function (proto: any, prop: string, getter?: Getter, setter?: Getter, getterName?: string, setterName?: string): void {
    if (proto.__defineGetter__) {
        if (getter) proto.__defineGetter__(prop, getter)
        if (setter) proto.__defineSetter__(prop, setter)
    } else if (Object.defineProperty) {
        const desc: PropertyDescriptor = { enumerable: false, configurable: true }
        if (getter) desc.get = getter
        if (setter) desc.set = setter
        Object.defineProperty(proto, prop, desc)
    } else {
        throw new Error('browser does not support getters')
    }

    if (!getterName && !setterName) {
        // Resolve getter/setter method names so extend can override same-named properties.
        const hasGetter = getter != null
        const hasSetter = setter != undefined
        const props = Object.getOwnPropertyNames(proto)
        for (let i = 0; i < props.length; i++) {
            const name = props[i]
            if ((proto.__lookupGetter__ ? proto.__lookupGetter__(name)
                : Object.getOwnPropertyDescriptor(proto, name))
                || typeof proto[name] !== 'function') {
                continue
            }
            const func = proto[name]
            if (hasGetter && func === getter) {
                getterName = name
                if (!hasSetter || setterName) break
            }
            if (hasSetter && func === setter) {
                setterName = name
                if (!hasGetter || getterName) break
            }
        }
    }

    const ctor = proto.constructor as ClassConstructor | undefined
    if (ctor) {
        if (getterName) {
            if (!ctor.__getters__) ctor.__getters__ = {}
            ctor.__getters__[getterName] = prop
        }
        if (setterName) {
            if (!ctor.__setters__) ctor.__setters__ = {}
            ctor.__setters__[setterName] = prop
        }
    }
}

clone = function <T>(obj: T): T {
    var newObj = (obj && (obj as any).constructor) ? new (obj as any).constructor() : {}

    for (var key in obj) {
        var copy = (obj as any)[key]
        // typeof null is also "object", so an explicit null check is required.
        if (((typeof copy) === 'object') && copy && !isNode(copy) && !(copy instanceof HTMLElement)) {
            newObj[key] = clone(copy)
        } else {
            newObj[key] = copy
        }
    }
    return newObj as T
}

inject = function (srcPrototype: ClassProps, destPrototype: ClassProps): void {
    for (var key in srcPrototype)
        destPrototype[key] = srcPrototype[key]
}

class ClassManager {
    private id = (0 | (Math.random() * 998))
    private instanceId = (0 | (Math.random() * 998))

    getNewID(): number {
        return this.id++
    }

    getNewInstanceId(): number {
        return this.instanceId++
    }
}
const classManager = new ClassManager();

// Managed JavaScript inheritance: constructor factory without eval.
(function () {
    const fnTest = /\b_super\b/

    function createClassConstructor(className: string | null): ClassConstructor {
        const ctor = function (this: ClassPrototype, arg0?: any, arg1?: any, arg2?: any, arg3?: any, arg4?: any): void {
            this.__instanceId = classManager.getNewInstanceId()
            if (this.ctor) {
                switch (arguments.length) {
                    case 0: this.ctor(); break
                    case 1: this.ctor(arg0); break
                    case 2: this.ctor(arg0, arg1); break
                    case 3: this.ctor(arg0, arg1, arg2); break
                    case 4: this.ctor(arg0, arg1, arg2, arg3); break
                    case 5: this.ctor(arg0, arg1, arg2, arg3, arg4); break
                    default: this.ctor.apply(this, arguments)
                }
            }
        }
        if (className) {
            try {
                Object.defineProperty(ctor, 'name', { value: className, configurable: true })
            } catch (e) {
                // Some engines disallow overriding Function#name; keep the default.
            }
        }
        return ctor as unknown as ClassConstructor
    }

    Class = function (this: ClassPrototype): void { } as unknown as ClassConstructor

    /**
     * Creates a subclass inheriting from the current Class.
     * @param value - Prototype properties
     * @returns Subclass constructor
     */
    Class.extend = function (this: ClassConstructor, ...propList: ClassProps[]): ClassConstructor {
        const _super = this.prototype
        const extend = this.extend

        // Create a base instance only, without running constructor logic.
        const prototype = Object.create(_super) as ClassPrototype

        // Make function properties non-enumerable so for...in does not treat them as plain properties.
        const desc: PropertyDescriptor = { writable: true, enumerable: false, configurable: true }

        // Use _uClass internally to avoid shadowing the exported Class.
        let _uClass: ClassConstructor
        const game = getGame<{ config?: Record<string, unknown>, CONFIG_KEY: { exposeClassName: string } } | undefined>()
        const exposeClassName = game && game.config && game.config[game.CONFIG_KEY.exposeClassName]
        _uClass = createClassConstructor(exposeClassName ? (propList[0]._className as string) : null)

        desc.value = classManager.getNewID()
        Object.defineProperty(prototype, '__pid', desc)

        _uClass.prototype = prototype

        desc.value = _uClass
        Object.defineProperty(prototype, 'constructor', desc)

        if (this.__getters__) _uClass.__getters__ = clone(this.__getters__)
        if (this.__setters__) _uClass.__setters__ = clone(this.__setters__)

        for (let idx = 0, li = propList.length; idx < li; ++idx) {
            const prop = propList[idx]
            for (const name in prop) {
                const isFunc = typeof prop[name] === 'function'
                const override = typeof _super[name] === 'function'
                const hasSuperCall = fnTest.test(prop[name])

                if (isFunc && override && hasSuperCall) {
                    desc.value = (function (methodName: string, fn: Getter) {
                        return function (this: ClassPrototype): any {
                            const tmp = this._super
                            this._super = _super[methodName]
                            const ret = fn.apply(this, Array.prototype.slice.call(arguments))
                            this._super = tmp
                            return ret
                        }
                    })(name, prop[name])
                    Object.defineProperty(prototype, name, desc)
                } else if (isFunc) {
                    desc.value = prop[name]
                    Object.defineProperty(prototype, name, desc)
                } else {
                    prototype[name] = prop[name]
                }

                if (isFunc) {
                    // Override an already-registered getter/setter.
                    let getter: string | undefined
                    let setter: string | undefined
                    let propertyName: string
                    if (this.__getters__ && this.__getters__[name]) {
                        propertyName = this.__getters__[name]
                        for (const i in this.__setters__ ?? {}) {
                            if (this.__setters__![i] === propertyName) {
                                setter = i
                                break
                            }
                        }
                        defineGetterSetter(prototype, propertyName, prop[name], (setter ? prop[setter] : prototype[setter as string]) as Getter | undefined, name, setter)
                    }
                    if (this.__setters__ && this.__setters__[name]) {
                        propertyName = this.__setters__[name]
                        for (const i in this.__getters__ ?? {}) {
                            if (this.__getters__![i] === propertyName) {
                                getter = i
                                break
                            }
                        }
                        defineGetterSetter(prototype, propertyName, (getter ? prop[getter] : prototype[getter as string]) as Getter | undefined, prop[name], getter, name)
                    }
                }
            }
        }

        _uClass.extend = extend

        _uClass.implement = function (prop: ClassProps): void {
            for (const name in prop) {
                prototype[name] = prop[name]
            }
        }
        return _uClass
    }
})()
