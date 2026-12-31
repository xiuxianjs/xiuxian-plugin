import "../../../../model/index.js";
import { getDataByKey, getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { keysAction, keysLock } from "../../../../model/keys.js";
import { WorldBossBattle, WorldBossBattleInfo, bossStatus, isBossWord2 } from "../../../../model/boss.js";
import mw from "../../../mw-captcha.js";
import { acquireLock, releaseLock, withLock } from "../../../../model/locks.js";
import { Text, useSend } from "alemonjs";

// src/response/Boss/BOSS2/WorldBossBattle/res.ts
const selects = onSelects(["message.create"]);
const regular = /^(#|＃|\/)?讨伐金角大王$/;
function toInt(v, d = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.trunc(n) : d;
}
const isLevelMaxLimit = (levelId, lunhui) => {
	return levelId > 41 || lunhui > 0;
};
const BOSS_LOCK_CONFIG = {
	timeout: 3e4,
	retryDelay: 100,
	maxRetries: 5,
	enableRenewal: true,
	renewalInterval: 1e4
};
const executeBossBattleWithLock = (e, userId, player, boss) => {
	const lockKey = keysLock.boss("boss2");
	return withLock(lockKey, async () => {
		await WorldBossBattle(e, {
			userId,
			player,
			boss,
			key: "2",
			endLingshi: 5e5,
			averageLingshi: 1e5
		});
	}, BOSS_LOCK_CONFIG);
};
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const userLockKey = `user_boss_battle:${userId}`;
	const userLockResult = await acquireLock(userLockKey, {
		timeout: 1e4,
		retryDelay: 50,
		maxRetries: 3,
		enableRenewal: false
	});
	if (!userLockResult.acquired) {
		Send(Text("操作过于频繁，请稍后再试"));
		return false;
	}
	try {
		const player = await readPlayer(userId);
		if (!player) {
			Send(Text("区区凡人，也想参与此等战斗中吗？"));
			return false;
		}
		if (!await isBossWord2()) {
			Send(Text("金角大王未刷新"));
			return;
		}
		if (isLevelMaxLimit(player.level_id, player.lunhui)) {
			Send(Text("仙人不得下凡"));
			return false;
		}
		if (player.level_id < 22) {
			Send(Text("修为至少达到化神初期才能参与挑战"));
			return false;
		}
		const action = await getDataJSONParseByKey(keysAction.action(userId));
		if (action?.end_time && Date.now() <= action.end_time) {
			const remain = action.end_time - Date.now();
			const m = Math.floor(remain / 6e4);
			const s = Math.floor(remain % 6e4 / 1e3);
			Send(Text(`正在${action.action || "行动"}中,剩余时间:${m}分${s}秒`));
			return false;
		}
		if (player.当前血量 <= player.血量上限 * .1) {
			Send(Text("还是先疗伤吧，别急着参战了"));
			return false;
		}
		if (WorldBossBattleInfo.CD[userId]) {
			const seconds = Math.trunc((3e5 - (Date.now() - WorldBossBattleInfo.CD[userId])) / 1e3);
			if (seconds <= 300 && seconds >= 0) {
				Send(Text(`刚刚一战消耗了太多气力，还是先歇息一会儿吧~(剩余${seconds}秒)`));
				return false;
			}
		}
		const bossStatusResult = await bossStatus("2");
		if (bossStatusResult === "dead") {
			Send(Text("金角大王已经被击败了，请等待下次刷新"));
			return;
		} else if (bossStatusResult === "initializing") {
			Send(Text("金角大王正在初始化，请稍后"));
			return;
		}
		const now = Date.now();
		const fightCdMs = 3e5;
		const lastTime = toInt(await getDataByKey(keysAction.bossCD(userId)));
		if (now < lastTime + fightCdMs) {
			const remain = lastTime + fightCdMs - now;
			const m = Math.trunc(remain / 6e4);
			const s = Math.trunc(remain % 6e4 / 1e3);
			Send(Text(`正在CD中，剩余cd:  ${m}分 ${s}秒`));
			return false;
		}
		try {
			await executeBossBattleWithLock(e, userId, player, {
				名号: "金角大王幻影",
				攻击: Math.floor(player.攻击 * (.8 + .4 * Math.random())),
				防御: Math.floor(player.防御 * (.8 + .4 * Math.random())),
				当前血量: Math.floor(player.血量上限 * (.8 + .4 * Math.random())),
				暴击率: player.暴击率,
				灵根: player.灵根,
				法球倍率: player.灵根?.法球倍率
			});
		} catch (error) {
			logger.error("Boss战斗执行失败:", error);
			Send(Text("战斗过程中出现异常，请稍后重试"));
			return false;
		}
		return false;
	} finally {
		if (userLockResult.value) await releaseLock(userLockKey, userLockResult.value);
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };