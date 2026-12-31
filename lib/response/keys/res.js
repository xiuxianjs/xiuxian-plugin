import { keys } from "../../model/keys.js";
import { getDataJSONParseByKey } from "../../model/DataControl.js";
import { isUserMonthCard } from "../../model/currency.js";
import "../../model/index.js";
import mw, { selects } from "../mw-captcha.js";
import { Text, expendCycle, useMessage } from "alemonjs";
import _ from "lodash";

// src/response/keys/res.ts
const regular = /^(#|＃|\/)?快捷\d+/;
const res = onResponse(selects, async (e) => {
	if (!await getDataJSONParseByKey(keys.player(e.UserId))) return;
	const [message] = useMessage(e);
	if (!await isUserMonthCard(e.UserId)) {
		message.send(format(Text("暂无该权益")));
		return;
	}
	const shortcuts = await getDataJSONParseByKey(keys.shortcut(e.UserId));
	if (!Array.isArray(shortcuts) || shortcuts.length === 0) {
		message.send(format(Text("您还没有设置任何快捷指令，请先使用\"快捷帮助\"查看使用方法")));
		return;
	}
	const match = e.MessageText.match(/^(#|＃|\/)?快捷(\d+)$/);
	if (!match) {
		message.send(format(Text("快捷指令格式错误，请使用\"快捷+编号\"的格式，例如：快捷1")));
		return;
	}
	const index = parseInt(match[2]);
	if (index < 1 || index > shortcuts.length) {
		message.send(format(Text(`快捷指令编号无效，请输入1-${shortcuts.length}之间的数字`)));
		return;
	}
	const texts = shortcuts[index - 1];
	if (!Array.isArray(texts) || texts.length === 0) {
		message.send(format(Text("该快捷指令为空，请重新设置")));
		return;
	}
	message.send(format(Text(`开始执行快捷指令： ${texts.join("，")}`)));
	for (let i = 0; i < texts.length; i++) {
		const text = texts[i];
		setTimeout(() => {
			const event = _.cloneDeep(e);
			event.MessageText = text;
			Object.defineProperty(event, "value", { get() {
				return e.value;
			} });
			expendCycle(event, e.name);
		}, (i + 1) * 3600);
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };