import bodyParser from "koa-bodyparser";

// src/route/api/_middleware.ts
const bodyMiddleware = bodyParser();

export { bodyMiddleware as default };