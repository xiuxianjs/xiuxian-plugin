import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { Go } from "../../../../model/common.js";
import { readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { withLock } from "../../../../model/locks.js";
import { Text, useSend } from "alemonjs";

// src/response/Occupation/Occupation/chose_occupation2/res.ts
const regular = /^(#|＃|\/)?转换副职$/;
/**
* 转换副职指令处理（带分布式锁）
*
* 为避免并发请求导致主副职业互换时出现数据错乱（两个职业变成一个），
* 这里对每位玩家的“转换副职”操作施加分布式锁，保证同一时间仅有一个转换流程进行。
* 锁键使用 `occupation_convert:${usrId}`，锁超时为 5 秒，不重试。
*/
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const usrId = e.UserId;
	if (!await Go(e)) return false;
	const lockKey = `occupation_convert:${usrId}`;
	if (!(await withLock(lockKey, async () => {
		const player = await readPlayer(usrId);
		if (!player) return false;
		const action = await getDataJSONParseByKey(keys.fuzhi(usrId));
		if (!action) return false;
		const a = action.职业名;
		const b = action.职业经验;
		const c = action.职业等级;
		action.职业名 = player.occupation;
		action.职业经验 = player.occupation_exp;
		action.职业等级 = player.occupation_level;
		player.occupation = a;
		player.occupation_exp = b;
		player.occupation_level = c;
		await setDataJSONStringifyByKey(keys.fuzhi(usrId), action);
		await writePlayer(usrId, player);
		Send(Text(`恭喜${player.名号}转职为[${player.occupation}],您的副职为${action.职业名}`));
		return true;
	}, {
		timeout: 5e3,
		retryDelay: 100,
		maxRetries: 0
	})).success) {
		Send(Text("正在进行职业转换，请稍后再试"));
		return false;
	}
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };