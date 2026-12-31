import { __PATH, keysByPath } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { sortBy } from "../../../../model/cultivation.js";
import mw, { selects } from "../../../mw-captcha.js";
import { screenshot } from "../../../../image/index.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/Help/PHB/TOP_genius/res.ts
const regular = /^(#|＃|\/)?强化榜$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const playerList = await keysByPath(__PATH.player_path);
	const temp = [];
	let i = 0;
	for (const playerId of playerList) {
		const player = await readPlayer(playerId);
		let power = player.攻击加成 + player.防御加成 + player.生命加成;
		power = Math.trunc(power);
		temp[i] = {
			power,
			qq: playerId,
			name: player.名号,
			level_id: player.level_id
		};
		i++;
	}
	temp.sort(sortBy("power"));
	const top = temp.slice(0, 10);
	const image = await screenshot("immortal_genius", userId, {
		allplayer: top,
		title: "强化榜",
		label: "强化"
	});
	if (Buffer.isBuffer(image)) {
		Send(Image(image));
		return;
	}
	Send(Text("图片生产失败"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };