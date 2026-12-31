import { Permission } from "../core/auth.js";
import { requirePanelSession } from "alemonjs/panel";

// src/route/api/user-permissions.ts
function GET(ctx) {
	const session = requirePanelSession(ctx);
	ctx.body = {
		code: 200,
		data: { permissions: session.administrator ? Object.values(Permission) : session.actions }
	};
}

export { GET };