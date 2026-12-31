import { keys } from "../../../model/keys.js";
import { getDataJSONParseByKey } from "../../../model/DataControl.js";
import "../../../model/index.js";
import mw, { selects } from "../../mw-captcha.js";
import { cmdMax, lengthMax } from "../config.js";
import { Text, useMessage } from "alemonjs";

// src/response/keys/help/res.ts
const regular = /^(#|＃|\/)?快捷帮助/;
const res = onResponse(selects, async (e) => {
	if (!await getDataJSONParseByKey(keys.player(e.UserId))) return;
	const [message] = useMessage(e);
	const shortcuts = await getDataJSONParseByKey(keys.shortcut(e.UserId));
	let helpText = "📋 快捷指令使用说明：\n\n";
	helpText += "🔧 添加快捷指令：\n";
	helpText += "格式：添加快捷 指令1,指令2,指令3\n";
	helpText += "示例：添加快捷 修炼,打坐,炼丹\n\n";
	helpText += "🗑️ 移除快捷指令：\n";
	helpText += "格式：移除快捷 编号\n";
	helpText += "示例：移除快捷1\n\n";
	helpText += "⚡ 使用快捷指令：\n";
	helpText += "格式：快捷+编号\n";
	helpText += "示例：快捷1\n\n";
	helpText += "📊 当前快捷指令列表：\n";
	if (Array.isArray(shortcuts) && shortcuts.length > 0) shortcuts.forEach((shortcut, index) => {
		const shortcutText = Array.isArray(shortcut) ? shortcut.join("，") : shortcut;
		helpText += `${index + 1}. ${shortcutText}\n`;
	});
	else helpText += "暂无快捷指令\n";
	helpText += "\n💡 提示：\n";
	helpText += `- 最多可设置${9}个快捷指令\n`;
	helpText += `- 每个快捷指令最多包含${4}个命令\n`;
	helpText += "- 命令之间用逗号分隔\n";
	helpText += "- 指令按前后顺序执行";
	message.send(format(Text(helpText)));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };