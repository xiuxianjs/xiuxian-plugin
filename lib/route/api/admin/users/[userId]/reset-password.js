import { keys } from "../../../../../model/keys.js";
import { Permission, getUserById, validatePermission } from "../../../../core/auth.js";
import "../../../../../model/index.js";
import { logger } from "alemonjs";
import { getIoRedis } from "@alemonjs/db";

// src/route/api/admin/users/[userId]/reset-password.ts
const redis = getIoRedis();
const POST = async (ctx) => {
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
		const bodyData = body;
		if (!bodyData?.newPassword) {
			ctx.status = 400;
			ctx.body = {
				code: 400,
				message: "新密码不能为空",
				data: null
			};
			return;
		}
		const { newPassword } = bodyData;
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
			password: newPassword
		};
		await redis.set(keys.serverUser(userId), JSON.stringify(updatedUser));
		ctx.status = 200;
		ctx.body = {
			code: 200,
			message: "密码重置成功",
			data: null
		};
	} catch (error) {
		logger.error("重置密码错误:", error);
		ctx.status = 500;
		ctx.body = {
			code: 500,
			message: "服务器内部错误",
			data: null
		};
	}
};

export { POST };