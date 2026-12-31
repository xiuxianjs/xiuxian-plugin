import { keys } from "../../../model/keys.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../model/DataControl.js";
import "../../../model/index.js";
import mw, { selects } from "../../mw-captcha.js";
import { Text, useMessage } from "alemonjs";

// src/response/keys/move/res.ts
const regular = /^(#|＃|\/)?移除快捷/;
const res = onResponse(selects, async (e) => {
	if (!await getDataJSONParseByKey(keys.player(e.UserId))) return;
	const [message] = useMessage(e);
	const shortcuts = await getDataJSONParseByKey(keys.shortcut(e.UserId));
	if (!Array.isArray(shortcuts) || shortcuts.length === 0) {
		message.send(format(Text("您还没有设置任何快捷指令")));
		return;
	}
	const inputText = e.MessageText.replace(regular, "").trim();
	if (!inputText) {
		message.send(format(Text("请输入要移除的快捷指令编号，例如：移除快捷1")));
		return;
	}
	const index = parseInt(inputText);
	if (isNaN(index) || index < 1 || index > shortcuts.length) {
		message.send(format(Text(`快捷指令编号无效，请输入1-${shortcuts.length}之间的数字`)));
		return;
	}
	const removedShortcut = shortcuts.splice(index - 1, 1)[0];
	await setDataJSONStringifyByKey(keys.shortcut(e.UserId), shortcuts);
	const removedText = Array.isArray(removedShortcut) ? removedShortcut.join("，") : removedShortcut;
	message.send(format(Text(`快捷指令移除成功！已移除：${removedText}`)));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };