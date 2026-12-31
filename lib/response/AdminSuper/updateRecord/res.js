import { screenshot } from "../../../image/index.js";
import mw, { selects } from "../../mw-captcha.js";
import { getDataList } from "../../../model/DataList.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/AdminSuper/updateRecord/res.ts
const regular = /^(#|＃|\/)?更新日志$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const data = await getDataList("UpdateRecord");
	const image = await screenshot("updateRecord", e.UserId, { Record: data });
	if (Buffer.isBuffer(image)) {
		Send(Image(image));
		return;
	}
	Send(Text("更新日志获取失败"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };