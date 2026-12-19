import { handle } from './cv.js';
import { report, Login } from './report.js';
import { Jobs } from './jobs.js';
import { Clients } from './clients.js';
export { Login, Jobs, Clients };
import { trial } from './trial.js';
export default {
  fetch: (req, env) => {
    const path = new URL(req.url).pathname;
    if (path === '/careers/report/trial') return trial(req, env);
    if (path === '/api/cv') return handle(req, env);
    if (path.startsWith('/careers/report') || path.startsWith('/careers/cv-maker')) return report(req, env);
    return new Response('Not found.', { status: 404 });
  },
};
