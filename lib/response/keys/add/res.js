import { keys } from "../../../model/keys.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../model/DataControl.js";
import { isUserMonthCard } from "../../../model/currency.js";
import "../../../model/index.js";
import mw, { selects } from "../../mw-captcha.js";
import { cmdMax, lengthMax } from "../config.js";
import { Text, useMessage } from "alemonjs";

// src/response/keys/add/res.ts
const regular = /^(#|＃|\/)?添加快捷/;
const res = onResponse(selects, async (e) => {
	if (!await getDataJSONParseByKey(keys.player(e.UserId))) return;
	const [message] = useMessage(e);
	if (!await isUserMonthCard(e.UserId)) {
		message.send(format(Text("暂无该权益")));
		return;
	}
	const shortcuts = await getDataJSONParseByKey(keys.shortcut(e.UserId));
	if (Array.isArray(shortcuts) && shortcuts?.length >= 9) {
		message.send(format(Text("快捷指令已满，无法添加新快捷指令")));
		return;
	}
	const cmds = Array.isArray(shortcuts) ? shortcuts : [];
	const texts = e.MessageText.replace(regular, "").split(/[,，]/).map((v) => v.trim()).filter((v) => !!v);
	if (texts.length < 1 || texts.length > 4) {
		message.send(format(Text(`指令数量不合法，必须为1-${4}个`)));
		return;
	}
	if (texts.some((text) => /快捷/.test(text))) {
		message.send(format(Text("非法指令")));
		return;
	}
	cmds.push(texts);
	await setDataJSONStringifyByKey(keys.shortcut(e.UserId), cmds);
	message.send(format(Text(`快捷指令添加成功:${texts.join("，")}`)));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };