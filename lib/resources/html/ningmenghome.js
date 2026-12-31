import _lvy_asset_1_default from "../../_virtual/_lvy-asset_1.js";
import HTML from "./HTML.js";
import { BackgroundImage } from "jsxp";
import React from "react";

// src/resources/html/ningmenghome.tsx
const Ningmenghome = ({ commodities_list }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		src: _lvy_asset_1_default,
		className: " w-full flex flex-col items-center justify-start p-6 md:p-12 bg-center bg-cover relative"
	}, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 bg-gradient-to-b from-white/95 via-white/80 to-blue-300/90 pointer-events-none" }), /* @__PURE__ */ React.createElement("div", { className: "relative max-w-4xl w-full bg-white/40 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 p-8 text-blue-900 z-10" }, /* @__PURE__ */ React.createElement("header", { className: "mb-8 text-center" }, /* @__PURE__ */ React.createElement("h1", { className: "text-4xl font-extrabold tracking-widest mb-2 drop-shadow-lg" }, "柠檬堂"), /* @__PURE__ */ React.createElement("p", { className: "text-sm md:text-base text-blue-800/80" }, "购买指令：", /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, "#购买+物品名"), " \xA0\xA0 筛选指令：", /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, "#柠檬堂+物品类型"))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6" }, commodities_list?.map((item, idx) => /* @__PURE__ */ React.createElement("div", {
		key: idx,
		className: "bg-white/50 rounded-xl p-4 shadow-md border border-white/40 flex flex-col gap-2 hover:scale-[1.02] transition-transform duration-200"
	}, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center font-semibold text-lg" }, /* @__PURE__ */ React.createElement("span", null, "【", item.type, "】", item.name), /* @__PURE__ */ React.createElement("span", { className: "text-blue-700 font-bold" }, (item.出售价 * 1.2).toFixed(0), " 灵石")), item.class === "装备" && /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2 text-blue-800 font-medium" }, /* @__PURE__ */ React.createElement("div", null, "攻：", item.atk), /* @__PURE__ */ React.createElement("div", null, "防：", item.def), /* @__PURE__ */ React.createElement("div", null, "血：", item.HP), /* @__PURE__ */ React.createElement("div", null, "暴：", (item.bao * 100).toFixed(1), "%")), item.class === "丹药" && /* @__PURE__ */ React.createElement("div", { className: "text-blue-800 font-medium" }, "效果：", (item.HP / 1e3).toFixed(1), "% ", item.exp, " ", item.xueqi), item.class === "功法" && /* @__PURE__ */ React.createElement("div", { className: "text-blue-800 font-medium" }, "修炼加成：", (item.修炼加成 * 100).toFixed(0), "%"), (item.class === "道具" || item.class === "草药") && /* @__PURE__ */ React.createElement("div", { className: "text-blue-800 font-medium" }, "描述：", item.desc)))))));
};

export { Ningmenghome as default };