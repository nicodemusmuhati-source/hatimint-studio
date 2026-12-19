import { handle } from './cv.js';
import { report, Login } from './report.js';
import { test } from './ai.js';
export { Login };
export default {
  fetch: (req, env) => {
    const path = new URL(req.url).pathname;
    if (path === '/api/cv') return handle(req, env);
    if (path === '/careers/cv-maker/ai-test') return test(req, env);
    if (path.startsWith('/careers/report') || path.startsWith('/careers/cv-maker')) return report(req, env);
    return new Response('Not found.', { status: 404 });
  },
};
