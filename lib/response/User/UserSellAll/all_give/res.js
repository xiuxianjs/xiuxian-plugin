import { keys } from "../../../../model/keys.js";
import { getAppConfig } from "../../../../model/Config.js";
import "../../../../model/index.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing } from "../../../../model/najie.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { Text, useMention, useSend } from "alemonjs";

// src/response/User/UserSellAll/all_give/res.ts
const regular = /^(#|＃|\/)?一键赠送([\u4e00-\u9fa5]+)?$/;
const ALL_TYPES = [
	"装备",
	"丹药",
	"道具",
	"功法",
	"草药",
	"材料",
	"仙宠",
	"仙宠口粮"
];
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const UserIdA = e.UserId;
	if (!getAppConfig()?.open_give) {
		Send(Text("该功能优化中……"));
		return;
	}
	if (!await existplayer(UserIdA)) return false;
	const [mention] = useMention(e);
	const res = await mention.findOne();
	const target = res?.data;
	if (!target || res.code !== 2e3) return false;
	const userIdB = target.UserId;
	if (!await existplayer(userIdB)) {
		Send(Text("此人尚未踏入仙途"));
		return false;
	}
	const typeArg = (e.MessageText.match(/一键赠送([\u4e00-\u9fa5]+)?$/) ?? [])[1];
	let targetTypes;
	if (!typeArg) targetTypes = ALL_TYPES;
	else {
		targetTypes = typeArg.split("").filter((t) => ALL_TYPES.includes(t) || ALL_TYPES.includes(t + "宠口粮"));
		if (targetTypes.length === 0) {
			Send(Text("物品类型错误，仅支持：" + ALL_TYPES.join("、")));
			return false;
		}
	}
	const najieDataA = await getDataJSONParseByKey(keys.najie(UserIdA));
	if (!najieDataA) return;
	const sendTypes = [];
	const nothingToSend = [];
	for (const type of targetTypes) {
		const items = najieDataA[type];
		if (!Array.isArray(items)) continue;
		if (!items.length) {
			nothingToSend.push(type);
			continue;
		}
		let sent = false;
		for (const l of items) if (l?.islockd === 0 && Number(l.数量) > 0) {
			const quantity = Number(l.数量);
			if (type === "装备" || type === "仙宠") {
				await addNajieThing(userIdB, l, l.class, quantity, l.pinji);
				await addNajieThing(UserIdA, l, l.class, -quantity, l.pinji);
			} else {
				await addNajieThing(UserIdA, l.name, l.class, -quantity);
				await addNajieThing(userIdB, l.name, l.class, quantity);
			}
			sent = true;
		}
		if (sent) sendTypes.push(type);
		else nothingToSend.push(type);
	}
	let msg = "";
	if (sendTypes.length) msg += `已赠送：${sendTypes.join("、")}\n`;
	if (nothingToSend.length) msg += `无可赠送：${nothingToSend.join("、")}`;
	Send(Text(msg.trim() || "一键赠送完成"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };