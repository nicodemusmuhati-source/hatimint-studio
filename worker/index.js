import { handle } from './cv.js';
export default {
  fetch: (req, env) => new URL(req.url).pathname === '/api/cv' ? handle(req, env) : new Response('Not found.', { status: 404 }),
};
