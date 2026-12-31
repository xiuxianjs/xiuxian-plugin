import { keysLock } from "../../model/keys.js";
import "../../model/index.js";
import { withLock } from "../../model/locks.js";
import { readShop, writeShop } from "../../model/shop.js";

// src/task/update/ShopGradetask.ts
const startTask = async () => {
	const shop = await readShop();
	for (const slot of shop) {
		slot.Grade = Number(slot.Grade ?? 1) - 1;
		if (slot.Grade < 1) slot.Grade = 1;
	}
	await writeShop(shop);
};
const executeBossBattleWithLock = async () => {
	const lockKey = keysLock.task("ShopGradetask");
	const result = await withLock(lockKey, async () => {
		await startTask();
	}, {
		timeout: 25e3,
		retryDelay: 100,
		maxRetries: 0,
		enableRenewal: true,
		renewalInterval: 1e4
	});
	if (!result.success) logger.warn("ShopGradetask lock failed:", result.error);
};
/**
* 【洗劫玩法】
* 定时把商店的等级-1。最低不低于1。
* 多个机器人使用一个数据，
* 需要锁来保持数据一致性
*/
const ShopGradetask = () => {
	const delay = Math.floor(Math.random() * 31) + 5;
	setTimeout(() => {
		executeBossBattleWithLock();
	}, delay * 1e3);
};

export { ShopGradetask };