import { addNajieThing } from "./najie.js";
import { getIoRedis } from "@alemonjs/db";

// src/model/currency.ts
const CURRENCY_CONFIG = {
	RMB_TO_CURRENCY_RATE: 10,
	FIRST_RECHARGE_BONUS_RATE: .5,
	TRANSACTION_EXPIRE_TIME: 86400,
	DEFAULT_PAGE_LIMIT: 100
};
const RECHARGE_TIERS = {
	TIER_1: {
		amount: 6,
		name: "6元档"
	},
	TIER_2: {
		amount: 30,
		name: "30元档"
	},
	TIER_3: {
		amount: 98,
		name: "98元档"
	},
	TIER_4: {
		amount: 128,
		name: "128元档"
	},
	TIER_5: {
		amount: 328,
		name: "328元档"
	},
	TIER_6: {
		amount: 628,
		name: "628元档"
	}
};
const MONTH_CARD_CONFIG = {
	SMALL: {
		price: 28,
		days: 30,
		name: "小月卡"
	},
	BIG: {
		price: 58,
		days: 30,
		name: "大月卡"
	}
};
const BIG_MONTH_CARD_RECHARGE_GIFTS = [{
	name: "更名卡",
	type: "道具",
	account: 1
}, {
	name: "转世卡",
	type: "道具",
	account: 1
}];
const REDIS_KEYS = {
	PLAYER_CURRENCY: (userId) => `data:alemonjs-xiuxian:player_currency:${userId}`,
	CURRENCY_LOG: (recordId) => `data:alemonjs-xiuxian:currency_log:${recordId}`,
	CURRENCY_INDEX: () => "data:alemonjs-xiuxian:currency_index",
	TRANSACTION: (transactionId) => `data:alemonjs-xiuxian:transaction:${transactionId}`,
	GLOBAL_STATS: () => "data:alemonjs-xiuxian:global_recharge_stats",
	PLAYER_CURRENCY_PATTERN: () => "data:alemonjs-xiuxian:player_currency:*"
};
let RechargeType = /* @__PURE__ */ function(RechargeType) {
	RechargeType["CURRENCY"] = "currency";
	RechargeType["SMALL_MONTH_CARD"] = "small_month_card";
	RechargeType["BIG_MONTH_CARD"] = "big_month_card";
	RechargeType["COMBO"] = "combo";
	return RechargeType;
}({});
let PaymentStatus = /* @__PURE__ */ function(PaymentStatus) {
	PaymentStatus["PENDING"] = "pending";
	PaymentStatus["SUCCESS"] = "success";
	PaymentStatus["FAILED"] = "failed";
	PaymentStatus["REFUNDED"] = "refunded";
	return PaymentStatus;
}({});
/**
* 根据档位名称获取充值金额
*/
const getAmountByTier = (tier) => {
	if (tier === MONTH_CARD_CONFIG.SMALL.name) return MONTH_CARD_CONFIG.SMALL.price;
	if (tier === MONTH_CARD_CONFIG.BIG.name) return MONTH_CARD_CONFIG.BIG.price;
	for (const tierConfig of Object.values(RECHARGE_TIERS)) if (tierConfig.name === tier) return tierConfig.amount;
	throw new Error(`Unknown tier: ${tier}`);
};
/**
* 根据金额计算获得的金币数量
*/
const calculateCurrencyGained = (amount) => {
	return Math.floor(amount * CURRENCY_CONFIG.RMB_TO_CURRENCY_RATE);
};
/**
* 计算首充奖励
*/
const calculateFirstRechargeBonus = (amount) => {
	return Math.floor(amount * CURRENCY_CONFIG.FIRST_RECHARGE_BONUS_RATE);
};
const initUserCurrencyData = {
	id: "",
	currency: 0,
	big_month_card_expire_time: 0,
	small_month_card_expire_time: 0,
	is_first_recharge: true,
	first_recharge_time: 0,
	total_recharge_amount: 0,
	total_recharge_count: 0,
	last_recharge_time: 0,
	recharge_record_ids: [],
	created_at: 0,
	updated_at: 0
};
const initRechargeRecord = {
	id: "",
	user_id: "",
	type: "currency",
	tier: "",
	currency_gained: 0,
	month_card_days: 0,
	month_card_type: "",
	payment_status: "pending",
	payment_method: "",
	transaction_id: "",
	created_at: 0,
	paid_at: 0,
	remark: "",
	ip_address: "",
	device_info: "",
	is_first_recharge: false,
	first_recharge_bonus: 0
};
const initGlobalRechargeStats = {
	total_amount: 0,
	total_count: 0,
	today_amount: 0,
	today_count: 0,
	month_amount: 0,
	month_count: 0,
	first_recharge_users: 0,
	updated_at: 0
};
/**
* 获取下一个充值记录ID（使用原子操作避免并发问题）
*/
const getNextRechargeRecordId = async () => {
	try {
		return (await getIoRedis().incr(REDIS_KEYS.CURRENCY_INDEX())).toString();
	} catch (error) {
		logger.warn("Error getting next recharge record ID:", error);
		return `${Date.now()}_${Math.floor(Math.random() * 1e3)}`;
	}
};
/**
* 查找用户充值信息
* @param userId 用户ID
* @returns 用户充值信息
*/
const findUserRechargeInfo = async (userId) => {
	if (!userId || typeof userId !== "string") throw new Error("Invalid user ID");
	try {
		const data = await getIoRedis().get(REDIS_KEYS.PLAYER_CURRENCY(userId));
		const userInfo = data ? JSON.parse(data) : initUserCurrencyData;
		return {
			...initUserCurrencyData,
			...userInfo,
			id: userId
		};
	} catch (error) {
		logger.warn("Error finding user recharge info:", error);
		return {
			...initUserCurrencyData,
			id: userId
		};
	}
};
/**
* 创建充值记录
* @param userId 用户ID
* @param rechargeData 充值数据
* @returns 充值记录
*/
const createRechargeRecord = async (userId, rechargeData) => {
	if (!userId || typeof userId !== "string") throw new Error("Invalid user ID");
	if (!rechargeData.tier || typeof rechargeData.tier !== "string") throw new Error("Invalid tier");
	if (!Object.values(RechargeType).includes(rechargeData.type)) throw new Error("Invalid recharge type");
	try {
		const redis = getIoRedis();
		const recordId = await getNextRechargeRecordId();
		const userInfo = await findUserRechargeInfo(userId);
		const isFirstRecharge = userInfo.is_first_recharge;
		const amount = getAmountByTier(rechargeData.tier);
		const record = {
			...initRechargeRecord,
			id: recordId,
			user_id: userId,
			type: rechargeData.type,
			tier: rechargeData.tier,
			currency_gained: rechargeData.currency_gained ?? 0,
			month_card_days: rechargeData.month_card_days ?? 0,
			month_card_type: rechargeData.month_card_type ?? "",
			payment_method: rechargeData.payment_method ?? "",
			ip_address: rechargeData.ip_address ?? "",
			device_info: rechargeData.device_info ?? "",
			remark: rechargeData.remark ?? "",
			is_first_recharge: isFirstRecharge,
			first_recharge_bonus: isFirstRecharge ? calculateFirstRechargeBonus(amount) : 0,
			created_at: Date.now()
		};
		await redis.set(REDIS_KEYS.CURRENCY_LOG(recordId), JSON.stringify(record));
		userInfo.recharge_record_ids.push(recordId);
		await redis.set(REDIS_KEYS.PLAYER_CURRENCY(userId), JSON.stringify(userInfo));
		return record;
	} catch (error) {
		logger.warn("Error creating recharge record:", error);
		throw error;
	}
};
/**
* 完成充值支付
* @param recordId 充值记录ID
* @param transactionId 交易号
* @param paymentMethod 支付方式
* @returns 更新后的充值记录
*/
const completeRechargePayment = async (recordId, transactionId, paymentMethod = "unknown") => {
	if (!recordId || typeof recordId !== "string") throw new Error("Invalid record ID");
	if (!transactionId || typeof transactionId !== "string") throw new Error("Invalid transaction ID");
	try {
		const redis = getIoRedis();
		const recordData = await redis.get(REDIS_KEYS.CURRENCY_LOG(recordId));
		if (!recordData) throw new Error("Recharge record not found");
		const record = JSON.parse(recordData);
		const userId = record.user_id;
		if (record.payment_status === "success") {
			logger.warn("Recharge record already completed:", recordId);
			return record;
		}
		record.payment_status = "success";
		record.transaction_id = transactionId;
		record.payment_method = paymentMethod;
		record.paid_at = Date.now();
		await redis.set(REDIS_KEYS.CURRENCY_LOG(recordId), JSON.stringify(record));
		const userInfo = await findUserRechargeInfo(userId);
		if (record.is_first_recharge) {
			userInfo.is_first_recharge = false;
			userInfo.first_recharge_time = Date.now();
		}
		const amount = getAmountByTier(record.tier);
		userInfo.total_recharge_amount += amount;
		userInfo.total_recharge_count += 1;
		userInfo.last_recharge_time = Date.now();
		userInfo.updated_at = Date.now();
		switch (record.type) {
			case "currency":
				userInfo.currency += record.currency_gained;
				if (record.is_first_recharge) userInfo.currency += record.first_recharge_bonus;
				break;
			case "small_month_card":
				userInfo.currency += record.currency_gained;
				userInfo.small_month_card_expire_time = Math.max(Date.now(), userInfo.small_month_card_expire_time, userInfo.big_month_card_expire_time) + MONTH_CARD_CONFIG.SMALL.days * 24 * 60 * 60 * 1e3;
				break;
			case "big_month_card": {
				userInfo.currency += record.currency_gained;
				const time = userInfo.big_month_card_expire_time > Date.now() ? userInfo.big_month_card_expire_time : Date.now();
				userInfo.big_month_card_expire_time = Math.max(Date.now(), userInfo.big_month_card_expire_time) + MONTH_CARD_CONFIG.BIG.days * 24 * 60 * 60 * 1e3;
				if (userInfo.small_month_card_expire_time > Date.now()) userInfo.small_month_card_expire_time = userInfo.big_month_card_expire_time + (userInfo.small_month_card_expire_time - time);
				for (const gift of BIG_MONTH_CARD_RECHARGE_GIFTS) await addNajieThing(userId, gift.name, gift.type, gift.account);
				break;
			}
			case "combo":
				userInfo.currency += record.currency_gained;
				if (record.month_card_type === "big") {
					const time = userInfo.big_month_card_expire_time > Date.now() ? userInfo.big_month_card_expire_time : Date.now();
					userInfo.big_month_card_expire_time = Math.max(Date.now(), userInfo.big_month_card_expire_time) + MONTH_CARD_CONFIG.BIG.days * 24 * 60 * 60 * 1e3;
					if (userInfo.small_month_card_expire_time > Date.now()) userInfo.small_month_card_expire_time = userInfo.big_month_card_expire_time + (userInfo.small_month_card_expire_time - time);
					for (const gift of BIG_MONTH_CARD_RECHARGE_GIFTS) await addNajieThing(userId, gift.name, gift.type, gift.account);
				} else if (record.month_card_type === "small") userInfo.small_month_card_expire_time = Math.max(Date.now(), userInfo.small_month_card_expire_time, userInfo.big_month_card_expire_time) + MONTH_CARD_CONFIG.SMALL.days * 24 * 60 * 60 * 1e3;
		}
		if (record.is_first_recharge) userInfo.small_month_card_expire_time = Math.max(Date.now(), userInfo.small_month_card_expire_time, userInfo.big_month_card_expire_time) + 6048e5;
		await redis.set(REDIS_KEYS.PLAYER_CURRENCY(userId), JSON.stringify(userInfo));
		await updateGlobalRechargeStats(amount, record.is_first_recharge);
		return record;
	} catch (error) {
		logger.warn("Error completing recharge payment:", error);
		throw error;
	}
};
/**
* 充值用户金币
* @param userId 用户ID
* @param tier 充值档位
* @param paymentMethod 支付方式
* @param ipAddress IP地址
* @param deviceInfo 设备信息
* @returns 充值记录
*/
const rechargeUserCurrency = async (userId, tier, paymentMethod = "unknown", ipAddress = "", deviceInfo = "") => {
	try {
		const amount = getAmountByTier(tier);
		const currencyGained = calculateCurrencyGained(amount);
		return await createRechargeRecord(userId, {
			type: "currency",
			tier,
			currency_gained: currencyGained,
			payment_method: paymentMethod,
			ip_address: ipAddress,
			device_info: deviceInfo
		});
	} catch (error) {
		logger.warn("Error recharging user currency:", error);
		throw error;
	}
};
/**
* 充值小月卡
* @param userId 用户ID
* @param paymentMethod 支付方式
* @param ipAddress IP地址
* @param deviceInfo 设备信息
* @returns 充值记录
*/
const rechargeUserSmallMonthCard = async (userId, paymentMethod = "unknown", ipAddress = "", deviceInfo = "") => {
	try {
		const { price, days, name } = MONTH_CARD_CONFIG.SMALL;
		return await createRechargeRecord(userId, {
			type: "small_month_card",
			tier: name,
			month_card_days: days,
			month_card_type: "small",
			payment_method: paymentMethod,
			ip_address: ipAddress,
			device_info: deviceInfo,
			currency_gained: calculateCurrencyGained(price)
		});
	} catch (error) {
		logger.warn("Error recharging user small month card:", error);
		throw error;
	}
};
/**
* 充值大月卡
* @param userId 用户ID
* @param paymentMethod 支付方式
* @param ipAddress IP地址
* @param deviceInfo 设备信息
* @returns 充值记录
*/
const rechargeUserBigMonthCard = async (userId, paymentMethod = "unknown", ipAddress = "", deviceInfo = "") => {
	try {
		const { price, days, name } = MONTH_CARD_CONFIG.BIG;
		return await createRechargeRecord(userId, {
			type: "big_month_card",
			tier: name,
			month_card_days: days,
			month_card_type: "big",
			payment_method: paymentMethod,
			ip_address: ipAddress,
			device_info: deviceInfo,
			currency_gained: calculateCurrencyGained(price)
		});
	} catch (error) {
		logger.warn("Error recharging user big month card:", error);
		throw error;
	}
};
/**
* 获取用户充值记录
* @param userId 用户ID
* @param limit 限制数量
* @param offset 偏移量
* @returns 充值记录列表
*/
const getUserRechargeRecords = async (userId, limit = 20, offset = 0) => {
	try {
		const redis = getIoRedis();
		const recordIds = (await findUserRechargeInfo(userId)).recharge_record_ids.slice(offset, offset + limit);
		const records = [];
		for (const recordId of recordIds) {
			const recordData = await redis.get(REDIS_KEYS.CURRENCY_LOG(recordId));
			if (recordData) records.push(JSON.parse(recordData));
		}
		return records.sort((a, b) => b.created_at - a.created_at);
	} catch (error) {
		logger.warn("Error getting user recharge records:", error);
		return [];
	}
};
/**
* 获取所有充值记录
* @param limit 限制数量
* @param offset 偏移量
* @param status 支付状态过滤
* @param type 充值类型过滤
* @returns 充值记录列表
*/
const getAllRechargeRecords = async (limit = 50, offset = 0, status, type) => {
	try {
		const redis = getIoRedis();
		const pattern = REDIS_KEYS.CURRENCY_LOG("*");
		const keysList = await redis.keys(pattern);
		const records = [];
		for (const key of keysList.slice(offset, offset + limit)) {
			const recordData = await redis.get(key);
			if (recordData) {
				const record = JSON.parse(recordData);
				if ((!status || record.payment_status === status) && (!type || record.type === type)) records.push(record);
			}
		}
		return records.sort((a, b) => b.created_at - a.created_at);
	} catch (error) {
		logger.warn("Error getting all recharge records:", error);
		return [];
	}
};
/**
* 获取充值记录详情
* @param recordId 充值记录ID
* @returns 充值记录详情
*/
const getRechargeRecordDetail = async (recordId) => {
	try {
		const recordData = await getIoRedis().get(REDIS_KEYS.CURRENCY_LOG(recordId));
		return recordData ? JSON.parse(recordData) : null;
	} catch (error) {
		logger.warn("Error getting recharge record detail:", error);
		return null;
	}
};
/**
* 更新全局充值统计
* @param amount 充值金额
* @param isFirstRecharge 是否首充
*/
const updateGlobalRechargeStats = async (amount, isFirstRecharge) => {
	try {
		const redis = getIoRedis();
		const statsKey = REDIS_KEYS.GLOBAL_STATS();
		let stats = initGlobalRechargeStats;
		const statsData = await redis.get(statsKey);
		if (statsData) stats = JSON.parse(statsData);
		const now = Date.now();
		stats.total_amount += amount;
		stats.total_count += 1;
		stats.updated_at = now;
		if (isFirstRecharge) stats.first_recharge_users += 1;
		await redis.set(statsKey, JSON.stringify(stats));
	} catch (error) {
		logger.warn("Error updating global recharge stats:", error);
	}
};
/**
* 检查交易号是否已存在（防止重复支付）
* @param transactionId 交易号
* @returns 是否已存在
*/
const isTransactionIdExists = async (transactionId) => {
	try {
		const redis = getIoRedis();
		const transactionKey = REDIS_KEYS.TRANSACTION(transactionId);
		const exists = await redis.exists(transactionKey);
		if (exists === 0) await redis.setex(transactionKey, CURRENCY_CONFIG.TRANSACTION_EXPIRE_TIME, "1");
		return exists === 1;
	} catch (error) {
		logger.warn("Error checking transaction ID:", error);
		return false;
	}
};
/**
* 获取全局充值统计
* @returns 全局充值统计
*/
const getGlobalRechargeStats = async () => {
	try {
		const redis = getIoRedis();
		const statsKey = REDIS_KEYS.GLOBAL_STATS();
		const statsData = await redis.get(statsKey);
		return statsData ? JSON.parse(statsData) : initGlobalRechargeStats;
	} catch (error) {
		logger.warn("Error getting global recharge stats:", error);
		return initGlobalRechargeStats;
	}
};
/**
* 检查用户月卡状态
* @param userId 用户ID
* @returns 月卡状态信息
*/
const checkUserMonthCardStatus = async (userId) => {
	try {
		const userInfo = await findUserRechargeInfo(userId);
		return {
			userId,
			currency: userInfo.currency,
			small_month_card_expire_time: userInfo.small_month_card_expire_time,
			big_month_card_expire_time: userInfo.big_month_card_expire_time,
			has_small_month_card: userInfo.small_month_card_expire_time > Date.now(),
			has_big_month_card: userInfo.big_month_card_expire_time > Date.now(),
			is_first_recharge: userInfo.is_first_recharge,
			total_recharge_amount: userInfo.total_recharge_amount,
			total_recharge_count: userInfo.total_recharge_count
		};
	} catch (error) {
		logger.warn("Error checking user month card status:", error);
		return null;
	}
};
const isUserMonthCardByMothData = (userInfo, cardType) => {
	if (!userInfo) return false;
	if (!cardType) return userInfo.has_small_month_card || userInfo.has_big_month_card;
	if (cardType === "small") return userInfo.has_small_month_card;
	else if (cardType === "big") return userInfo.has_big_month_card;
	return false;
};
const isUserMonthCard = async (userId, cardType) => {
	try {
		const userInfo = await checkUserMonthCardStatus(userId);
		return isUserMonthCardByMothData(userInfo, cardType);
	} catch (error) {
		logger.warn("Error checking if user is month card holder:", error);
		return false;
	}
};
/**
* 消费月卡天数
* @param userId 用户ID
* @param cardType 月卡类型 ('small' | 'big')
* @param days 消费天数
* @returns 是否成功
*/
const consumeMonthCardDays = async (userId, cardType, days = 1) => {
	if (!userId || typeof userId !== "string") throw new Error("Invalid user ID");
	if (!["small", "big"].includes(cardType)) throw new Error("Invalid card type");
	if (!days || days <= 0) throw new Error("Invalid days amount");
	try {
		const redis = getIoRedis();
		const userInfo = await findUserRechargeInfo(userId);
		if (cardType === "small") {
			if (userInfo.small_month_card_expire_time < Date.now()) return false;
			userInfo.small_month_card_expire_time -= days * 24 * 60 * 60 * 1e3;
		} else if (cardType === "big") {
			if (userInfo.big_month_card_expire_time < Date.now()) return false;
			userInfo.big_month_card_expire_time -= days * 24 * 60 * 60 * 1e3;
		}
		userInfo.updated_at = Date.now();
		await redis.set(REDIS_KEYS.PLAYER_CURRENCY(userId), JSON.stringify(userInfo));
		return true;
	} catch (error) {
		logger.warn("Error consuming month card days:", error);
		return false;
	}
};
/**
* 消费用户金币
* @param userId 用户ID
* @param amount 消费金额
* @returns 是否成功
*/
const consumeUserCurrency = async (userId, amount) => {
	if (!userId || typeof userId !== "string") throw new Error("Invalid user ID");
	if (!amount || amount <= 0) throw new Error("Invalid consumption amount");
	try {
		const redis = getIoRedis();
		const userInfo = await findUserRechargeInfo(userId);
		if (userInfo.currency < amount) return false;
		userInfo.currency -= amount;
		userInfo.updated_at = Date.now();
		await redis.set(REDIS_KEYS.PLAYER_CURRENCY(userId), JSON.stringify(userInfo));
		return true;
	} catch (error) {
		logger.warn("Error consuming user currency:", error);
		return false;
	}
};
/**
* 获取所有用户的货币信息
* @param limit 限制数量，默认100
* @param offset 偏移量，默认0
* @returns 用户货币信息列表
*/
const getAllUsersCurrencyInfo = async (limit = 100, offset = 0) => {
	try {
		const userKeys = (await getIoRedis().keys(REDIS_KEYS.PLAYER_CURRENCY_PATTERN())).slice(offset, offset + limit);
		const users = [];
		for (const key of userKeys) {
			const userId = key.replace("data:alemonjs-xiuxian:player_currency:", "");
			const userInfo = await findUserRechargeInfo(userId);
			if (userInfo.total_recharge_count > 0 || userInfo.currency > 0 || userInfo.small_month_card_expire_time > Date.now() || userInfo.big_month_card_expire_time > Date.now()) users.push(userInfo);
		}
		users.sort((a, b) => b.last_recharge_time - a.last_recharge_time);
		return users;
	} catch (error) {
		logger.warn("Error getting all users currency info:", error);
		return [];
	}
};
/**
* 增加用户仙缘币
*/
async function addUserCurrency(userId, currency) {
	if (currency <= 0) throw new Error("Invalid currency amount");
	const redis = getIoRedis();
	const userInfo = await findUserRechargeInfo(userId);
	userInfo.currency += currency;
	userInfo.updated_at = Date.now();
	await redis.set(REDIS_KEYS.PLAYER_CURRENCY(userId), JSON.stringify(userInfo));
	return true;
}

export { CURRENCY_CONFIG, MONTH_CARD_CONFIG, PaymentStatus, RECHARGE_TIERS, REDIS_KEYS, RechargeType, addUserCurrency, calculateCurrencyGained, calculateFirstRechargeBonus, checkUserMonthCardStatus, completeRechargePayment, consumeMonthCardDays, consumeUserCurrency, createRechargeRecord, findUserRechargeInfo, getAllRechargeRecords, getAllUsersCurrencyInfo, getAmountByTier, getGlobalRechargeStats, getNextRechargeRecordId, getRechargeRecordDetail, getUserRechargeRecords, isTransactionIdExists, isUserMonthCard, isUserMonthCardByMothData, rechargeUserBigMonthCard, rechargeUserCurrency, rechargeUserSmallMonthCard };