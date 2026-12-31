import Router from 'koa-router';
import { ConsoleError, registerPanelRoutes, requirePanelSession } from 'alemonjs/panel';
import { Permission } from './core/auth';
import parseBody from './api/_middleware';
import * as associations from './api/associations';
import * as config from './api/config';
import * as currencyConfig from './api/currency/config';
import * as currencyConsume from './api/currency/consume';
import * as currencyIndex from './api/currency/index';
import * as currencyRecharge from './api/currency/recharge';
import * as currencyRecords from './api/currency/records';
import * as currencyStats from './api/currency/stats';
import * as currencyUsers from './api/currency/users';
import * as dataList from './api/data-list';
import * as gameUsersUpdate from './api/game-users-update';
import * as gameUsers from './api/game-users';
import * as messageStats from './api/message-stats';
import * as messages from './api/messages';
import * as muteList from './api/mute-list';
import * as muteLogs from './api/mute-logs';
import * as najie from './api/najie';
import * as rankings from './api/rankings';
import * as taskConfig from './api/task-config';
import * as userPermissions from './api/user-permissions';

export const koaRouter = new Router();
const routes = [
  ['GET', '/api/associations', Permission.GAME_ASSOCIATIONS, associations.GET],
  ['POST', '/api/associations', Permission.GAME_ASSOCIATIONS, associations.POST],
  ['PUT', '/api/associations', Permission.GAME_ASSOCIATIONS, associations.PUT],
  ['GET', '/api/config', Permission.SYSTEM_CONFIG, config.GET],
  ['POST', '/api/config', Permission.SYSTEM_CONFIG, config.POST],
  ['GET', '/api/currency/config', Permission.GAME_CURRENCY, currencyConfig.GET],
  ['PUT', '/api/currency/consume', Permission.GAME_CURRENCY, currencyConsume.PUT],
  ['GET', '/api/currency', Permission.GAME_CURRENCY, currencyIndex.GET],
  ['POST', '/api/currency/recharge', Permission.GAME_CURRENCY, currencyRecharge.POST],
  ['GET', '/api/currency/records', Permission.GAME_CURRENCY, currencyRecords.GET],
  ['GET', '/api/currency/stats', Permission.GAME_CURRENCY, currencyStats.GET],
  ['GET', '/api/currency/users', Permission.GAME_CURRENCY, currencyUsers.GET],
  ['GET', '/api/data-list', Permission.GAME_DATA_QUERY, dataList.GET],
  ['PUT', '/api/data-list', Permission.GAME_DATA_QUERY, dataList.PUT],
  ['PATCH', '/api/data-list', Permission.GAME_DATA_QUERY, dataList.PATCH],
  ['PUT', '/api/game-users-update', Permission.GAME_USERS, gameUsersUpdate.PUT],
  ['GET', '/api/game-users', Permission.GAME_USERS, gameUsers.GET],
  ['POST', '/api/game-users', Permission.GAME_USERS, gameUsers.POST],
  ['PUT', '/api/game-users', Permission.GAME_USERS, gameUsers.PUT],
  ['GET', '/api/message-stats', Permission.MESSAGE_MANAGE, messageStats.GET],
  ['POST', '/api/message-stats', Permission.MESSAGE_MANAGE, messageStats.POST],
  ['GET', '/api/messages', Permission.MESSAGE_MANAGE, messages.GET],
  ['POST', '/api/messages', Permission.MESSAGE_MANAGE, messages.POST],
  ['PUT', '/api/messages', Permission.MESSAGE_MANAGE, messages.PUT],
  ['DELETE', '/api/messages', Permission.MESSAGE_MANAGE, messages.DELETE],
  ['GET', '/api/mute-list', Permission.MUTE_MANAGE, muteList.GET],
  ['POST', '/api/mute-list', Permission.MUTE_MANAGE, muteList.POST],
  ['DELETE', '/api/mute-list', Permission.MUTE_MANAGE, muteList.DELETE],
  ['PUT', '/api/mute-list', Permission.MUTE_MANAGE, muteList.PUT],
  ['GET', '/api/mute-logs', Permission.MUTE_MANAGE, muteLogs.GET],
  ['DELETE', '/api/mute-logs', Permission.MUTE_MANAGE, muteLogs.DELETE],
  ['GET', '/api/najie', Permission.GAME_NAJIE, najie.GET],
  ['POST', '/api/najie', Permission.GAME_NAJIE, najie.POST],
  ['PUT', '/api/najie', Permission.GAME_NAJIE, najie.PUT],
  ['GET', '/api/rankings', Permission.GAME_RANKINGS, rankings.GET],
  ['POST', '/api/rankings', Permission.GAME_RANKINGS, rankings.POST],
  ['PUT', '/api/rankings', Permission.GAME_RANKINGS, rankings.PUT],
  ['GET', '/api/task-config', Permission.SYSTEM_TASKS, taskConfig.GET],
  ['POST', '/api/task-config', Permission.SYSTEM_TASKS, taskConfig.POST],
  ['PATCH', '/api/task-config', Permission.SYSTEM_TASKS, taskConfig.PATCH],
  ['PUT', '/api/task-config', Permission.SYSTEM_TASKS, taskConfig.PUT],
  ['GET', '/api/user-permissions', 'read', userPermissions.GET]
] as const;

for (const [method, path, action, handle] of routes) {
  koaRouter.register(
    path,
    [method],
    [
      async (ctx, next) => {
        try {
          requirePanelSession(ctx, action);
        } catch (error) {
          if (!(error instanceof ConsoleError)) { throw error; }
          ctx.status = error.status;
          ctx.body = { code: ctx.status, message: error.message };

          return;
        }
        await next();
      },
      parseBody,
      handle
    ]
  );
}
registerPanelRoutes(koaRouter, Object.fromEntries(routes.map(([method, path, action]) => [method + ' ' + path, action])), {
  [Permission.SYSTEM_CONFIG]: { label: '系统配置' },
  [Permission.SYSTEM_TASKS]: { label: '任务管理' },
  [Permission.GAME_USERS]: { label: '游戏用户管理' },
  [Permission.GAME_ASSOCIATIONS]: { label: '宗门管理' },
  [Permission.GAME_NAJIE]: { label: '背包管理' },
  [Permission.GAME_RANKINGS]: { label: '排行榜管理' },
  [Permission.GAME_CURRENCY]: { label: '货币管理' },
  [Permission.GAME_DATA_QUERY]: { label: '数据查询' },
  [Permission.MESSAGE_MANAGE]: { label: '消息管理' },
  [Permission.MUTE_MANAGE]: { label: '禁言管理' }
});
