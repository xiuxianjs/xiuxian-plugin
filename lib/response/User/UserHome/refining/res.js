import { existplayer, readNajie } from "../../../../model/xiuxiandata.js";
import { addNajieThing } from "../../../../model/najie.js";
import { foundthing } from "../../../../model/cultivation.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserHome/refining/res.ts
const regular = /^(#|＃|\/)?打磨\S+\*\S+$/;
const PINJI_MAP = {
	劣: 0,
	普: 1,
	优: 2,
	精: 3,
	极: 4,
	绝: 5,
	顶: 6
};
function parsePinji(raw) {
	if (!raw) return;
	if (raw in PINJI_MAP) return PINJI_MAP[raw];
	const n = Number(raw);
	return Number.isInteger(n) && n >= 0 && n <= 6 ? n : void 0;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const parts = e.MessageText.replace(/^(#|＃|\/)?打磨/, "").trim().split("*").map((s) => s.trim()).filter(Boolean);
	if (parts.length < 2) {
		Send(Text("格式：打磨 装备名*品级 例：打磨 斩仙剑*优"));
		return false;
	}
	const thingName = parts[0];
	const pinjiInput = parsePinji(parts[1]);
	if (pinjiInput === void 0) {
		Send(Text(`未知品级：${parts[1]}`));
		return false;
	}
	if (pinjiInput >= 6) {
		Send(Text(`${thingName}(${parts[1]})已是最高品级，无法继续打磨`));
		return false;
	}
	const thingDef = await foundthing(thingName);
	if (!thingDef) {
		Send(Text(`你在瞎说啥呢? 哪来的【${thingName}】?`));
		return false;
	}
	const atk = Number(thingDef.atk || 0);
	const def = Number(thingDef.def || 0);
	const hp = Number(thingDef.HP || 0);
	if (atk < 10 && def < 10 && hp < 10) {
		Send(Text(`${thingName}(${parts[1]})不支持打磨`));
		return false;
	}
	const najie = await readNajie(userId);
	if (!najie) return false;
	const count = (najie.装备 || []).filter((i) => i.name === thingName && (i.pinji ?? -1) === pinjiInput).length;
	if (count < 3) {
		Send(Text(`需要同品级装备 3 件，你只有 ${thingName}(${parts[1]}) x${count}`));
		return false;
	}
	await addNajieThing(userId, thingName, "装备", -3, pinjiInput);
	await addNajieThing(userId, thingName, "装备", 1, pinjiInput + 1);
	Send(Text(`打磨成功！${thingName} 品级 ${parts[1]} -> ${pinjiInput + 1}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };