export const MAX_TICKET_PRICE = 1_000_000;

export const isValidMoney = (
  amount: number
): boolean => {
  if (
    !Number.isFinite(amount) ||
    amount < 0 ||
    amount > MAX_TICKET_PRICE
  ) {
    return false;
  }

  const paise = Math.round(amount * 100);

  return (
    Number.isSafeInteger(paise) &&
    paise / 100 === amount
  );
};