import { existplayer, readNajie } from "../../../../model/xiuxiandata.js";
import { foundthing } from "../../../../model/cultivation.js";
import { updateBagThing } from "../../../../model/najie.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserSellAll/locked/res.ts
const regular = /^(#|＃|\/)?(锁定|解锁).*$/;
function parseCommand(raw) {
	const msg = raw.replace(/^(#|＃|\/)?/, "").trim();
	return {
		action: msg.slice(0, 2),
		rest: msg.slice(2)
	};
}
const PINJI_MAP = {
	劣: 0,
	普: 1,
	优: 2,
	精: 3,
	极: 4,
	绝: 5,
	顶: 6
};
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const { action, rest } = parseCommand(e.MessageText);
	if (!["锁定", "解锁"].includes(action)) return false;
	const parts = rest.split("*").map((s) => s.trim()).filter(Boolean);
	if (!parts[0]) {
		Send(Text("未指定物品名称或序号"));
		return false;
	}
	let thingName = parts[0];
	let qualityToken = parts[1] || "";
	const najie = await readNajie(userId);
	const index = Number(thingName);
	if (Number.isFinite(index) && index >= 0) {
		if (index > 1e3) {
			const pet = najie.仙宠?.[index - 1001];
			if (!pet) {
				Send(Text("仙宠代号输入有误"));
				return false;
			}
			thingName = pet.name;
		} else if (index > 100) {
			const equip = najie.装备?.[index - 101];
			if (!equip) {
				Send(Text("装备代号输入有误"));
				return false;
			}
			thingName = equip.name;
			if (equip.pinji !== void 0) qualityToken = String(equip.pinji);
		}
	}
	const thingDef = await foundthing(thingName);
	if (!thingDef) {
		Send(Text(`不存在的物品: ${thingName}`));
		return false;
	}
	const thingPinji = PINJI_MAP[qualityToken];
	const pinjiNum = typeof thingPinji === "number" ? thingPinji : 0;
	const category = String(thingDef.class);
	if (await updateBagThing(userId, thingName, category, pinjiNum, action === "锁定" ? 1 : 0)) {
		Send(Text(`${category}:${thingName}${action === "锁定" ? "已锁定" : "已解锁"}`));
		return false;
	}
	Send(Text(`你没有【${thingName}】这样的${category}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };