import "../../../../model/index.js";
import { formatRemaining, isActionRunning, readActionWithSuffix, remainingMs, startActionWithSuffix } from "../../../../model/actionHelper.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { looktripod, readTripod, writeDuanlu } from "../../../../model/duanzaofu.js";
import { readDanyao, writeDanyao } from "../../../../model/danyao.js";
import { setValue, userKey } from "../../../../model/utils/redisHelper.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/duanzao/duanzao/startit/res.ts
const regular = /^(#|＃|\/)?开始炼制/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (await looktripod(userId) !== 1) {
		Send(Text("请先去#炼器师能力评测,再来锻造吧"));
		return false;
	}
	const newtripod = await readTripod();
	for (const item of newtripod) if (userId === item.qq) {
		if (item.材料.length === 0) {
			Send(Text("炉子为空,无法炼制"));
			return false;
		}
		const action = await readActionWithSuffix(userId, "action10");
		if (isActionRunning(action)) {
			Send(Text(`正在${action.action}中，剩余时间:${formatRemaining(remainingMs(action))}`));
			return false;
		}
		item.状态 = 1;
		item.TIME = Date.now();
		await writeDuanlu(newtripod);
		const arr = await startActionWithSuffix(userId, "action10", "锻造", 108e5, {});
		const dy = await readDanyao(userId);
		if (dy.xingyun >= 1) {
			dy.xingyun--;
			if (dy.xingyun === 0) dy.beiyong5 = 0;
		}
		await writeDanyao(userId, dy);
		await setValue(userKey(userId, "action10"), arr);
		Send(Text("现在开始锻造武器,最少需锻造30分钟,高级装备需要更多温养时间"));
		return false;
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };