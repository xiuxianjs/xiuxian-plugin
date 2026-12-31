import { keys } from "./keys.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "./DataControl.js";

// src/model/shop.ts
async function writeShop(shop) {
	await setDataJSONStringifyByKey(keys.shop("shop"), shop);
}
async function readShop() {
	return await getDataJSONParseByKey(keys.shop("shop")) ?? [];
}
async function existshop(didian) {
	const slot = (await readShop()).find((s) => s.name === didian);
	if (!slot) return false;
	const available = slot.one.filter((t) => t.数量 > 0);
	return available.length > 0 ? available : false;
}
var shop_default = {
	writeShop,
	readShop,
	existshop
};

export { shop_default as default, existshop, readShop, writeShop };