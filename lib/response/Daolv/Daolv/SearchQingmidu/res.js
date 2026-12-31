import { __PATH, keysByPath } from "../../../../model/keys.js";
import { sleep } from "../../../../model/common.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { findQinmidu } from "../../../../model/qinmidu.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/Daolv/Daolv/SearchQingmidu/res.ts
const regular = /^(#|＃|\/)?查询亲密度$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const A = e.UserId;
	let flag = 0;
	const msg = [];
	msg.push("\n-----qq----- -亲密度-");
	const playerList = await keysByPath(__PATH.player_path);
	for (let i = 0; i < playerList.length; i++) {
		const B = playerList[i];
		if (A === B) continue;
		const pd = await findQinmidu(A, B);
		if (pd === false) continue;
		flag++;
		msg.push(`\n${B}\t ${pd}`);
	}
	if (flag === 0) Send(Text("其实一个人也不错的"));
	else for (let i = 0; i < msg.length; i += 8) {
		Send(Text(msg.slice(i, i + 8).join("")));
		await sleep(500);
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };