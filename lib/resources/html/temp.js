import HTML from "./HTML.js";
import _lvy_styles_944b681c7bc93515138d842f_default from "../../_virtual/_lvy-styles_944b681c7bc93515138d842f.js";
import React from "react";

// src/resources/html/temp.tsx
const Temp = ({ temp = [] }) => {
	return /* @__PURE__ */ React.createElement(HTML, { linkStyleSheets: [_lvy_styles_944b681c7bc93515138d842f_default] }, /* @__PURE__ */ React.createElement("div", { className: "min-h-screen bg-gradient-to-b from-amber-50 via-yellow-100 to-orange-200 flex flex-col items-center py-8 relative overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 bg-gradient-overlay" }), /* @__PURE__ */ React.createElement("div", { className: "absolute top-0 left-0 w-full h-32 bg-top-fade" }), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-0 left-0 w-full h-32 bg-bottom-fade" }), /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-4xl mx-auto px-4 relative z-10" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, temp?.map((item, index) => /* @__PURE__ */ React.createElement("div", {
		key: index,
		className: "relative group"
	}, /* @__PURE__ */ React.createElement("div", { className: "xiuxian-message bg-gradient-to-br from-white/90 via-amber-50/95 to-orange-50/90 backdrop-blur-md rounded-2xl px-4 py-3 shadow-2xl border border-amber-300/50 overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "corner-decoration top-0 left-0 w-16 h-16 rounded-br-2xl" }), /* @__PURE__ */ React.createElement("div", { className: "corner-decoration top-0 right-0 w-12 h-12 rounded-bl-2xl" }), /* @__PURE__ */ React.createElement("div", { className: "corner-decoration bottom-0 left-0 w-10 h-10 rounded-tr-2xl" }), /* @__PURE__ */ React.createElement("div", { className: "corner-decoration bottom-0 right-0 w-14 h-14 rounded-tl-2xl" }), /* @__PURE__ */ React.createElement("div", { className: "flex items-start space-x-4" }, /* @__PURE__ */ React.createElement("div", { className: "message-number flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-2 border-amber-300/50" }, /* @__PURE__ */ React.createElement("span", {
		className: "text-white text-lg font-bold xiuxian-text",
		style: { fontFamily: "tttgbnumber" }
	}, index + 1)), /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "message-content rounded-xl px-3 py-2 border border-amber-200/50" }, /* @__PURE__ */ React.createElement("div", {
		className: "text-lg text-gray-800 font-medium leading-relaxed xiuxian-text",
		style: { fontFamily: "tttgbnumber" }
	}, item)))), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-2 left-1/2 transform -translate-x-1/2 w-3/4 h-0.5 bg-gradient-to-r from-transparent via-amber-400/60 to-transparent rounded-full" })), index < temp.length - 1 && /* @__PURE__ */ React.createElement("div", { className: "connection-line absolute left-6 top-full w-0.5 h-6" })))), /* @__PURE__ */ React.createElement("div", { className: "text-center mt-5" }, /* @__PURE__ */ React.createElement("div", { className: "bottom-decoration inline-block px-6 py-3 rounded-xl" }, /* @__PURE__ */ React.createElement("span", {
		className: "text-amber-100 text-sm font-medium xiuxian-text",
		style: { fontFamily: "tttgbnumber" }
	}, "🎭 修仙之路，永无止境 🎭"))))));
};

export { Temp as default };