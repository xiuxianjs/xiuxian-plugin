import HTML from "./HTML.js";
import _lvy_asset_1_default from "../../_virtual/_lvy-asset_1.js";
import { getAvatar } from "../../model/utils/utilsx.js";
import { BackgroundImage, Image } from "jsxp";
import React from "react";

// src/resources/html/zongmeng.tsx
/**
* ZongMeng (宗门列表) Component
* A beautifully redesigned component to display a list of sects in a Xianxia game.
* Design Concept: "Celestial Jade Steles" floating in a starry realm.
*/
const ZongMeng = ({ temp }) => {
	const data = temp || [];
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		className: "w-full text-white/90 p-6 bg-center bg-cover font-serif",
		src: _lvy_asset_1_default
	}, /* @__PURE__ */ React.createElement("div", { className: "bg-white bg-opacity-30 p-2 rounded-md backdrop-blur-sm" }, /* @__PURE__ */ React.createElement("main", { className: "max-w-6xl mx-auto space-y-8" }, /* @__PURE__ */ React.createElement("header", { className: "flex flex-col items-center text-center" }, /* @__PURE__ */ React.createElement("h1", {
		className: "px-8 py-3 rounded-lg bg-black/30 backdrop-blur-md text-3xl md:text-4xl font-bold tracking-widest text-amber-200",
		style: { textShadow: "0 2px 8px rgba(252, 211, 77, 0.5)" }
	}, "仙门百家"), /* @__PURE__ */ React.createElement("p", { className: "mt-2 text-base text-sky-800/80" }, "于此方天地，寻觅汝之道途")), /* @__PURE__ */ React.createElement("section", { className: "grid gap-6 md:gap-8 sm:grid-cols-2 lg:grid-cols-3" }, data.length ? data.map((item, index) => /* @__PURE__ */ React.createElement("article", {
		key: index,
		className: "flex flex-col rounded-xl bg-slate-900/60 backdrop-blur-lg border border-sky-500/30 transition-all duration-300 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-500/20 hover:-translate-y-2"
	}, /* @__PURE__ */ React.createElement("header", { className: "p-4 border-b border-sky-500/20 flex justify-between items-center" }, /* @__PURE__ */ React.createElement("h2", { className: "text-xl font-semibold text-amber-100 tracking-wider" }, item.宗名), /* @__PURE__ */ React.createElement("span", { className: "px-3 py-1 text-sm font-bold bg-sky-800/80 border border-sky-600 rounded-md text-sky-200" }, "Lv.", item.等级)), /* @__PURE__ */ React.createElement("div", { className: "p-4 space-y-3 text-sm flex-grow" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement("span", { className: "text-sky-300 w-20 shrink-0" }, " ", " 仙盟人数:"), /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-white" }, item.人数, " / ", item.宗门人数上限)), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement("span", { className: "text-sky-300 w-20 shrink-0" }, " ", " 天赋加成:"), /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-green-300" }, item.天赋加成, "%")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement("span", { className: "text-sky-300 w-20 shrink-0" }, " ", " 镇宗神兽:"), /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-white" }, item.镇宗神兽)), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement("span", { className: "text-sky-300 w-20 shrink-0" }, " ", " 宗门驻地:"), /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-white" }, item.宗门驻地)), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement("span", { className: "text-sky-300 w-20 shrink-0" }, " ", " 加入门槛:"), /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-red-300" }, item.最低加入境界))), /* @__PURE__ */ React.createElement("footer", { className: "mt-auto p-3 bg-slate-950/50 rounded-b-xl border-t border-sky-500/20 flex items-center justify-between" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs text-sky-300/80" }, "宗主法谕"), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Image, {
		src: getAvatar(item.宗主),
		alt: "宗主头像",
		className: "w-6 h-6 rounded-full border border-amber-300/50"
	}), /* @__PURE__ */ React.createElement("span", { className: "font-mono text-amber-200 text-sm" }, item.宗主))))) : /* @__PURE__ */ React.createElement("p", { className: "col-span-full text-center text-sky-200/70 text-lg" }, "混沌未开，暂无仙门"))))));
};

export { ZongMeng as default };