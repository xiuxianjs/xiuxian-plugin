import { existplayer } from "../../../../model/xiuxiandata.js";
import { looktripod, readMytripod } from "../../../../model/duanzaofu.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/duanzao/duanzao/mytript/res.ts
const regular = /^(#|＃|\/)?我的锻炉/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (await looktripod(userId) !== 1) {
		Send(Text("请先去#炼器师能力评测,再来煅炉吧"));
		return false;
	}
	const a = await readMytripod(userId);
	if (a.材料.length === 0) {
		Send(Text("锻炉里空空如也,没什么好看的"));
		return false;
	}
	const shuju = [];
	const shuju2 = [];
	let xuanze = 0;
	let b = "您的锻炉里,拥有\n";
	for (const item in a.材料) {
		for (const item1 in shuju) if (shuju[item1] === a.材料[item]) {
			shuju2[item1] = shuju2[item1] * 1 + a.数量[item] * 1;
			xuanze = 1;
		}
		if (xuanze === 0) {
			shuju.push(a.材料[item]);
			shuju2.push(a.数量[item]);
		} else xuanze = 0;
	}
	for (const item2 in shuju) b += shuju[item2] + shuju2[item2] + "个\n";
	Send(Text(b));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };