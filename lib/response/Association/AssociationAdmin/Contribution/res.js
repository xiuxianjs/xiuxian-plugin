import "../../../../model/index.js";
import { keys } from "../../../../model/keys.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/AssociationAdmin/Contribution/res.ts
const regular = /^(#|＃|\/)?查看宗门贡献$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家不存在"));
		return false;
	}
	if (!player.宗门) {
		Send(Text("玩家未加入宗门"));
		return false;
	}
	if (![
		"宗主",
		"副宗主",
		"长老"
	].includes(player.宗门.职位)) {
		Send(Text("您没有权限查看宗门贡献"));
		return false;
	}
	const ass = await getDataJSONParseByKey(keys.association(player.宗门.宗门名称));
	if (!ass) {
		Send(Text("宗门不存在"));
		return false;
	}
	const allMembers = ass.所有成员;
	const list = [];
	for (const member of allMembers) {
		const user = await readPlayer(member);
		if (!user?.宗门) continue;
		const money = user.宗门.lingshi_donate ?? 0;
		list.push({
			name: user.名号,
			contribution: Math.trunc(money / 1e4)
		});
	}
	list.sort((a, b) => b.contribution - a.contribution);
	const msg = list.map((item) => `${item.name} : ${item.contribution}`).join("\n");
	Send(Text("名号     宗门贡献\n" + msg));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };