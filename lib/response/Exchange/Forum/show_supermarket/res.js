import { existplayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getForumImage } from "../../../../model/image.js";
import "../../../../model/index.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/Exchange/Forum/show_supermarket/res.ts
const regular = /^(#|＃|\/)?聚宝堂(装备|丹药|功法|道具|草药|仙宠|材料)?$/;
const VALID = [
	"装备",
	"丹药",
	"功法",
	"道具",
	"草药",
	"仙宠",
	"材料"
];
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return;
	const raw = e.MessageText.replace(/^(#|＃|\/)?聚宝堂/, "").trim();
	const cate = VALID.find((v) => v === raw);
	if (raw && !cate) {
		Send(Text("类别无效，可选: " + VALID.join("/")));
		return;
	}
	const img = await getForumImage(e, cate);
	if (Buffer.isBuffer(img)) Send(Image(img));
	else Send(Text("生成列表失败，请稍后再试"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };