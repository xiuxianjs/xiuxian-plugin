import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import mw, { selects } from "../../../mw-captcha.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/AssociationAdmin/huz/res.ts
const regular = /^(#|＃|\/)?查看护宗大阵$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return false;
	if (!isKeys(player["宗门"], ["宗门名称", "职位"])) {
		Send(Text("你尚未加入宗门"));
		return false;
	}
	const playerGuild = player["宗门"];
	const assRaw = await getDataJSONParseByKey(keys.association(playerGuild.宗门名称));
	if (!assRaw || !isKeys(assRaw, ["宗门名称", "大阵血量"])) {
		Send(Text("宗门数据不存在"));
		return false;
	}
	const ass = assRaw;
	const hp = typeof ass.大阵血量 === "number" ? ass.大阵血量 : 0;
	Send(Text(`护宗大阵血量:${hp}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };