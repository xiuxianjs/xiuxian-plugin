import { convert2integer } from "../../../../model/utils/number.js";
import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import mw, { selects } from "../../../mw-captcha.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/AssociationAdmin/weihu/res.ts
const regular = /^(#|＃|\/)?维护护宗大阵.*$/;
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
	const role = playerGuild.职位;
	if (![
		"宗主",
		"副宗主",
		"长老"
	].includes(role)) {
		Send(Text("只有宗主、副宗主或长老可以操作"));
		return false;
	}
	const msg = e.MessageText.replace(/^#维护护宗大阵/, "");
	const lingshi = convert2integer(msg);
	const ass = await getDataJSONParseByKey(keys.association(playerGuild.宗门名称));
	if (!ass || !isKeys(ass, [
		"宗门名称",
		"灵石池",
		"大阵血量",
		"power"
	])) {
		Send(Text("宗门数据异常"));
		return false;
	}
	const assData = ass;
	if (assData.灵石池 < lingshi) {
		Send(Text(`宗门灵石池只有${assData.灵石池}灵石,数量不足`));
		return false;
	}
	let xian = 5;
	if (assData.power === 1) xian = 2;
	assData.大阵血量 = (assData.大阵血量 ?? 0) + lingshi * xian;
	assData.灵石池 = (assData.灵石池 ?? 0) - lingshi;
	await setDataJSONStringifyByKey(keys.association(assData.宗门名称), assData);
	Send(Text(`维护成功,宗门还有${assData.灵石池}灵石,护宗大阵增加了${lingshi * xian}血量`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };