import mw, { selects } from "../../../mw-captcha.js";
import { screenshot } from "../../../../image/index.js";
import { getDataList } from "../../../../model/DataList.js";
import { Image, Text, useMessage } from "alemonjs";

// src/response/SecretPlace/SecretPlace/Forbiddenarea/res.ts
const regular = /^(#|＃|\/)?禁地$/;
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	const image = await screenshot("jindi", e.UserId, { didian_list: await getDataList("ForbiddenArea") });
	if (!image) {
		message.send(format(Text("图片生成失败")));
		return;
	}
	message.send(format(Image(image)));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };