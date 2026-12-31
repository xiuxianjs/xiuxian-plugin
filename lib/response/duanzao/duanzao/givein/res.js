import { convert2integer } from "../../../../model/utils/number.js";
import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { looktripod, readMytripod, readTripod, writeDuanlu } from "../../../../model/duanzaofu.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { foundthing } from "../../../../model/cultivation.js";
import { readDanyao } from "../../../../model/danyao.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/duanzao/duanzao/givein/res.ts
const regular = /^(#|＃|\/)?熔炼.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (await looktripod(userId) !== 1) {
		Send(Text("请先去#炼器师能力评测,再来煅炉吧"));
		return false;
	}
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return;
	if (player.occupation !== "炼器师") {
		Send(Text("切换到炼器师后再来吧,宝贝"));
		return false;
	}
	const code = e.MessageText.replace(/^(#|＃|\/)?熔炼/, "").split("*");
	const thingName = code[0];
	const account = code[1];
	const parsedCount = convert2integer(account);
	const thing_acount = typeof parsedCount === "number" && !Number.isNaN(parsedCount) ? parsedCount : 1;
	const wupintype = await foundthing(thingName);
	if (!wupintype || wupintype.type !== "锻造") {
		Send(Text("凡界物品无法放入煅炉"));
		return false;
	}
	const mynumRaw = await existNajieThing(userId, thingName, "材料");
	if ((typeof mynumRaw === "number" ? mynumRaw : 0) < thing_acount) {
		Send(Text("材料不足,无法放入"));
		return false;
	}
	const tripod = await readMytripod(userId);
	if (tripod.状态 === 1) {
		Send(Text("正在炼制中,无法熔炼更多材料"));
		return false;
	}
	let num1 = 0;
	if (player.仙宠.type === "炼器") num1 = Math.trunc(player.仙宠.等级 / 33);
	const extraSlots = (await readDanyao(userId)).beiyong5 || 0;
	let num = 0;
	for (const item in tripod.数量) num += Number(tripod.数量[item]);
	const totalCapacity = tripod.容纳量 + num1 + Math.floor(player.occupation_level / 2) + extraSlots;
	const shengyu = totalCapacity - num - Number(thing_acount);
	if (num + Number(thing_acount) > totalCapacity) {
		Send(Text(`该煅炉当前只能容纳[${shengyu + Number(thing_acount)}]物品`));
		return false;
	}
	const newtripod = await readTripod();
	for (const item of newtripod) if (userId === item.qq) {
		item.材料.push(thingName);
		item.数量.push(thing_acount);
		await writeDuanlu(newtripod);
		await addNajieThing(userId, thingName, "材料", -thing_acount);
		const yongyou = num + Number(thing_acount);
		Send(Text(`熔炼成功,当前煅炉内拥有[${yongyou}]个材料,根据您现有等级,您还可以放入[${shengyu}]个材料`));
		return false;
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };