import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import mw, { selects } from "../../../mw-captcha.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/TreasureCabinet/gonxian/res.ts
const regular = /^(#|＃|\/)?我的贡献$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return false;
	if (!isKeys(player["宗门"], ["lingshi_donate"])) {
		Send(Text("你尚未加入宗门"));
		return false;
	}
	const playerGuild = player["宗门"];
	if (!playerGuild.lingshi_donate) playerGuild.lingshi_donate = 0;
	if (playerGuild.lingshi_donate < 0) playerGuild.lingshi_donate = 0;
	const gonxianzhi = Math.trunc(playerGuild.lingshi_donate / 1e4);
	Send(Text("你为宗门的贡献值为[" + gonxianzhi + "],可以在#宗门藏宝阁 使用贡献值兑换宗门物品,感谢您对宗门做出的贡献"));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };