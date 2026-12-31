import HTML from "./HTML.js";
import _lvy_asset_1_default from "../../_virtual/_lvy-asset_1.js";
import { BackgroundImage } from "jsxp";
import React from "react";

// src/resources/html/msg.tsx
const Msg = ({ type, msg }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		className: " w-full text-center p-4 md:p-8 bg-top bg-cover",
		src: [_lvy_asset_1_default]
	}, /* @__PURE__ */ React.createElement("main", { className: "max-w-3xl mx-auto space-y-8" }, /* @__PURE__ */ React.createElement("header", { className: "space-y-4 flex flex-col items-center" }, type === 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h1", { className: "inline-block px-8 py-2 rounded-2xl bg-black/40 backdrop-blur text-2xl md:text-3xl font-bold tracking-widest  shadow" }, "悬赏目标"), /* @__PURE__ */ React.createElement("div", { className: "/70 text-sm md:text-base" }, "指令：#讨伐目标+数字")), type === 1 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h1", { className: "inline-block px-8 py-2 rounded-2xl bg-black/40 backdrop-blur text-2xl md:text-3xl font-bold tracking-widest  shadow" }, "悬赏榜"), /* @__PURE__ */ React.createElement("div", { className: "/70 text-sm md:text-base" }, "指令：#刺杀目标+数字"))), /* @__PURE__ */ React.createElement("section", { className: "grid gap-6" }, msg?.length ? msg.map((item, index) => /* @__PURE__ */ React.createElement("article", {
		key: index,
		className: "rounded-2xl bg-white/5 backdrop-blur-md ring-1 ring-white/10 p-4 flex flex-col gap-2 shadow-inner-card hover:ring-brand-accent hover:bg-white/30 transition"
	}, /* @__PURE__ */ React.createElement("div", { className: "text-lg font-semibold  tracking-wide mb-1" }, "名号：", item.名号), /* @__PURE__ */ React.createElement("div", { className: "text-sm /80" }, "编号：", /* @__PURE__ */ React.createElement("span", { className: "font-semibold " }, "No.", index + 1)), /* @__PURE__ */ React.createElement("div", { className: "text-sm /80" }, "赏金：", /* @__PURE__ */ React.createElement("span", { className: "font-semibold " }, item.赏金)))) : /* @__PURE__ */ React.createElement("p", { className: "col-span-full /60" }, "暂无悬赏")))));
};

export { Msg as default };