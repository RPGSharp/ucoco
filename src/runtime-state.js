let Node
let game
let gamePreparer
let sys
let loader
const sysReadyCallbacks = []
const loaderReadyCallbacks = []
const gameReadyCallbacks = []
const classes = {}
const classReadyCallbacks = {}

export function setClass(name, value) {
  classes[name] = value
  const callbacks = classReadyCallbacks[name]
  if (callbacks) {
    delete classReadyCallbacks[name]
    callbacks.forEach((fn) => fn(value))
  }
}

export function onClassReady(name, fn) {
  if (classes[name]) {
    fn(classes[name])
  } else {
    if (!classReadyCallbacks[name]) classReadyCallbacks[name] = []
    classReadyCallbacks[name].push(fn)
  }
}

export function getClass(name) {
  return classes[name]
}

export function setGame(value) {
  game = value
  if (gamePreparer) gamePreparer(game)
  gameReadyCallbacks.splice(0).forEach((fn) => fn(game))
}

export function setGamePreparer(fn) {
  gamePreparer = fn
}

export function getGame() {
  return game
}

export function setSys(value) {
  sys = value
  sysReadyCallbacks.splice(0).forEach((fn) => fn(sys))
}

export function getSys() {
  return sys
}

export function onSysReady(fn) {
  if (sys) fn(sys)
  else sysReadyCallbacks.push(fn)
}

export function setLoader(value) {
  loader = value
  loaderReadyCallbacks.splice(0).forEach((fn) => fn(loader))
}

export function onLoaderReady(fn) {
  if (loader) fn(loader)
  else loaderReadyCallbacks.push(fn)
}

export function onGameReady(fn) {
  if (game) fn(game)
  else gameReadyCallbacks.push(fn)
}

export function setNode(value) {
  Node = value
}

export function getNode() {
  return Node
}

export function isNode(value) {
  return Node !== undefined && value instanceof Node
}

export function isFunction(value) {
  return typeof value === 'function'
}

export function assert(cond, msg) {
  if (!cond) console.error(msg)
}
