// 手机号脱敏：13812345678 -> 138****5678
const maskPhone = (phone) => {
  if (phone === null || phone === undefined || phone === '') return phone;
  const str = String(phone);
  if (str.length <= 7) return str;
  return `${str.slice(0, 3)}****${str.slice(-4)}`;
};

module.exports = { maskPhone };
