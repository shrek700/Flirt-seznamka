// api/buyTokens.js
export default async function handler(req, res) {
  const { amount, userId } = req.body;

  // tady zavoláš PayPal API s amount a userem
  // po potvrzení:
  res.status(200).json({ success: true, tokensBought: amount });
}
