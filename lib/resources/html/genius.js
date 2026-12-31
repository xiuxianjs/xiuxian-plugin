import Ranking from "./Ranking.js";
import React from "react";

// src/resources/html/genius.tsx
const Genius = ({ allplayer = [] }) => {
	return /* @__PURE__ */ React.createElement(Ranking, {
		title: "封神榜",
		values: allplayer.map((item) => /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 flex-col" }, /* @__PURE__ */ React.createElement("div", { className: "font-semibold text-[22px]  rounded-5xl" }, "[第", item.名次, "名]", item.名号), /* @__PURE__ */ React.createElement("div", { className: "font-semibold text-[22px]  rounded-5xl" }, "道号: ", item.道号), /* @__PURE__ */ React.createElement("div", { className: "font-semibold text-[22px]  rounded-5xl" }, "战力: ", item.灵石), /* @__PURE__ */ React.createElement("div", { className: "font-semibold text-[22px]  rounded-5xl" }, "账号: ", item.qq))))
	});
};

export { Genius as default };