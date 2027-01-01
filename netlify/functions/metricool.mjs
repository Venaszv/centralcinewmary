import handler from '../../api/metricool.js';
import { adaptar } from '../../lib/netlify.js';

export default adaptar(handler);
export const config = { path: '/api/metricool' };
