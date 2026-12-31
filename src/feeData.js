// Shared rate rows for the fee centre and the public fee schedule, so both pages print the same numbers.
export const SPOT_FEE_PAIRS = [
  ['BTC/USDC', '仅PI'],
  ['ETH/USDC', '仅PI'],
  ['BTC/HKD', ''],
  ['ETH/HKD', ''],
  ['USDC/USD', '仅PI'],
  ['BTC/USDT', '仅PI'],
  ['ETH/USDT', '仅PI'],
  ['USDT/USD', '仅PI'],
  ['USDT/HKD', '仅PI'],
]
// OTC is priced the same way this phase: a per-pair base rate with the account's discount applied.
export const OTC_FEE_PAIRS = [
  ['BTC/USDC', 0.15],
  ['ETH/USDC', 0.15],
  ['BTC/HKD', 0.1],
  ['ETH/HKD', 0.1],
  ['USDC/USD', 0.05],
  ['BTC/USDT', 0.15],
  ['ETH/USDT', 0.15],
  ['USDT/USD', 0.05],
  ['USDT/HKD', 0.05],
]
export const CRYPTO_FUNDING_FEES = [
  {
    coin: 'ETH',
    network: 'ETH',
    minDeposit: '0.00010000',
    withdrawFee: '0.00400000',
    minWithdraw: '0.00500000',
  },
  {
    coin: 'USDC',
    network: 'ETH',
    minDeposit: '10.00000000',
    withdrawFee: '10.00000000',
    minWithdraw: '10.00000000',
  },
  {
    coin: 'USDT',
    network: 'ETH',
    minDeposit: '10.00000000',
    withdrawFee: '10.00000000',
    minWithdraw: '10.00000000',
  },
  {
    coin: 'BTC',
    network: 'BTC',
    minDeposit: '0.00005000',
    withdrawFee: '0.00012000',
    minWithdraw: '0.00020000',
  },
]
export const FIAT_FUNDING_FEES = [
  { coin: 'USD', minDeposit: '10.00', withdrawFee: '0.00', minWithdraw: '10.00' },
  { coin: 'HKD', minDeposit: '100.00', withdrawFee: '0.00', minWithdraw: '100.00' },
]
export const REFUND_FEES = ['ETH(ERC20)', 'USDC(ERC20)', 'USDT(ERC20)', 'BTC(Bitcoin)'].map(
  (coin) => ({
    coin,
    fee: 'text441',
  }),
)
