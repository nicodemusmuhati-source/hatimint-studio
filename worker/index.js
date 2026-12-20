import { handle } from './cv.js';
import { report, Login } from './report.js';
import { enquiry } from './enquiry.js';
import { Jobs } from './jobs.js';
import { Clients } from './clients.js';
import { Counts, count } from './count.js';
import { Asks, answers } from './asks.js';
import { Books } from './books.js';
export { Login, Jobs, Clients, Counts, Asks, Books };
export default {
  fetch: (req, env, ctx) => {
    const url = new URL(req.url), path = url.pathname;
    if (path === '/api/cv') return handle(req, env, ctx);
    if (path === '/api/studio') return enquiry(req, env, ctx);
    if (path.startsWith('/api/answers/')) return answers(req, env, url, ctx);
    if (path === '/careers/ats-checker/count') return count(req, env);
    if (path.startsWith('/careers/report') || path.startsWith('/careers/cv-maker')) return report(req, env);
    return new Response('Not found.', { status: 404 });
  },
};
