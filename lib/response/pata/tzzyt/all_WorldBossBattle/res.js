import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { Harm, ifbaoji } from "../../../../model/battle.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/pata/tzzyt/all_WorldBossBattle/res.ts
const regular = /^(#|＃|\/)?一键挑战镇妖塔$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return;
	const equipment = await getDataJSONParseByKey(keys.equipment(userId));
	for (const j of [
		"武器",
		"护具",
		"法宝"
	]) if (equipment[j].atk < 10 && equipment[j].def < 10 && equipment[j].HP < 10) {
		Send(Text("请更换其他固定数值装备爬塔"));
		return false;
	}
	let lingshi = 0;
	let cengshu = 0;
	while (player.当前血量 > 0) {
		const ZYTcs = player.镇妖塔层数;
		let Health = 0;
		let Attack = 0;
		let Defence = 0;
		let Reward = 0;
		Health = 5e4 * ZYTcs + 1e4;
		Attack = 22e3 * ZYTcs + 1e4;
		Defence = 36e3 * ZYTcs + 1e4;
		if (ZYTcs < 100) Reward = 260 * ZYTcs + 100;
		else if (ZYTcs >= 100 && ZYTcs < 200) Reward = 360 * ZYTcs + 1e3;
		else if (ZYTcs >= 200) Reward = 700 * ZYTcs + 1e3;
		if (Reward > 4e5) Reward = 4e5;
		if (player.镇妖塔层数 > 6e3) Reward = 0;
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
		let BattleFrame = 0;
		const msg = [];
		let _totalDamage = 0;
		let BOSSCurrentAttack = bosszt.isAngry ? Math.trunc(bosszt.Attack * 1.8) : bosszt.isWeak ? Math.trunc(bosszt.Attack * .7) : bosszt.Attack;
		let BOSSCurrentDefence = bosszt.isWeak ? Math.trunc(bosszt.Defence * .7) : bosszt.Defence;
		while (player.当前血量 > 0 && bosszt.Health > 0) {
			const Random = Math.random();
			if (!(BattleFrame & 1)) {
				let playerToBOSSDamage = Harm(player.攻击, BOSSCurrentDefence) + Math.trunc(player.攻击 * player.灵根.法球倍率);
				const SuperAttack = Math.random() < player.暴击率 ? 1.5 : 1;
				msg.push(`第${Math.trunc(BattleFrame / 2) + 1}回合：`);
				if (Random > .5 && BattleFrame === 0) {
					msg.push("你的进攻被反手了！");
					playerToBOSSDamage = Math.trunc(playerToBOSSDamage * .3);
				} else if (Random > .94) {
					msg.push("你的攻击被破解了");
					playerToBOSSDamage = Math.trunc(playerToBOSSDamage * 6);
				} else if (Random > .9) {
					msg.push("你的攻击被挡了一部分");
					playerToBOSSDamage = Math.trunc(playerToBOSSDamage * .8);
				} else if (Random < .1) {
					msg.push("你抓到了未知妖物的破绽");
					playerToBOSSDamage = Math.trunc(playerToBOSSDamage * 1.2);
				}
				playerToBOSSDamage = Math.trunc(playerToBOSSDamage * SuperAttack + Math.random() * 100);
				bosszt.Health -= playerToBOSSDamage;
				_totalDamage += playerToBOSSDamage;
				if (bosszt.Health < 0) bosszt.Health = 0;
				msg.push(`${player.名号}${ifbaoji(SuperAttack)}造成伤害${playerToBOSSDamage}，未知妖物剩余血量${bosszt.Health}`);
			} else {
				let bOSSToPlayerDamage = Harm(BOSSCurrentAttack, Math.trunc(player.防御 * .1));
				if (Random > .94) {
					msg.push("未知妖物的攻击被你破解了");
					bOSSToPlayerDamage = Math.trunc(bOSSToPlayerDamage * .6);
				} else if (Random > .9) {
					msg.push("未知妖物的攻击被你挡了一部分");
					bOSSToPlayerDamage = Math.trunc(bOSSToPlayerDamage * .8);
				} else if (Random < .1) {
					msg.push("未知妖物抓到了你的破绽");
					bOSSToPlayerDamage = Math.trunc(bOSSToPlayerDamage * 1.2);
				}
				player.当前血量 -= bOSSToPlayerDamage;
				if (bosszt.isAngry) bosszt.isAngry--;
				if (bosszt.isWeak) bosszt.isWeak--;
				if (!bosszt.isAngry && BOSSCurrentAttack > bosszt.Attack) BOSSCurrentAttack = bosszt.Attack;
				if (!bosszt.isWeak && BOSSCurrentDefence < bosszt.Defence) BOSSCurrentDefence = bosszt.Defence;
				if (player.当前血量 < 0) player.当前血量 = 0;
				msg.push(`未知妖物攻击了${player.名号}，造成伤害${bOSSToPlayerDamage}，${player.名号}剩余血量${player.当前血量}`);
			}
			BattleFrame++;
		}
		if (bosszt.Health <= 0) {
			player.镇妖塔层数 += 5;
			cengshu += 5;
			lingshi += Reward;
			if (Reward > 0) player.灵石 -= 2e4;
			player.当前血量 = player.血量上限;
		} else if (player.当前血量 <= 0) {
			player.当前血量 = 0;
			player.灵石 -= Math.trunc(Reward * 2);
		}
	}
	player.灵石 += lingshi;
	Send(Text(`\n恭喜你获得灵石${lingshi},本次通过${cengshu}层,失去部分灵石`));
	setDataJSONStringifyByKey(keys.player(userId), player);
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };