# Pixel Apocalypse 🎨

A 100x100 pixel NFT canvas on Base L2 with tiered pricing and airdrop reveal mechanism.

## Features

- **10,000 Unique Pixels**: Each pixel is an ERC-721 NFT with RGB color, position (x,y), and optional message
- **Tiered Pricing**:
  - First 1,000: 0.01 ETH
  - Next 2,000: 0.02 ETH
  - Next 3,000: 0.03 ETH
  - Final 4,000: 0.05 ETH
- **Airdrop Mechanism**: QR code/seed revealed after full sale for wallet split among all holders
- **Gas Optimized**: Struct packing, minimal storage operations, Base L2 compatible
- **Security**: ReentrancyGuard, Pausable, Ownable from OpenZeppelin

## Smart Contract

### Key Functions

```solidity
// Mint a pixel
function mintPixel(uint8 x, uint8 y, uint8 red, uint8 green, uint8 blue, string calldata message) external payable

// Update pixel color (owner only)
function updatePixelColor(uint256 tokenId, uint8 red, uint8 green, uint8 blue) external

// Set/update pixel message (owner only)
function setPixelMessage(uint256 tokenId, string calldata message) external

// Get current mint price
function getCurrentPrice() public view returns (uint256)

// Check position availability
function isPositionAvailable(uint8 x, uint8 y) external view returns (bool)
```

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Edit .env and add your PRIVATE_KEY and API keys
```

## Development

```bash
# Compile contracts
npm run compile

# Run tests
npm test

# Run local node
npm run node

# Deploy to local network
npm run deploy:local

# Deploy to Base Sepolia testnet
npm run deploy:base-sepolia

# Deploy to Base mainnet
npm run deploy:base
```

## Testing

Comprehensive test suite covering:
- Minting with correct pricing
- Position collision detection
- RGB color validation
- Message storage (280 char limit)
- Owner-only updates
- Withdrawal mechanism
- Pause/unpause functionality
- Gas optimization targets

```bash
npm test
```

## Gas Optimization

- **Coordinate Packing**: x,y packed into uint16 (2 bytes)
- **RGB Packing**: RGB values stored as uint8 (1 byte each)
- **Separate Message Storage**: Messages stored in separate mapping to avoid struct bloat
- **Minimal Storage Reads**: Position checking uses packed uint16 lookup
- **Base L2 Target**: < 200k gas per mint

## Deployment

### Base Sepolia (Testnet)

```bash
npm run deploy:base-sepolia
```

### Base Mainnet

```bash
npm run deploy:base
```

## Verification

```bash
npx hardhat verify --network baseSepolia <CONTRACT_ADDRESS>
```

## Frontend Integration

The frontend uses:
- **Next.js 14** with App Router
- **wagmi/viem** for Base RPC integration
- **RainbowKit** for wallet connections
- **Canvas API** for pixel visualization

See `frontend/` directory for full implementation.

## Security

- ✅ ReentrancyGuard on all payable functions
- ✅ Pausable for emergency stops
- ✅ Ownable with proper access control
- ✅ Input validation on all coordinates and colors
- ✅ Message length limits (280 chars)
- ✅ No custom precompiles (Base OP Stack compatible)

## License

MIT

## Author

Digital Prophets
