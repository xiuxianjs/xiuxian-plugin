import { ConsoleError, requirePanelSession } from 'alemonjs/panel';
import type { Context } from 'koa';

export enum Permission {
  // 系统管理权限
  SYSTEM_CONFIG = 'system:config', // 系统配置
  SYSTEM_TASKS = 'system:tasks', // 任务管理

  // 游戏数据权限
  GAME_USERS = 'game:users', // 游戏用户管理
  GAME_ASSOCIATIONS = 'game:associations', // 宗门管理
  GAME_NAJIE = 'game:najie', // 背包管理
  GAME_RANKINGS = 'game:rankings', // 排行榜管理
  GAME_CURRENCY = 'game:currency', // 货币管理
  GAME_DATA_QUERY = 'game:data-query', // 数据查询

  // 消息管理权限
  MESSAGE_MANAGE = 'message:manage', // 消息管理
  MUTE_MANAGE = 'mute:manage' // 禁言管理
}

export function validatePermission(ctx: Context, [permission]: [Permission]) {
  try {
    const session = requirePanelSession(ctx, permission);

    return Promise.resolve({ userId: session.id });
  } catch (error) {
    if (!(error instanceof ConsoleError)) { throw error; }
    ctx.status = error.status;
    ctx.body = { code: ctx.status, message: error.message, data: null };

    return Promise.resolve(false as const);
  }
}
