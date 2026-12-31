import "../../model/index.js";
import { getConfig } from "../../model/Config.js";
import { getDataJSONParseByKey } from "../../model/DataControl.js";
import { getDataList } from "../../model/DataList.js";
import { __PATH, keysAction, keysByPath, keysLock } from "../../model/keys.js";
import { withLock } from "../../model/locks.js";
import { handelAction } from "../../model/actions/mojietask.js";
import { handelAction as handelAction$1 } from "../../model/actions/OccupationTask.js";
import { handelAction as handelAction$2 } from "../../model/actions/PlayerControlTask.js";
import { handelAction as handelAction$3 } from "../../model/actions/SecretPlaceTask.js";
import { handelAction as handelAction$4 } from "../../model/actions/SecretPlaceplusTask.js";
import { handelAction as handelAction$5 } from "../../model/actions/shenjietask.js";
import { handelAction as handelAction$6 } from "../../model/actions/Taopaotask.js";
import { handelAction as handelAction$7 } from "../../model/actions/Xijietask.js";

// src/task/actions/actionsTask.ts
/**
* todo
* 后续需要确保。在task进行完成后。直接del掉。
* 避免task过大。
*/
/**
* 处理用户actions
*/
const startTask = async () => {
	try {
		const playerList = await keysByPath(__PATH.player_path);
		if (!playerList || playerList.length === 0) return;
		const npcList = await getDataList("NPC");
		const monsterList = await getDataList("Monster");
		const config = await getConfig("xiuxian", "xiuxian");
		const mojieDataList = await getDataList("Mojie");
		const shenjieData = await getDataList("Shenjie");
		for (const playerId of playerList) try {
			const action = await getDataJSONParseByKey(keysAction.action(playerId));
			if (!action) continue;
			handelAction(playerId, action, { mojieDataList });
			handelAction$1(playerId, action);
			handelAction$2(playerId, action, { config });
			handelAction$3(playerId, action, {
				monsterList,
				config
			});
			handelAction$4(playerId, action, {
				monsterList,
				config
			});
			handelAction$5(playerId, action, { shenjieData });
			handelAction$6(playerId, action, { npcList });
			handelAction$7(playerId, action, { npcList });
		} catch (error) {
			logger.error(error);
		}
	} catch (error) {
		logger.error(error);
	}
};
const executeBossBattleWithLock = async () => {
	const lockKey = keysLock.task("ActionsTask");
	const result = await withLock(lockKey, async () => {
		await startTask();
	}, {
		timeout: 25e3,
		retryDelay: 100,
		maxRetries: 0,
		enableRenewal: true,
		renewalInterval: 1e4
	});
	if (!result.success) logger.warn("ActionsTask lock failed:", result.error);
};
const ActionsTask = () => {
	const delay = Math.floor(Math.random() * 31) + 5;
	setTimeout(() => {
		executeBossBattleWithLock();
	}, delay * 1e3);
};

export { ActionsTask };