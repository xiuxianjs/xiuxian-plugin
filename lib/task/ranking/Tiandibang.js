import { keysLock } from "../../model/keys.js";
import { withLock } from "../../model/locks.js";
import { reSetTiandibang } from "../../model/Tiandibang.js";

// src/task/ranking/Tiandibang.ts
const executeBossBattleWithLock = async () => {
	const lockKey = keysLock.task("Tiandibang");
	const result = await withLock(lockKey, async () => {
		await reSetTiandibang();
	}, {
		timeout: 25e3,
		retryDelay: 100,
		maxRetries: 0,
		enableRenewal: true,
		renewalInterval: 1e4
	});
	if (!result.success) logger.warn("Tiandibang lock failed:", result.error);
};
/**
* 天地榜重置任务
* 定时重置所有玩家积分为0，次数为3次
*/
const TiandibangTask = () => {
	const delay = Math.floor(Math.random() * 121) + 60;
	setTimeout(() => {
		executeBossBattleWithLock();
	}, delay * 1e3);
};

export { TiandibangTask };