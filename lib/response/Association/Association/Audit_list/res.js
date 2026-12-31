import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { notUndAndNull } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { redis } from "../../../../model/api.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/Association/Audit_list/res.ts
const regular = /^(#|＃|\/)?宗门审核列表$/;
const filterExpiredAudits = (auditList) => {
	const now = Date.now();
	const sevenDays = 6048e5;
	return auditList.filter((record) => now - record.applyTime < sevenDays);
};
const formatTime = (timestamp) => {
	const date = new Date(timestamp);
	return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return;
	if (!notUndAndNull(player?.宗门)) {
		Send(Text("你还没有加入宗门"));
		return;
	}
	if (!isKeys(player.宗门, ["宗门名称", "职位"])) {
		Send(Text("宗门信息不完整"));
		return;
	}
	const guildInfo = player.宗门;
	const role = guildInfo.职位;
	if (role !== "宗主" && role !== "副宗主" && role !== "长老") {
		Send(Text("只有长老及以上职位才能查看审核列表"));
		return;
	}
	const auditListStr = await redis.get(keys.associationAudit(guildInfo.宗门名称));
	if (!auditListStr) {
		Send(Text("当前没有待审核的申请"));
		return;
	}
	let auditList = [];
	try {
		auditList = JSON.parse(auditListStr);
	} catch (error) {
		console.error("审核列表数据异常:", error);
		Send(Text("审核列表数据异常"));
		return;
	}
	const validAudits = filterExpiredAudits(auditList);
	if (validAudits.length === 0) {
		await redis.del(keys.associationAudit(guildInfo.宗门名称));
		Send(Text("当前没有待审核的申请"));
		return;
	}
	if (validAudits.length !== auditList.length) await redis.set(keys.associationAudit(guildInfo.宗门名称), JSON.stringify(validAudits));
	let message = `【${guildInfo.宗门名称}审核列表】\n\n`;
	validAudits.forEach((record, index) => {
		message += `${index + 1}. ${record.name}\n`;
		message += `   QQ: ${record.userId}\n`;
		message += `   练气: ${record.level} | 炼体: ${record.physique}\n`;
		message += `   申请时间: ${formatTime(record.applyTime)}\n\n`;
	});
	message += "使用\"#宗门审核通过 QQ\"或\"#宗门审核拒绝 QQ\"进行审核";
	Send(Text(message));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };