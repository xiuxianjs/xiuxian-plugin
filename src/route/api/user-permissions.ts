import { requirePanelSession } from 'alemonjs/panel';
import type { Context } from 'koa';
import { Permission } from '../core/auth';

export function GET(ctx: Context) {
  const session = requirePanelSession(ctx);

  ctx.body = { code: 200, data: { permissions: session.administrator ? Object.values(Permission) : session.actions } };
}
