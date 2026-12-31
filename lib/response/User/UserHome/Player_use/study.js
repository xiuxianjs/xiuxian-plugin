import { readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing } from "../../../../model/najie.js";
import { playerEfficiency } from "../../../../model/xiuxian_m.js";
import "../../../../model/index.js";
import { Text } from "alemonjs";

// src/response/User/UserHome/Player_use/study.ts
const handleStudy = async (userId, thingName, message) => {
	const nowPlayer = await readPlayer(userId);
	if (!nowPlayer) return false;
	if (nowPlayer.学习的功法.find((item) => item === thingName)) {
		message.send(format(Text("你已经学过该功法了")));
		return false;
	}
	const max = nowPlayer.level_id + nowPlayer.Physique_id;
	if (nowPlayer.学习的功法.length >= max) {
		message.send(format(Text("您当前学习功法数量已达上限，请突破后再来")));
		return false;
	}
	await addNajieThing(userId, thingName, "功法", -1);
	nowPlayer.学习的功法.push(thingName);
	await writePlayer(userId, nowPlayer);
	await playerEfficiency(userId);
	message.send(format(Text(`你学会了${thingName},可以在【#我的炼体】中查看`)));
	return true;
};

export { handleStudy };