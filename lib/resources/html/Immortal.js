import Ranking from "./Ranking.js";
import React from "react";

// src/resources/html/Immortal.tsx
const Immortal = ({ allplayer = [], title = "", label = "战力" }) => {
	return /* @__PURE__ */ React.createElement(Ranking, {
		title,
		values: allplayer.map((item, index) => /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 flex-col " }, /* @__PURE__ */ React.createElement("div", { className: "font-semibold text-[22px]  rounded-5xl" }, "[第", index + 1, "名]", item.name), /* @__PURE__ */ React.createElement("div", { className: "font-semibold text-[22px] rounded-5xl" }, label, ": ", item.power), item?.sub ? item.sub.map((subItem, subIndex) => /* @__PURE__ */ React.createElement("div", {
			key: subIndex,
			className: "font-semibold text-[22px]  rounded-5xl"
		}, subItem.label, ": ", subItem.value)) : null, /* @__PURE__ */ React.createElement("div", { className: "font-semibold text-[22px]  rounded-5xl" }, "账号: ", item.qq))))
	});
};

export { Immortal as default };