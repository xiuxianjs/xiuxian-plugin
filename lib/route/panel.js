import { Permission } from "./core/auth.js";
import bodyMiddleware from "./api/_middleware.js";
import { GET, POST, PUT } from "./api/associations.js";
import { GET as GET$1, POST as POST$1 } from "./api/config.js";
import { GET as GET$2 } from "./api/currency/config.js";
import { PUT as PUT$1 } from "./api/currency/consume.js";
import { GET as GET$3 } from "./api/currency/index.js";
import { POST as POST$2 } from "./api/currency/recharge.js";
import { GET as GET$4 } from "./api/currency/records.js";
import { GET as GET$5 } from "./api/currency/stats.js";
import { GET as GET$6 } from "./api/currency/users.js";
import { GET as GET$7, PATCH, PUT as PUT$2 } from "./api/data-list.js";
import { PUT as PUT$3 } from "./api/game-users-update.js";
import { GET as GET$8, POST as POST$3, PUT as PUT$4 } from "./api/game-users.js";
import { GET as GET$9, POST as POST$4 } from "./api/message-stats.js";
import { DELETE, GET as GET$10, POST as POST$5, PUT as PUT$5 } from "./api/messages.js";
import { DELETE as DELETE$1, GET as GET$11, POST as POST$6, PUT as PUT$6 } from "./api/mute-list.js";
import { DELETE as DELETE$2, GET as GET$12 } from "./api/mute-logs.js";
import { GET as GET$13, POST as POST$7, PUT as PUT$7 } from "./api/najie.js";
import { GET as GET$14, POST as POST$8, PUT as PUT$8 } from "./api/rankings.js";
import { GET as GET$15, PATCH as PATCH$1, POST as POST$9, PUT as PUT$9 } from "./api/task-config.js";
import { GET as GET$16 } from "./api/user-permissions.js";
import Router from "koa-router";
import { ConsoleError, registerPanelRoutes, requirePanelSession } from "alemonjs/panel";

// src/route/panel.ts
const koaRouter = new Router();
const routes = [
	[
		"GET",
		"/api/associations",
		"game:associations",
		GET
	],
	[
		"POST",
		"/api/associations",
		"game:associations",
		POST
	],
	[
		"PUT",
		"/api/associations",
		"game:associations",
		PUT
	],
	[
		"GET",
		"/api/config",
		"system:config",
		GET$1
	],
	[
		"POST",
		"/api/config",
		"system:config",
		POST$1
	],
	[
		"GET",
		"/api/currency/config",
		"game:currency",
		GET$2
	],
	[
		"PUT",
		"/api/currency/consume",
		"game:currency",
		PUT$1
	],
	[
		"GET",
		"/api/currency",
		"game:currency",
		GET$3
	],
	[
		"POST",
		"/api/currency/recharge",
		"game:currency",
		POST$2
	],
	[
		"GET",
		"/api/currency/records",
		"game:currency",
		GET$4
	],
	[
		"GET",
		"/api/currency/stats",
		"game:currency",
		GET$5
	],
	[
		"GET",
		"/api/currency/users",
		"game:currency",
		GET$6
	],
	[
		"GET",
		"/api/data-list",
		"game:data-query",
		GET$7
	],
	[
		"PUT",
		"/api/data-list",
		"game:data-query",
		PUT$2
	],
	[
		"PATCH",
		"/api/data-list",
		"game:data-query",
		PATCH
	],
	[
		"PUT",
		"/api/game-users-update",
		"game:users",
		PUT$3
	],
	[
		"GET",
		"/api/game-users",
		"game:users",
		GET$8
	],
	[
		"POST",
		"/api/game-users",
		"game:users",
		POST$3
	],
	[
		"PUT",
		"/api/game-users",
		"game:users",
		PUT$4
	],
	[
		"GET",
		"/api/message-stats",
		"message:manage",
		GET$9
	],
	[
		"POST",
		"/api/message-stats",
		"message:manage",
		POST$4
	],
	[
		"GET",
		"/api/messages",
		"message:manage",
		GET$10
	],
	[
		"POST",
		"/api/messages",
		"message:manage",
		POST$5
	],
	[
		"PUT",
		"/api/messages",
		"message:manage",
		PUT$5
	],
	[
		"DELETE",
		"/api/messages",
		"message:manage",
		DELETE
	],
	[
		"GET",
		"/api/mute-list",
		"mute:manage",
		GET$11
	],
	[
		"POST",
		"/api/mute-list",
		"mute:manage",
		POST$6
	],
	[
		"DELETE",
		"/api/mute-list",
		"mute:manage",
		DELETE$1
	],
	[
		"PUT",
		"/api/mute-list",
		"mute:manage",
		PUT$6
	],
	[
		"GET",
		"/api/mute-logs",
		"mute:manage",
		GET$12
	],
	[
		"DELETE",
		"/api/mute-logs",
		"mute:manage",
		DELETE$2
	],
	[
		"GET",
		"/api/najie",
		"game:najie",
		GET$13
	],
	[
		"POST",
		"/api/najie",
		"game:najie",
		POST$7
	],
	[
		"PUT",
		"/api/najie",
		"game:najie",
		PUT$7
	],
	[
		"GET",
		"/api/rankings",
		"game:rankings",
		GET$14
	],
	[
		"POST",
		"/api/rankings",
		"game:rankings",
		POST$8
	],
	[
		"PUT",
		"/api/rankings",
		"game:rankings",
		PUT$8
	],
	[
		"GET",
		"/api/task-config",
		"system:tasks",
		GET$15
	],
	[
		"POST",
		"/api/task-config",
		"system:tasks",
		POST$9
	],
	[
		"PATCH",
		"/api/task-config",
		"system:tasks",
		PATCH$1
	],
	[
		"PUT",
		"/api/task-config",
		"system:tasks",
		PUT$9
	],
	[
		"GET",
		"/api/user-permissions",
		"read",
		GET$16
	]
];
for (const [method, path, action, handle] of routes) koaRouter.register(path, [method], [
	async (ctx, next) => {
		try {
			requirePanelSession(ctx, action);
		} catch (error) {
			if (!(error instanceof ConsoleError)) throw error;
			ctx.status = error.status;
			ctx.body = {
				code: ctx.status,
				message: error.message
			};
			return;
		}
		await next();
	},
	bodyMiddleware,
	handle
]);
registerPanelRoutes(koaRouter, Object.fromEntries(routes.map(([method, path, action]) => [method + " " + path, action])), {
	["system:config"]: { label: "系统配置" },
	["system:tasks"]: { label: "任务管理" },
	["game:users"]: { label: "游戏用户管理" },
	["game:associations"]: { label: "宗门管理" },
	["game:najie"]: { label: "背包管理" },
	["game:rankings"]: { label: "排行榜管理" },
	["game:currency"]: { label: "货币管理" },
	["game:data-query"]: { label: "数据查询" },
	["message:manage"]: { label: "消息管理" },
	["mute:manage"]: { label: "禁言管理" }
});

export { koaRouter };