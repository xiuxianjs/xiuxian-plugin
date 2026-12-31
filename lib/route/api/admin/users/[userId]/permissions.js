import { keys } from "../../../../../model/keys.js";
import { Permission, getRoleInfo, getUserById, getUserPermissionsByRole, validatePermission } from "../../../../core/auth.js";
import "../../../../../model/index.js";
import { getIoRedis } from "@alemonjs/db";

// src/route/api/admin/users/[userId]/permissions.ts
const redis = getIoRedis();
const GET = async (ctx) => {
	try {
		if (!await validatePermission(ctx, ["user:role_manage"])) return;
		const userId = ctx.params.userId;
		if (!userId) {
			ctx.status = 400;
			ctx.body = {
				code: 400,
				message: "用户ID不能为空",
				data: null
			};
			return;
		}
		const user = await getUserById(userId);
		if (!user) {
			ctx.status = 404;
			ctx.body = {
				code: 404,
				message: "用户不存在",
				data: null
			};
			return;
		}
		const userPermissions = getUserPermissionsByRole(user.role);
		ctx.status = 200;
		ctx.body = {
			code: 200,
			message: "获取用户权限成功",
			data: {
				userId: user.id,
				username: user.username,
				role: user.role,
				permissions: userPermissions,
				roleInfo: getRoleInfo(user.role)
			}
		};
	} catch (error) {
		logger.error("获取用户权限错误:", error);
		ctx.status = 500;
		ctx.body = {
			code: 500,
			message: "服务器内部错误",
			data: null
		};
	}
};
const PUT = async (ctx) => {
	try {
		if (!await validatePermission(ctx, ["user:role_manage"])) return;
		const userId = ctx.params.userId;
		const body = ctx.request.body;
		if (!userId) {
			ctx.status = 400;
			ctx.body = {
				code: 400,
				message: "用户ID不能为空",
				data: null
			};
			return;
		}
		if (!body?.role) {
			ctx.status = 400;
			ctx.body = {
				code: 400,
				message: "角色不能为空",
				data: null
			};
			return;
		}
		const { role } = body;
		const user = await getUserById(userId);
		if (!user) {
			ctx.status = 404;
			ctx.body = {
				code: 404,
				message: "用户不存在",
				data: null
			};
			return;
		}
		const updatedUser = {
			...user,
			role
		};
		await redis.set(keys.serverUser(userId), JSON.stringify(updatedUser));
		const { password: _, ...userWithoutPassword } = updatedUser;
		ctx.status = 200;
		ctx.body = {
			code: 200,
			message: "用户权限更新成功",
			data: userWithoutPassword
		};
	} catch (error) {
		logger.error("更新用户权限错误:", error);
		ctx.status = 500;
		ctx.body = {
			code: 500,
			message: "服务器内部错误",
			data: null
		};
	}
};

export { GET, PUT };