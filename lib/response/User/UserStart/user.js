import { existplayer } from "../../../model/xiuxiandata.js";
import "../../../model/index.js";
import { getPlayerImage } from "../../../model/image.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/User/UserStart/user.ts
async function showPlayer(e) {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	try {
		const img = await getPlayerImage(e);
		if (Buffer.isBuffer(img)) {
			Send(Image(img));
			return false;
		}
		Send(Text("图片加载失败"));
		return false;
	} catch {
		Send(Text("角色卡生成失败"));
		return false;
	}
}

export { showPlayer };