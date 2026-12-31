import { keys } from "../../../../../model/keys.js";
import { Permission, getUserById, validatePermission } from "../../../../core/auth.js";
import "../../../../../model/index.js";
import { getIoRedis } from "@alemonjs/db";

// src/route/api/admin/users/[userId]/status.ts
const redis = getIoRedis();
const PUT = async (ctx) => {
	try {
		if (!await validatePermission(ctx, ["user:update"])) return;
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
		if (!body?.status) {
			ctx.status = 400;
			ctx.body = {
				code: 400,
				message: "状态不能为空",
				data: null
			};
			return;
		}
		const { status } = body;
		if (![
			"active",
			"inactive",
			"suspended"
		].includes(status)) {
			ctx.status = 400;
			ctx.body = {
				code: 400,
				message: "无效的状态值",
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
		const updatedUser = {
			...user,
			status
		};
		await redis.set(keys.serverUser(userId), JSON.stringify(updatedUser));
		const { password: _, ...userWithoutPassword } = updatedUser;
		ctx.status = 200;
		ctx.body = {
			code: 200,
			message: "用户状态更新成功",
			data: userWithoutPassword
		};
	} catch (error) {
		logger.error("更新用户状态错误:", error);
		ctx.status = 500;
		ctx.body = {
			code: 500,
			message: "服务器内部错误",
			data: null
		};
	}
};

export { PUT };