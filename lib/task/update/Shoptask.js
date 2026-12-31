import { keysLock } from "../../model/keys.js";
import "../../model/index.js";
import { getDataList } from "../../model/DataList.js";
import { withLock } from "../../model/locks.js";
import { readShop, writeShop } from "../../model/shop.js";

// src/task/update/Shoptask.ts
const startTask = async () => {
	const shop = await readShop();
	const shopList = await getDataList("Shop");
	for (let i = 0; i < shop.length; i++) {
		shop[i].one = shopList[i].one;
		shop[i].price = shopList[i].price;
	}
	await writeShop(shop);
};
const executeBossBattleWithLock = async () => {
	const lockKey = keysLock.task("Shoptask");
	const result = await withLock(lockKey, async () => {
		await startTask();
	}, {
		timeout: 25e3,
		retryDelay: 100,
		maxRetries: 0,
		enableRenewal: true,
		renewalInterval: 1e4
	});
	if (!result.success) logger.warn("Shoptask lock failed:", result.error);
};
/**
* 【洗劫玩法】
* 定时重置商店数据，
* 多个机器人使用一个数据，
* 需要锁来保持数据一致性
*/
const Shoptask = () => {
	const delay = Math.floor(Math.random() * 31) + 5;
	setTimeout(() => {
		executeBossBattleWithLock();
	}, delay * 1e3);
};

export { Shoptask };