import { keys } from "../../../../model/keys.js";
import { getConfig as getConfig$1 } from "../../../../model/Config.js";
import { getRandomFromARR, notUndAndNull } from "../../../../model/common.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import "../../../../model/index.js";
import { readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { playerEfficiency } from "../../../../model/xiuxian_m.js";
import { redis } from "../../../../model/api.js";
import mw, { selects } from "../../../mw-captcha.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/Association/Exit_association/res.ts
const regular = /^(#|＃|\/)?退出宗门$/;
function isPlayerGuildInfo(val) {
	return !!val && typeof val === "object" && "宗门名称" in val && "职位" in val;
}
function getRoleList(ass, role) {
	const raw = ass[role];
	return Array.isArray(raw) ? raw.filter((i) => typeof i === "string") : [];
}
function setRoleList(ass, role, list) {
	ass[role] = list;
}
function ensureStringArray(v) {
	return Array.isArray(v) ? v.filter((i) => typeof i === "string") : [];
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return;
	if (!notUndAndNull(player?.宗门)) return;
	if (!isKeys(player.宗门, ["宗门名称", "职位"])) {
		Send(Text("宗门信息不完整"));
		return;
	}
	const guildInfo = player.宗门;
	const nowTime = Date.now();
	const timeCfg = (await getConfig$1("xiuxian", "xiuxian")).CD.joinassociation;
	const joinTuple = guildInfo.time || guildInfo.加入时间;
	if (joinTuple && Array.isArray(joinTuple) && joinTuple.length >= 2) {
		if (joinTuple[1] + 6e4 * timeCfg > nowTime) {
			Send(Text(`加入宗门不满${timeCfg}分钟,无法退出`));
			return false;
		}
	}
	const role = guildInfo.职位;
	const ass = await getDataJSONParseByKey(keys.association(guildInfo.宗门名称));
	if (!ass) return;
	if (role !== "宗主") {
		setRoleList(ass, role, getRoleList(ass, role).filter((item) => item !== userId));
		ass.所有成员 = ensureStringArray(ass.所有成员).filter((i) => i !== userId);
		setDataJSONStringifyByKey(keys.association(guildInfo.宗门名称), ass);
		delete player.宗门;
		await writePlayer(userId, player);
		await playerEfficiency(userId);
		Send(Text("退出宗门成功"));
	} else {
		ass.所有成员 = ensureStringArray(ass.所有成员);
		if (ass.所有成员.length < 2) {
			await redis.del(keys.association(guildInfo.宗门名称));
			delete player.宗门;
			player.favorability = 0;
			await writePlayer(userId, player);
			await playerEfficiency(userId);
			Send(Text("退出宗门成功,退出后宗门空无一人。\n一声巨响,原本的宗门轰然倒塌,随着流沙沉没,世间再无半分痕迹"));
		} else {
			ass.所有成员 = ass.所有成员.filter((item) => item !== userId);
			delete player.宗门;
			player.favorability = 0;
			await writePlayer(userId, player);
			await playerEfficiency(userId);
			const fz = getRoleList(ass, "副宗主");
			const zl = getRoleList(ass, "长老");
			const nmdz = getRoleList(ass, "内门弟子");
			let randmemberId;
			if (fz.length > 0) randmemberId = getRandomFromARR(fz);
			else if (zl.length > 0) randmemberId = getRandomFromARR(zl);
			else if (nmdz.length > 0) randmemberId = getRandomFromARR(nmdz);
			else randmemberId = getRandomFromARR(ass.所有成员);
			const randmember = await readPlayer(randmemberId);
			if (!randmember || !isPlayerGuildInfo(randmember.宗门)) {
				Send(Text("随机继任者数据错误"));
				return false;
			}
			const rGuild = randmember.宗门;
			const oldList = getRoleList(ass, rGuild.职位).filter((i) => i !== randmemberId);
			setRoleList(ass, rGuild.职位, oldList);
			setRoleList(ass, "宗主", [randmemberId]);
			rGuild.职位 = "宗主";
			await writePlayer(randmemberId, randmember);
			await writePlayer(userId, player);
			setDataJSONStringifyByKey(keys.association(guildInfo.宗门名称), ass);
			Send(Text(`退出宗门成功,退出后,宗主职位由${randmember.名号}接管`));
		}
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };