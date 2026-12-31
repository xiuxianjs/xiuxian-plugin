import { ConsoleError, requirePanelSession } from "alemonjs/panel";

// src/route/core/auth.ts
let Permission = /* @__PURE__ */ function(Permission) {
	Permission["SYSTEM_CONFIG"] = "system:config";
	Permission["SYSTEM_TASKS"] = "system:tasks";
	Permission["GAME_USERS"] = "game:users";
	Permission["GAME_ASSOCIATIONS"] = "game:associations";
	Permission["GAME_NAJIE"] = "game:najie";
	Permission["GAME_RANKINGS"] = "game:rankings";
	Permission["GAME_CURRENCY"] = "game:currency";
	Permission["GAME_DATA_QUERY"] = "game:data-query";
	Permission["MESSAGE_MANAGE"] = "message:manage";
	Permission["MUTE_MANAGE"] = "mute:manage";
	return Permission;
}({});
function validatePermission(ctx, [permission]) {
	try {
		const session = requirePanelSession(ctx, permission);
		return Promise.resolve({ userId: session.id });
	} catch (error) {
		if (!(error instanceof ConsoleError)) throw error;
		ctx.status = error.status;
		ctx.body = {
			code: ctx.status,
			message: error.message,
			data: null
		};
		return Promise.resolve(false);
	}
}

export { Permission, validatePermission };