import mw from "../../mw-captcha.js";
import { Text, useMessage, useState } from "alemonjs";
import { createRequire } from "module";

// src/response/switch/open/res.ts
const regular = /^(#|\/)?open:/;
const selects = onSelects(["message.create", "private.message.create"]);
const pkg = createRequire(import.meta.url)("../../../../package.json");
const res = onResponse(selects, (event, next) => {
	if (!event.IsMaster) return;
	const name = event.MessageText.replace(regular, "");
	if (!new RegExp(`^${pkg.name}:`).test(name)) return;
	const [state, setState] = useState(name);
	if (state) {
		next();
		return;
	}
	setState(true);
	const [message] = useMessage(event);
	message.send(format(Text("开启成功")));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular, selects };