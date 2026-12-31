import "../../../../model/index.js";
import { delDataByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { getPlayerAction } from "../../../../model/common.js";
import { calcEffectiveMinutes, plantJiesuan } from "../../../../model/actions/occupation.js";
import { withLock } from "../../../../model/locks.js";
import mw, { selects } from "../../../mw-captcha.js";
import { keysAction } from "../../../../model/keys.js";

// src/response/Occupation/Occupation/plant_back/res.ts
const regular = /^(#|＃|\/)?结束采药$/;
const res = onResponse(selects, async (e) => {
	const lockKey = `plant_settlement_${e.UserId}`;
	if (!(await withLock(lockKey, async () => {
		const raw = await getPlayerAction(e.UserId);
		if (!raw) return;
		if (raw.action === "空闲") return;
		if (raw.plant === "1") return;
		if (raw.is_jiesuan === 1) return;
		const start_time = raw.end_time - raw.time;
		const now = Date.now();
		const effective = calcEffectiveMinutes(start_time, raw.end_time, now);
		if (e.name === "message.create") await plantJiesuan(e.UserId, effective, e.ChannelId);
		else await plantJiesuan(e.UserId, effective);
		const updatedAction = {
			...raw,
			is_jiesuan: 1
		};
		await setDataJSONStringifyByKey(keysAction.action(e.UserId), updatedAction);
		setTimeout(() => {
			delDataByKey(keysAction.action(e.UserId));
		}, 1e3);
	}, {
		timeout: 5e3,
		maxRetries: 0
	})).success) return false;
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };