import HTML from "../HTML.js";
import MessageWindow from "./MessageWindow.js";
import React from "react";

// src/resources/html/Message/index.tsx
const Message = ({ message, UserId }) => {
	return /* @__PURE__ */ React.createElement(HTML, { className: "w-full h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" }, /* @__PURE__ */ React.createElement("div", { className: "h-full max-w-4xl mx-auto shadow-2xl" }, /* @__PURE__ */ React.createElement(MessageWindow, {
		message,
		UserId
	})));
};

export { Message as default };