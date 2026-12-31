import { redis } from "../../../../model/api.js";
import Config_default from "../../../../model/Config.js";
import { getDataList } from "../../../../model/DataList.js";
import { getRedisKey } from "../../../../model/keys.js";
import { startAction } from "../../../../model/actionHelper.js";
import { Go, notUndAndNull } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/SecretPlace/SecretPlace/Gofairyrealm/res.ts
const regular = /^(#|＃|\/)?镇守仙境.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await Go(e)) return false;
	const player = await readPlayer(userId);
	let didian = e.MessageText.replace(/^(#|＃|\/)?镇守仙境/, "");
	didian = didian.trim();
	const weizhiRaw = (await getDataList("FairyRealm"))?.find((item) => item.name === didian);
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
	if ((await getDataList("Level1"))?.find((item) => item.level_id === player.level_id)?.level_id < 42 && player.lunhui === 0) return false;
	let dazhe = 1;
	if (await existNajieThing(userId, "杀神崖通行证", "道具") && player.魔道值 < 1 && (player.灵根.type === "转生" || player.level_id > 41) && didian === "杀神崖") {
		dazhe = 0;
		Send(Text(player.名号 + "使用了道具杀神崖通行证,本次仙境免费"));
		await addNajieThing(userId, "杀神崖通行证", "道具", -1);
	} else if (await existNajieThing(userId, "仙境优惠券", "道具") && player.魔道值 < 1 && (player.灵根.type === "转生" || player.level_id > 41)) {
		dazhe = .5;
		Send(Text(player.名号 + "使用了道具仙境优惠券,本次消耗减少50%"));
		await addNajieThing(userId, "仙境优惠券", "道具", -1);
	}
	const Price = weizhi.Price * dazhe;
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
	Send(Text("开始镇守" + didian + "," + time + "分钟后归来!"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };