import { redis } from "../../../../model/api.js";
import Config_default from "../../../../model/Config.js";
import { getDataList } from "../../../../model/DataList.js";
import { getRedisKey } from "../../../../model/keys.js";
import { startAction } from "../../../../model/actionHelper.js";
import { Go, notUndAndNull } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { addCoin, addExp } from "../../../../model/economy.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/SecretPlace/SecretPlace/Goforbiddenarea/res.ts
const regular = /^(#|＃|\/)?前往禁地.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return;
	if (!await Go(e)) return;
	const nowLevelId = (await getDataList("Level1"))?.find((item) => item.level_id === player.level_id)?.level_id;
	if (!nowLevelId || nowLevelId < 22) {
		Send(Text("没有达到化神之前还是不要去了"));
		return false;
	}
	let didian = e.MessageText.replace(/^(#|＃|\/)?前往禁地/, "");
	didian = didian.trim();
	const weizhiRaw = (await getDataList("ForbiddenArea"))?.find((item) => item.name === didian);
	if (!notUndAndNull(weizhiRaw)) return false;
	const weizhiUnknown = weizhiRaw;
	const guardWeizhi = (v) => {
		if (!v || typeof v !== "object") return false;
		const r = v;
		return typeof r.Price === "number" && typeof r.experience === "number" && typeof r.name === "string";
	};
	if (!guardWeizhi(weizhiUnknown)) return false;
	const weizhi = weizhiUnknown;
	if (player.灵石 < weizhi.Price) {
		Send(Text("没有灵石寸步难行,攒到" + weizhi.Price + "灵石才够哦~"));
		return false;
	}
	if (player.修为 < weizhi.experience) {
		Send(Text("你需要积累" + weizhi.experience + "修为，才能抵抗禁地魔气！"));
		return false;
	}
	const Price = weizhi.Price;
	await addCoin(userId, -Price);
	await addExp(userId, -weizhi.experience);
	const time = (await Config_default.getConfig("xiuxian", "xiuxian")).CD.forbiddenarea;
	const action_time = 6e4 * time;
	const arr = await startAction(userId, "禁地", action_time, {
		shutup: "1",
		working: "1",
		Place_action: "0",
		Place_actionplus: "1",
		power_up: "1",
		mojie: "1",
		xijie: "1",
		plant: "1",
		mine: "1",
		Place_address: weizhi,
		group_id: e.name === "message.create" ? e.ChannelId : void 0
	});
	await redis.set(getRedisKey(String(userId), "action"), JSON.stringify(arr));
	Send(Text("正在前往" + weizhi.name + "," + time + "分钟后归来!"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };