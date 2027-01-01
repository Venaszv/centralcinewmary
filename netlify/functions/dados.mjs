import handler from '../../api/dados.js';
import { adaptar } from '../../lib/netlify.js';

export default adaptar(handler);
export const config = { path: '/api/dados' };
