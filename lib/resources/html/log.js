import HTML from "./HTML.js";
import _lvy_asset_9_default from "../../_virtual/_lvy-asset_9.js";
import { BackgroundImage } from "jsxp";
import React from "react";

// src/resources/html/log.tsx
const Log = ({ log }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		className: " w-full bg-top bg-cover relative p-4 md:p-8",
		src: _lvy_asset_9_default
	}, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-none" }), /* @__PURE__ */ React.createElement("main", { className: "relative max-w-3xl mx-auto space-y-6 z-10" }, /* @__PURE__ */ React.createElement("section", { className: "rounded-3xl bg-white/10 backdrop-blur-lg ring-1 ring-white/20 p-6 md:p-8 shadow-lg" }, log?.length ? log.map((item, index) => /* @__PURE__ */ React.createElement("div", {
		key: index,
		className: "mb-6 last:mb-0 bg-white/20 rounded-lg p-4 shadow-md"
	}, /* @__PURE__ */ React.createElement("div", { className: "text-base md:text-lg font-mono leading-relaxed text-gray-100 break-words whitespace-pre-line" }, item), index !== log.length - 1 && /* @__PURE__ */ React.createElement("hr", { className: "border-t border-dashed border-white/30 mt-4" }))) : /* @__PURE__ */ React.createElement("p", { className: "text-gray-300 text-lg font-semibold pt-10" }, "暂无日志")))));
};

export { Log as default };