import { getDataList } from "../../../../model/DataList.js";
import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { checkPlayerCanJoinAssociation } from "../../../../model/association.js";
import { notUndAndNull, timestampToTime } from "../../../../model/common.js";
import { readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { playerEfficiency } from "../../../../model/xiuxian_m.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { redis } from "../../../../model/api.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/Association/Join_association/res.ts
const regular = /^(#|＃|\/)?加入宗门.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return false;
	if (notUndAndNull(player.宗门)) {
		Send(Text("已经加入宗门"));
		return false;
	}
	const associationName = e.MessageText.replace(/^(#|＃|\/)?加入宗门/, "").trim();
	if (!associationName) {
		Send(Text("请输入宗门名称"));
		return;
	}
	const assData = await getDataJSONParseByKey(keys.association(associationName));
	if (!assData) {
		Send(Text("没有这个宗门"));
		return;
	}
	const ass = assData;
	ass.所有成员 = Array.isArray(ass.所有成员) ? ass.所有成员 : [];
	ass.外门弟子 = Array.isArray(ass.外门弟子) ? ass.外门弟子 : [];
	const checkResult = await checkPlayerCanJoinAssociation(player, ass);
	if (!checkResult.success) {
		Send(Text(checkResult.message ?? "无法加入宗门"));
		return false;
	}
	const levelEntry = checkResult.levelEntry;
	const nowTime = Date.now();
	if (ass.需要审核) {
		const physiqueEntry = (await getDataList("Level2")).find((item) => item.Physique_id === player.Physique_id);
		const auditRecord = {
			userId,
			name: player.名号,
			level: levelEntry.level ?? "未知",
			physique: physiqueEntry?.Physique ?? "未知",
			applyTime: nowTime
		};
		const auditListStr = await redis.get(keys.associationAudit(associationName));
		let auditList = [];
		if (auditListStr) try {
			auditList = JSON.parse(auditListStr);
		} catch (error) {
			console.error("获取宗门审核列表:", error);
			auditList = [];
		}
		if (auditList.findIndex((record) => record.userId === userId) !== -1) {
			Send(Text(`你已经提交过加入${associationName}的申请，请耐心等待审核`));
			return false;
		}
		auditList.push(auditRecord);
		await redis.set(keys.associationAudit(associationName), JSON.stringify(auditList));
		Send(Text(`已提交加入${associationName}的申请，请等待宗门长老及以上成员审核`));
		return;
	}
	player.宗门 = {
		宗门名称: associationName,
		职位: "外门弟子",
		time: [timestampToTime(nowTime), nowTime]
	};
	ass.所有成员.push(userId);
	ass.外门弟子.push(userId);
	await playerEfficiency(userId);
	await writePlayer(userId, player);
	await setDataJSONStringifyByKey(keys.association(associationName), ass);
	Send(Text(`恭喜你成功加入${associationName}`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };