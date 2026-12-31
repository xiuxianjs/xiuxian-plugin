import { getConfig, setConfig } from "../../model/Config.js";
import "../../model/index.js";
import { Permission, validatePermission } from "../core/auth.js";

// src/route/api/config.ts
const GET = async (ctx) => {
	try {
		if (!await validatePermission(ctx, ["system:config"])) return;
		const app = ctx.request.query.app;
		ctx.body = await getConfig("", app);
	} catch (error) {
		logger.warn("获取配置失败", error);
		ctx.status = 500;
		ctx.body = {
			code: 500,
			message: "获取配置失败",
			data: null
		};
	}
};
const POST = async (ctx) => {
	try {
		if (!await validatePermission(ctx, ["system:config"])) return;
		const body = ctx.request.body;
		if (!body || Object.keys(body).length === 0) {
			ctx.status = 400;
			ctx.body = {
				code: 400,
				message: "请求体为空",
				data: null
			};
			return;
		}
		const name = body.name;
		const data = body.data;
		if (!await setConfig(name, data)) {
			ctx.status = 500;
			ctx.body = {
				code: 500,
				message: "配置保存失败",
				data: null
			};
			return;
		}
		ctx.body = {
			code: 200,
			message: "配置保存成功",
			data: null
		};
	} catch (_error) {
		logger.error(_error);
		ctx.status = 400;
		ctx.body = {
			code: 400,
			message: "请求体格式错误",
			data: null
		};
	}
};

export { GET, POST };