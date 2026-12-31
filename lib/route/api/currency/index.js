import { Permission, validatePermission } from "../../core/auth.js";
import { MONTH_CARD_CONFIG, PaymentStatus, RECHARGE_TIERS, RechargeType } from "../../../model/currency.js";

// src/route/api/currency/index.ts
const GET = async (ctx) => {
	try {
		if (!await validatePermission(ctx, ["game:currency"])) return;
		ctx.status = 200;
		ctx.body = {
			code: 200,
			message: "获取配置信息成功",
			data: {
				rechargeTiers: RECHARGE_TIERS,
				monthCardConfig: MONTH_CARD_CONFIG,
				rechargeTypes: RechargeType,
				paymentStatuses: PaymentStatus
			}
		};
	} catch (error) {
		logger.error("获取配置信息错误:", error);
		ctx.status = 500;
		ctx.body = {
			code: 500,
			message: "服务器内部错误",
			data: null
		};
	}
};

export { GET };