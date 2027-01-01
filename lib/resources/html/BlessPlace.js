import _lvy_asset_2_default from "../../_virtual/_lvy-asset_2.js";
import _lvy_asset_3_default from "../../_virtual/_lvy-asset_3.js";
import HTML from "./HTML.js";
import { BackgroundImage } from "jsxp";
import React from "react";

// src/resources/html/BlessPlace.tsx
const SecretPlace = ({ didian_list }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		className: "relative w-full min-h-screen bg-gradient-to-b from-black/30 via-black/20 to-black/40",
		src: _lvy_asset_2_default
	}, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-white/20 backdrop-blur-[2px] pointer-events-none" }), /* @__PURE__ */ React.createElement("main", { className: "relative max-w-5xl mx-auto space-y-8 py-8 min-h-screen" }, /* @__PURE__ */ React.createElement("header", { className: "space-y-4 flex flex-col items-center" }, /* @__PURE__ */ React.createElement("h1", { className: "inline-block px-8 py-2 rounded-2xl bg-white/30 backdrop-blur-md\n            text-2xl md:text-3xl font-bold tracking-widest shadow-lg border border-white/40\n            text-blue-900 drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]" }, "洞天福地")), /* @__PURE__ */ React.createElement("section", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3" }, didian_list?.map((item, index) => /* @__PURE__ */ React.createElement("article", {
		key: index,
		className: "relative group rounded-2xl overflow-hidden bg-[length:100%_100%] bg-center\n              shadow-lg ring-1 ring-white/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl",
		style: { backgroundImage: `url(${_lvy_asset_3_default})` }
	}, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 bg-gradient-to-br from-black/30 via-black/20 to-black/40 group-hover:from-black/20 group-hover:to-black/30 transition-colors" }), /* @__PURE__ */ React.createElement("div", { className: "relative z-10 p-4 md:p-5 flex flex-col h-full justify-between" }, /* @__PURE__ */ React.createElement("header", { className: "space-y-1" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-semibold tracking-wide drop-shadow-md" }, item.name, /* @__PURE__ */ React.createElement("span", { className: "block text-sm font-medium text-blue-100/90" }, "【入驻宗门: ", item.ass || "-", "】"))), /* @__PURE__ */ React.createElement("div", { className: "mt-4 space-y-2 text-sm md:text-base font-medium" }, /* @__PURE__ */ React.createElement("p", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded-full bg-blue-500/30 border border-white/20" }, "福地等级"), /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, item.level)), /* @__PURE__ */ React.createElement("p", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded-full bg-blue-400/30 border border-white/20" }, "修炼效率"), /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, item.efficiency)))))) || /* @__PURE__ */ React.createElement("p", { className: "col-span-full text-blue-900/60" }, "暂无数据")))));
};

export { SecretPlace as default };