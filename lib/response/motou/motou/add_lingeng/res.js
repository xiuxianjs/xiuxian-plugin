import { existplayer, readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import "../../../../model/index.js";
import mw from "../../../mw-captcha.js";
import { Text, useObserver, useSend } from "alemonjs";

// src/response/motou/motou/add_lingeng/res.ts
const selects = onSelects(["message.create"]);
const regular = /^(#|＃|\/)?供奉魔石$/;
const MAGIC_STAGES = [
	{
		from: "一重魔功",
		to: "二重魔功",
		cost: 20,
		prob: .9,
		eff: .42,
		rate: .27
	},
	{
		from: "二重魔功",
		to: "三重魔功",
		cost: 30,
		prob: .8,
		eff: .48,
		rate: .31
	},
	{
		from: "三重魔功",
		to: "四重魔功",
		cost: 30,
		prob: .7,
		eff: .54,
		rate: .36
	},
	{
		from: "四重魔功",
		to: "五重魔功",
		cost: 40,
		prob: .6,
		eff: .6,
		rate: .4
	},
	{
		from: "五重魔功",
		to: "六重魔功",
		cost: 40,
		prob: .5,
		eff: .66,
		rate: .43
	},
	{
		from: "六重魔功",
		to: "七重魔功",
		cost: 40,
		prob: .4,
		eff: .72,
		rate: .47
	},
	{
		from: "七重魔功",
		to: "八重魔功",
		cost: 50,
		prob: .3,
		eff: .78,
		rate: .5
	},
	{
		from: "八重魔功",
		to: "九重魔功",
		cost: 50,
		prob: .2,
		eff: 1.2,
		rate: 1.2
	}
];
const Res = onResponse(selects, async (e, next) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	const choice = e.MessageText;
	if (choice === "放弃魔根") Send(Text("重拾道心,继续修行"));
	else if (choice === "转世魔根") {
		const x = await existNajieThing(userId, "魔石", "道具");
		if (!x) {
			Send(Text("你没有魔石"));
			return;
		}
		if (x < 10) {
			Send(Text("你魔石不足10个"));
			return;
		}
		await addNajieThing(userId, "魔石", "道具", -10);
		player.灵根 = {
			name: "一重魔功",
			type: "魔头",
			eff: .36,
			法球倍率: .23
		};
		await writePlayer(userId, player);
		Send(Text("恭喜你,转世魔头成功!"));
	} else {
		Send(Text("输入错误,请重新输入"));
		next();
	}
});
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return;
	const player = await readPlayer(userId);
	if ((player.魔道值 || 0) < 1e3) {
		Send(Text("你不是魔头"));
		return;
	}
	const x = await existNajieThing(userId, "魔石", "道具");
	if (!x) {
		Send(Text("你没有魔石"));
		return;
	}
	if (player.灵根.type !== "魔头") {
		Send(Text("一旦转为魔根,将会舍弃当前灵根。回复:【放弃魔根】或者【转世魔根】进行选择"));
		const [Observer] = useObserver(e, "message.create");
		Observer(Res.current, ["UserId"]);
		return;
	}
	const stage = MAGIC_STAGES.find((s) => s.from === player.灵根.name);
	if (!stage) {
		Send(Text("当前灵根已达最高或无法突破"));
		return;
	}
	if (x < stage.cost) {
		Send(Text(`魔石不足${stage.cost}个,当前魔石数量${x}个`));
		return;
	}
	await addNajieThing(userId, "魔石", "道具", -stage.cost);
	if (Math.random() < stage.prob) {
		player.灵根 = {
			name: stage.to,
			type: "魔头",
			eff: stage.eff,
			法球倍率: stage.rate
		};
		await writePlayer(userId, player);
		Send(Text(`恭喜你,灵根突破成功,当前灵根${stage.to}!`));
	} else Send(Text("灵根突破失败"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular, selects };