import { keysAction } from "../../../../model/keys.js";
import { delDataByKey } from "../../../../model/DataControl.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useMention, useSend } from "alemonjs";

// src/response/AdminSuper/AdminSuper/relieve/res.ts
const regular = /^(#|＃|\/)?解封.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) return;
	const [mention] = useMention(e);
	const res = await mention.findOne();
	const target = res?.data;
	if (!target || res.code !== 2e3) return;
	const qq = target.UserId;
	if (!await existplayer(qq)) return;
	delDataByKey(keysAction.gameAction(qq));
	delDataByKey(keysAction.action(qq));
	Send(Text("已强制解除"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };