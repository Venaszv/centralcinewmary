// Usa o banco do próprio Netlify. A tabela é criada por netlify/database/migrations.
import { getDatabase } from '@netlify/database';
import { dados } from '../../lib/dados.js';
import { adaptar } from '../../lib/netlify.js';

export default adaptar(dados(() => getDatabase().sql));
export const config = { path: '/api/dados' };
