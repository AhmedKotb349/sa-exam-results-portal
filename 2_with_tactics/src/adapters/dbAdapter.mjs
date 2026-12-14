// dbAdapter.mjs: the only door to the results database. Swap the fake for the real one here.
import { findBySeat, isDown, setDown } from './fakeDb.mjs';
export { findBySeat, setDown };
export const ping = () => (isDown() ? 'down' : 'up');
