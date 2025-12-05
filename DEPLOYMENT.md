# 🚀 Deployment Guide - Pixel Apocalypse

## Prerequisites

1. **Node.js** installed (v18+)
2. **Base Sepolia ETH** for testnet deployment (get from [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-ethereum-goerli-faucet))
3. **Private Key** with funds
4. **BaseScan API Key** (optional, for verification) from [BaseScan](https://basescan.org/myapikey)

## Step-by-Step Deployment

### 1. Setup Environment

```bash
# Clone/navigate to project
cd pixel-apocalypse

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
```

Edit `.env` and add:
```env
PRIVATE_KEY=your_private_key_here
BASESCAN_API_KEY=your_api_key_here
```

### 2. Test Locally

```bash
# Compile contracts
npm run compile

# Run tests
npm test

# Optional: Check gas usage
npm run test:gas
```

Expected output:
- ✅ 21 tests passing
- Gas per mint: ~150k

### 3. Deploy to Base Sepolia (Testnet)

```bash
npm run deploy:base-sepolia
```

Expected output:
```
🎨 Deploying Pixel Apocalypse to baseSepolia
📍 Deploying with account: 0x...
💰 Account balance: X.XXX ETH
⏳ Deploying contract...
✅ PixelApocalypse deployed to: 0x...
```

**Save the contract address!**

### 4. Verify Contract (Optional)

```bash
npx hardhat verify --network baseSepolia <CONTRACT_ADDRESS>
```

### 5. Test Interactions

```bash
# Get canvas statistics
node scripts/stats.js <CONTRACT_ADDRESS>

# Mint a test pixel
node scripts/interact.js <CONTRACT_ADDRESS>
```

### 6. Deploy to Base Mainnet

⚠️ **Only after thorough testing on testnet!**

```bash
# Ensure you have ETH on Base mainnet
npm run deploy:base
```

## Post-Deployment Checklist

- [ ] Contract deployed successfully
- [ ] Contract verified on BaseScan
- [ ] Test mint transaction successful
- [ ] Ownership confirmed
- [ ] Pause/unpause working
- [ ] Pricing tiers correct
- [ ] Position collision working
- [ ] Message storage working
- [ ] Withdrawal tested

## Common Issues

### "Insufficient funds"
- Make sure your deployer account has ETH on the target network
- Base Sepolia: Get from faucet
- Base mainnet: Bridge from Ethereum

### "Nonce too low"
- Reset your account in MetaMask or wait for pending transactions

### "Invalid API Key"
- Check your BASESCAN_API_KEY in .env
- Ensure you're using Base-specific API key, not Ethereum

### "Gas estimation failed"
- Check your RPC endpoint is working
- Try increasing gas limit manually

## Network Details

### Base Sepolia (Testnet)
- **Chain ID**: 84532
- **RPC**: https://sepolia.base.org
- **Explorer**: https://sepolia.basescan.org
- **Faucet**: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet

### Base Mainnet
- **Chain ID**: 8453
- **RPC**: https://mainnet.base.org
- **Explorer**: https://basescan.org
- **Bridge**: https://bridge.base.org

## Gas Costs (Approximate)

On Base L2:
- **Contract Deployment**: ~3-5M gas (~0.01-0.02 ETH)
- **Mint Pixel**: ~150k gas (~0.0005-0.001 ETH)
- **Update Color**: ~50k gas (~0.0002-0.0003 ETH)
- **Set Message**: ~50-100k gas (depends on message length)

## Emergency Procedures

### Pause Contract
```javascript
const contract = await ethers.getContractAt("PixelApocalypse", ADDRESS);
await contract.pause();
```

### Unpause Contract
```javascript
await contract.unpause();
```

### Withdraw Funds
```javascript
await contract.withdraw();
```

## Next Steps After Deployment

1. **Update README** with contract address
2. **Update frontend** config with contract address
3. **Test all functions** via frontend
4. **Monitor transactions** on BaseScan
5. **Set up monitoring** for contract events
6. **Prepare marketing** materials with contract link

## Support

- Check tests: `npm test`
- View stats: `node scripts/stats.js <ADDRESS>`
- BaseScan: https://basescan.org/address/<ADDRESS>
- Base Discord: https://discord.gg/base

---

**Ready to deploy? Start with testnet!**

```bash
npm run deploy:base-sepolia
```
