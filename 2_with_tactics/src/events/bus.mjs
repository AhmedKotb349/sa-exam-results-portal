// bus.mjs: a tiny in-process event bus (publish-subscribe view). No broker, no cloud.
import { EventEmitter } from 'node:events';
const bus = new EventEmitter();
export const publish = (topic, data) => bus.emit(topic, data);
export const subscribe = (topic, fn) => bus.on(topic, fn);
