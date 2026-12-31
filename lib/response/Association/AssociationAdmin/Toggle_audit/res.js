import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { notUndAndNull } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/AssociationAdmin/Toggle_audit/res.ts
const regular = /^(#|＃|\/)?宗门(开启|关闭)审核$/;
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
	if (guildInfo.职位 !== "宗主") {
		Send(Text("只有宗主才能设置宗门审核"));
		return;
	}
	const ass = await getDataJSONParseByKey(keys.association(guildInfo.宗门名称));
	if (!ass) {
		Send(Text("宗门数据异常"));
		return;
	}
	if ((e.MessageText.includes("开启") ? "enable" : "disable") === "enable") {
		if (ass.需要审核) {
			Send(Text("宗门审核已经是开启状态"));
			return;
		}
		ass.需要审核 = true;
		await setDataJSONStringifyByKey(keys.association(guildInfo.宗门名称), ass);
		Send(Text("已开启宗门审核，新成员加入需要长老及以上审核通过"));
	} else {
		if (!ass.需要审核) {
			Send(Text("宗门审核已经是关闭状态"));
			return;
		}
		ass.需要审核 = false;
		await setDataJSONStringifyByKey(keys.association(guildInfo.宗门名称), ass);
		Send(Text("已关闭宗门审核，新成员可以直接加入"));
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };