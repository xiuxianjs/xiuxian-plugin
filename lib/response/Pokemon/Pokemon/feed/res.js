import { convert2integer } from "../../../../model/utils/number.js";
import "../../../../model/index.js";
import { notUndAndNull } from "../../../../model/common.js";
import { existplayer, readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataList } from "../../../../model/DataList.js";
import { Text, useSend } from "alemonjs";

// src/response/Pokemon/Pokemon/feed/res.ts
const regular = /^(#|＃|\/)?喂给仙宠.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (!player.仙宠) {
		Send(Text("你没有仙宠"));
		return false;
	}
	const code = e.MessageText.replace(/^(#|＃|\/)?喂给仙宠/, "").split("*");
	const thingName = code[0];
	const thingValue = convert2integer(code[1]);
	const ifexist = (await getDataList("Xianchonkouliang")).find((item) => item.name === thingName);
	if (!notUndAndNull(ifexist)) {
		Send(Text("此乃凡物,仙宠不吃" + thingName));
		return false;
	}
	if (!player.仙宠.等级上限) {
		for (const item of ["Xianchon", "Changzhuxianchon"]) {
			const i = (await getDataList(item)).find((x) => x.name === player.仙宠.name);
			if (i) {
				player.仙宠.等级上限 = i.等级上限;
				break;
			}
		}
		if (!notUndAndNull(player.仙宠.等级上限)) {
			Send(Text("存档出错，请联系管理员"));
			return false;
		}
	}
	if (player.仙宠.等级 === player.仙宠.等级上限 && player.仙宠.品级 !== "仙灵") {
		Send(Text("等级已达到上限,请主人尽快为仙宠突破品级"));
		return false;
	}
	if (player.仙宠.品级 === "仙灵" && player.仙宠.等级 === player.仙宠.等级上限) {
		Send(Text("您的仙宠已达到天赋极限"));
		return false;
	}
	const thingQuantity = await existNajieThing(userId, thingName, "仙宠口粮") || 0;
	if (thingQuantity < thingValue || !thingQuantity) {
		Send(Text(`【${thingName}】数量不足`));
		return false;
	}
	await addNajieThing(userId, thingName, "仙宠口粮", -thingValue);
	let jiachen = +ifexist.level * thingValue;
	if (jiachen > player.仙宠.等级上限 - player.仙宠.等级) jiachen = player.仙宠.等级上限 - player.仙宠.等级;
	player.仙宠.加成 += jiachen * player.仙宠.每级增加;
	if (player.仙宠.type === "修炼") player.修炼效率提升 += jiachen * player.仙宠.每级增加;
	if (player.仙宠.type === "幸运") player.幸运 += jiachen * player.仙宠.每级增加;
	if (player.仙宠.等级上限 > player.仙宠.等级 + jiachen) player.仙宠.等级 += jiachen;
	else {
		if (player.仙宠.品级 === "仙灵") Send(Text("您的仙宠已达到天赋极限"));
		else Send(Text("等级.已达到上限,请主人尽快为仙宠突破品级"));
		player.仙宠.等级 = player.仙宠.等级上限;
	}
	await writePlayer(userId, player);
	Send(Text(`喂养成功，仙宠的等级增加了${jiachen},当前为${player.仙宠.等级}`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };