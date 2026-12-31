import { __PATH, keysByPath } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { stopActionWithSuffix } from "../../../../model/actionHelper.js";
import { writeDuanlu } from "../../../../model/duanzaofu.js";
import { setValue, userKey } from "../../../../model/utils/redisHelper.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/duanzao/duanzao/all_clearthat/res.ts
const regular = /^(#|＃|\/)?全体清空锻炉/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) return false;
	await writeDuanlu([]);
	const playerList = await keysByPath(__PATH.player_path);
	for (const playerId of playerList) {
		await stopActionWithSuffix(playerId, "action10");
		await setValue(userKey(playerId, "action10"), null);
	}
	Send(Text("清除完成"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };