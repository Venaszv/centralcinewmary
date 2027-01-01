import handler from '../../api/ia.js';
import { adaptar } from '../../lib/netlify.js';

export default adaptar(handler);
export const config = { path: '/api/ia' };
