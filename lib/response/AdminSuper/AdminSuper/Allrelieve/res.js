import { __PATH, keysAction, keysByPath } from "../../../../model/keys.js";
import { delDataByKey } from "../../../../model/DataControl.js";
import mw, { selects } from "../../../mw-captcha.js";
import "../../../../model/index.js";
import { Text, useSend } from "alemonjs";

// src/response/AdminSuper/AdminSuper/Allrelieve/res.ts
const regular = /^(#|＃|\/)?解除所有$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) return;
	Send(Text("开始行动！"));
	const playerList = await keysByPath(__PATH.player_path);
	for (const playerId of playerList) {
		delDataByKey(keysAction.gameAction(playerId));
		delDataByKey(keysAction.action(playerId));
	}
	Send(Text("行动结束！"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };