import { redis } from "../../../../model/api.js";
import Config_default from "../../../../model/Config.js";
import { getDataList } from "../../../../model/DataList.js";
import { getRedisKey } from "../../../../model/keys.js";
import { startAction } from "../../../../model/actionHelper.js";
import { Go, notUndAndNull } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import { addQinmidu, existHunyin, findDaolvQinmidu } from "../../../../model/qinmidu.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/SecretPlace/SecretPlace/Gosecretplace/res.ts
const regular = /^(#|＃|\/)?降临秘境.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await Go(e)) return false;
	const player = await readPlayer(userId);
	let didian = e.MessageText.replace(/^(#|＃|\/)?降临秘境/, "");
	didian = didian.trim();
	const weizhiRaw = (await getDataList("Didian"))?.find((item) => item.name === didian);
	if (!notUndAndNull(weizhiRaw)) return false;
	const weizhiUnknown = weizhiRaw;
	const guardWeizhi = (v) => {
		if (!v || typeof v !== "object") return false;
		const r = v;
		return typeof r.Price === "number" && typeof r.name === "string";
	};
	if (!guardWeizhi(weizhiUnknown)) return false;
	const weizhi = weizhiUnknown;
	if (player.灵石 < weizhi.Price) {
		Send(Text("没有灵石寸步难行,攒到" + weizhi.Price + "灵石才够哦~"));
		return false;
	}
	if (didian === "桃花岛") {
		const exist_B = await existHunyin(userId);
		if (!exist_B) {
			Send(Text("还请少侠找到道侣之后再来探索吧"));
			return false;
		}
		const qinmidu = await findDaolvQinmidu(userId);
		if (typeof qinmidu === "number" && qinmidu < 550) {
			Send(Text("少侠还是先和道侣再联络联络感情吧"));
			return false;
		}
		await addQinmidu(userId, exist_B, -50);
	}
	const Price = weizhi.Price;
	await addCoin(userId, -Price);
	const time = (await Config_default.getConfig("xiuxian", "xiuxian")).CD.secretplace;
	const action_time = 6e4 * time;
	const arr = await startAction(userId, "历练", action_time, {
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
	Send(Text("开始降临" + didian + "," + time + "分钟后归来!"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };