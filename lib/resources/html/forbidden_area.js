import HTML from "./HTML.js";
import _lvy_asset_1_default from "../../_virtual/_lvy-asset_1.js";
import _lvy_asset_2_default from "../../_virtual/_lvy-asset_2.js";
import { BackgroundImage } from "jsxp";
import React from "react";

// src/resources/html/forbidden_area.tsx
const ForbiddenArea = ({ didian_list = [] }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		className: " w-full text-center p-4 md:p-8 bg-top bg-cover",
		src: _lvy_asset_1_default
	}, /* @__PURE__ */ React.createElement("main", { className: "max-w-5xl mx-auto space-y-8" }, /* @__PURE__ */ React.createElement("header", { className: "space-y-4 flex flex-col items-center" }, /* @__PURE__ */ React.createElement("h1", { className: "inline-block px-8 py-2 rounded-2xl bg-black/40 backdrop-blur text-2xl md:text-3xl font-bold tracking-widest  shadow" }, "禁地"), /* @__PURE__ */ React.createElement("span", { className: "/70 text-sm md:text-base" }, "指令：#前往禁地+禁地名")), /* @__PURE__ */ React.createElement("section", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3" }, didian_list?.map((item, index) => /* @__PURE__ */ React.createElement("article", {
		key: index,
		className: "relative group rounded-2xl overflow-hidden bg-[length:100%_100%] bg-center shadow-card ring-1 ring-white/10 hover:ring-brand-accent transition-all duration-300",
		style: { backgroundImage: `url(${_lvy_asset_2_default})` }
	}, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 bg-gradient-to-br from-black/40 via-black/30 to-black/50 group-hover:from-black/30 group-hover:to-black/60 transition-colors" }), /* @__PURE__ */ React.createElement("div", { className: "relative z-10 p-4 md:p-5 flex flex-col h-full justify-between" }, /* @__PURE__ */ React.createElement("header", { className: "space-y-1" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-semibold  tracking-wide drop-shadow" }, /* @__PURE__ */ React.createElement("span", { className: "" }, "【", item.Grade, "】"), item.name), /* @__PURE__ */ React.createElement("div", { className: "text-sm /80 font-medium" }, /* @__PURE__ */ React.createElement("span", { className: " font-bold" }, item.Price), " 灵石 + ", /* @__PURE__ */ React.createElement("span", { className: " font-bold" }, item.experience), " 修为")), /* @__PURE__ */ React.createElement("div", { className: "mt-4 space-y-2 text-sm md:text-base /90 font-medium text-left" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "font-semibold " }, "低级奖励："), /* @__PURE__ */ React.createElement("ul", { className: "pl-4 space-y-1" }, item.one?.map((thing, thingIndex) => /* @__PURE__ */ React.createElement("li", {
		key: thingIndex,
		className: "/80"
	}, thing.name)))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "font-semibold " }, "中级奖励："), /* @__PURE__ */ React.createElement("ul", { className: "pl-4 space-y-1" }, item.two?.map((thing, thingIndex) => /* @__PURE__ */ React.createElement("li", {
		key: thingIndex,
		className: "/80"
	}, thing.name)))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "font-semibold " }, "高级奖励："), /* @__PURE__ */ React.createElement("ul", { className: "pl-4 space-y-1" }, item.three?.map((thing, thingIndex) => /* @__PURE__ */ React.createElement("li", {
		key: thingIndex,
		className: "/80"
	}, thing.name)))))))) || /* @__PURE__ */ React.createElement("p", { className: "col-span-full /60" }, "暂无禁地")))));
};

export { ForbiddenArea as default };