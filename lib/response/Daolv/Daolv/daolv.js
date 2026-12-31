import { readQinmidu } from "../../../model/qinmidu.js";
import "../../../model/index.js";
import { Text, useMessage } from "alemonjs";

// src/response/Daolv/Daolv/daolv.ts
const Daolv = {
	x: 0,
	chaoshi_time: null,
	user_A: null,
	user_B: null,
	set_x(value) {
		this.x = value;
	},
	set_chaoshi_time(value) {
		this.chaoshi_time = value;
	},
	set_user_A(value) {
		this.user_A = value;
	},
	set_user_B(value) {
		this.user_B = value;
	}
};
function chaoshi(e) {
	const [message] = useMessage(e);
	const chaoshiTime = setTimeout(() => {
		if (Daolv.x === 1 || Daolv.x === 2) {
			Daolv.set_x(0);
			message.send(format(Text("对方没有搭理你")));
			return false;
		}
	}, 3e4);
	Daolv.set_chaoshi_time(chaoshiTime);
}
async function found(A, B) {
	const qinmidu = await readQinmidu();
	let i = 0;
	for (; i < qinmidu.length; i++) if (qinmidu[i].QQ_A === A && qinmidu[i].QQ_B === B || qinmidu[i].QQ_A === B && qinmidu[i].QQ_B === A) break;
	return i;
}

export { Daolv, chaoshi, found };