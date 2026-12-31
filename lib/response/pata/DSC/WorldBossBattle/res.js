import { redis } from "../../../../model/api.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { Harm, ifbaoji } from "../../../../model/battle.js";
import { getRedisKey, keys } from "../../../../model/keys.js";
import { setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/pata/DSC/WorldBossBattle/res.ts
const regular = /^(#|＃|\/)?炼神魄$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据读取失败"));
		return false;
	}
	const layer = Number(player.神魄段数) || 0;
	if (layer > 6e3) {
		Send(Text("已达到上限"));
		return false;
	}
	const Health = 1e5 * layer;
	const Attack = 25e4 * layer;
	const Defence = 2e5 * layer;
	let Reward = 1200 * layer;
	if (Reward > 4e5) Reward = 4e5;
	if (Reward < 0) Reward = 0;
	const bosszt = {
		Health,
		OriginHealth: Health,
		isAngry: 0,
		isWeak: 0,
		Attack,
		Defence,
		KilledTime: -1,
		Reward
	};
	const now = Date.now();
	const cdKey = getRedisKey(String(userId), "dsc_cd");
	const lastRaw = await redis.get(cdKey);
	const lastNum = Number(lastRaw);
	const cdMs = 12e4;
	if (Number.isFinite(lastNum) && now < lastNum + cdMs) {
		const left = lastNum + cdMs - now;
		const m = Math.trunc(left / 6e4);
		const s = Math.trunc(left % 6e4 / 1e3);
		Send(Text(`正在CD中，剩余cd: ${m}分 ${s}秒`));
		return false;
	}
	let BattleFrame = 0;
	const msg = [];
	const BOSSCurrentAttack = bosszt.Attack;
	const BOSSCurrentDefence = bosszt.Defence;
	while ((Number(player.当前血量) || 0) > 0 && bosszt.Health > 0) {
		const Random = Math.random();
		if (!(BattleFrame & 1)) {
			let damage = Harm(Number(player.攻击) || 0, BOSSCurrentDefence) + Math.trunc((Number(player.攻击) || 0) * (Number(player.灵根?.法球倍率) || 0));
			const critMul = Math.random() < (Number(player.暴击率) || 0) ? 1.5 : 1;
			msg.push(`第${Math.trunc(BattleFrame / 2) + 1}回合：`);
			if (BattleFrame === 0) {
				msg.push("你进入锻神池，开始了！");
				damage = 0;
			}
			damage = Math.trunc(damage * critMul);
			bosszt.Health -= damage;
			if (bosszt.Health < 0) bosszt.Health = 0;
			msg.push(`${player.名号}${ifbaoji(critMul)}消耗了${damage}，此段剩余${bosszt.Health}未炼化`);
		} else {
			let bossDamage = Harm(BOSSCurrentAttack, Math.trunc((Number(player.防御) || 0) * .1));
			if (Random > .94) {
				msg.push("你规避了部分反噬");
				bossDamage = Math.trunc(bossDamage * .6);
			} else if (Random > .9) {
				msg.push("你抵挡了一部分反噬");
				bossDamage = Math.trunc(bossDamage * .8);
			} else if (Random < .1) {
				msg.push("反噬更猛烈了一些");
				bossDamage = Math.trunc(bossDamage * 1.2);
			}
			player.当前血量 = (Number(player.当前血量) || 0) - bossDamage;
			if (player.当前血量 < 0) player.当前血量 = 0;
			msg.push(`${player.名号}损失血量${bossDamage}，剩余血量${player.当前血量}`);
		}
		BattleFrame++;
	}
	if (msg.length > 30) {
		msg.length = 30;
		Send(Text(msg.join("\n")));
		Send(Text("战斗过长，仅展示部分内容"));
	} else Send(Text(msg.join("\n")));
	await redis.set(cdKey, now);
	if (bosszt.Health <= 0) {
		player.神魄段数 = layer + 5;
		player.血气 = (Number(player.血气) || 0) + Reward;
		player.当前血量 = Number(player.血量上限) || player.当前血量;
		Send(Text(`\n你成功突破一段神魄，段数+5！血气+${Reward} 血量已回满`));
	} else if ((Number(player.当前血量) || 0) <= 0) {
		const lose = Math.trunc(Reward * 2);
		player.修为 = Math.max(0, (Number(player.修为) || 0) - lose);
		Send(Text(`\n你未能通过此层锻神池！修为-${lose}`));
	}
	setDataJSONStringifyByKey(keys.player(userId), player);
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };