// src/model/utils/number.ts
/**
* 校验并转换正整数（原实现为异步，保持兼容仍返回 Promise）
* 合法范围: 1~13 位非 0 开头数字；非法输入统一返回 1
*/
function convert2integer(amount) {
	const fallback = 1;
	if (!/^[1-9][0-9]{0,12}$/.test(String(amount))) return fallback;
	return Math.floor(Number(amount));
}
/**
* 大数字格式化（兼容原逻辑的单位区间）
*/
function bigNumberTransform(value) {
	if (!Number.isFinite(value)) return "0";
	for (const u of [
		{
			limit: 0x2386f26fc10000,
			text: "千万亿",
			divisor: 0x38d7ea4c68000
		},
		{
			limit: 0x9184e72a000,
			text: "万亿",
			divisor: 0xe8d4a51000
		},
		{
			limit: 0xe8d4a51000,
			text: "千亿",
			divisor: 1e11
		},
		{
			limit: 1e11,
			text: "亿",
			divisor: 1e8
		},
		{
			limit: 1e8,
			text: "千万",
			divisor: 1e7
		},
		{
			limit: 1e4,
			text: "万",
			divisor: 1e4
		},
		{
			limit: 1e3,
			text: "千",
			divisor: 1e3
		}
	]) if (value >= u.limit) {
		const base = value / u.divisor;
		return (Number.isInteger(base) ? base : base.toFixed(2)) + u.text;
	}
	return String(value);
}
/**
* 计算战力
*/
function GetPower(atk, def, hp, bao) {
	return Math.floor((atk + def * .8 + hp * .6) * (bao + 1));
}
/**
* 简单数值转化（保留旧接口行为）
*/
function datachange(data) {
	if (data / 0xe8d4a51000 > 1) return Math.floor(data * 100 / 0xe8d4a51000) / 100 + "万亿";
	else if (data / 1e8 > 1) return Math.floor(data * 100 / 1e8) / 100 + "亿";
	else if (data / 1e4 > 1) return Math.floor(data * 100 / 1e4) / 100 + "万";
	else return data + "";
}
var number_default = {
	convert2integer,
	bigNumberTransform,
	GetPower,
	datachange
};
/**
*
* @param value 输入的值
* @param initValue 初始化值
* @returns
*/
const compulsoryToNumber = (inputValue, initValue = 1) => {
	const iv = +initValue < 1 ? 1 : initValue;
	const value = Number(inputValue);
	return isNaN(value) || value < iv ? iv : value;
};

export { GetPower, bigNumberTransform, compulsoryToNumber, convert2integer, datachange, number_default as default };