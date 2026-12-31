import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserStart/Set_sex/res.ts
const regular = /^(#|＃|\/)?设置性别.*$/;
function normalizeGender(input) {
	const v = input.trim();
	if (v === "男" || v === "女") return v;
	return null;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (player.sex && player.sex !== "0") {
		Send(Text("每个存档仅可设置一次性别！"));
		return false;
	}
	const gender = normalizeGender(e.MessageText.replace(/^(#|＃|\/)?设置性别/, ""));
	if (!gender) {
		Send(Text("用法: #设置性别男 或 #设置性别女"));
		return false;
	}
	player.sex = gender === "男" ? "2" : "1";
	setDataJSONStringifyByKey(keys.player(userId), player);
	Send(Text(`${player.名号}的性别已成功设置为 ${gender}。`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };