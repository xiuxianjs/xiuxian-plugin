import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { redis } from "../../../../model/api.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/AdminSuper/AdminSuper/jiesan_ass/res.ts
const regular = /^(#|＃|\/)?解散宗门.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) return false;
	const didian = e.MessageText.replace(/^(#|＃|\/)?解散宗门/, "").trim();
	if (!didian) {
		Send(Text("请输入要解散的宗门名称"));
		return false;
	}
	const ass = await getDataJSONParseByKey(keys.association(didian));
	if (!ass) return;
	if (!Array.isArray(ass.所有成员)) {
		Send(Text("未找到该宗门成员信息"));
		return;
	}
	const members = ass.所有成员;
	Promise.all(members.map(async (qq) => {
		const player = await readPlayer(qq);
		if (!player) return;
		if (player.宗门) {
			delete player.宗门;
			await writePlayer(qq, player);
		}
	})).finally(() => {
		redis.del(keys.association(didian));
		Send(Text("解散成功!"));
	});
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };