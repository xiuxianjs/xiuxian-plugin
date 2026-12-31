import "../../../../model/index.js";
import { stopActionWithSuffix } from "../../../../model/actionHelper.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { looktripod, readTripod, writeDuanlu } from "../../../../model/duanzaofu.js";
import { setValue, userKey } from "../../../../model/utils/redisHelper.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/duanzao/duanzao/clearthat/res.ts
const regular = /^(#|＃|\/)?清空锻炉/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (await looktripod(userId) === 1) {
		const newtripod = await readTripod();
		for (const item of newtripod) if (userId === item.qq) {
			item.材料 = [];
			item.数量 = [];
			item.TIME = 0;
			item.时长 = 3e4;
			item.状态 = 0;
			item.预计时长 = 0;
			await writeDuanlu(newtripod);
			await stopActionWithSuffix(userId, "action10");
			await setValue(userKey(userId, "action10"), null);
			Send(Text("材料成功清除"));
			return false;
		}
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };