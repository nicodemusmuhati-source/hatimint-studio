import { handle } from './cv.js';
import { report } from './report.js';
export default {
  fetch: (req, env) => {
    const path = new URL(req.url).pathname;
    if (path === '/api/cv') return handle(req, env);
    if (path.startsWith('/careers/report')) return report(req, env);
    return new Response('Not found.', { status: 404 });
  },
};
