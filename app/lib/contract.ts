export const CONTRACT_ADDRESS = "0x249DCD14d6A6c26e274Ebe81ADbae9715c90811c";

export const CONTRACT_ABI = [
  {
    "inputs": [],
    "name": "CANVAS_SIZE",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getCurrentPrice",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalMinted",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint8", "name": "x", "type": "uint8" },
      { "internalType": "uint8", "name": "y", "type": "uint8" },
      { "internalType": "uint8", "name": "red", "type": "uint8" },
      { "internalType": "uint8", "name": "green", "type": "uint8" },
      { "internalType": "uint8", "name": "blue", "type": "uint8" },
      { "internalType": "string", "name": "message", "type": "string" }
    ],
    "name": "mintPixel",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint8", "name": "x", "type": "uint8" },
      { "internalType": "uint8", "name": "y", "type": "uint8" }
    ],
    "name": "isPositionTaken",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "tokenId", "type": "uint256" }],
    "name": "getPixel",
    "outputs": [
      {
        "components": [
          { "internalType": "uint8", "name": "red", "type": "uint8" },
          { "internalType": "uint8", "name": "green", "type": "uint8" },
          { "internalType": "uint8", "name": "blue", "type": "uint8" },
          { "internalType": "uint8", "name": "x", "type": "uint8" },
          { "internalType": "uint8", "name": "y", "type": "uint8" },
          { "internalType": "string", "name": "message", "type": "string" }
        ],
        "internalType": "struct PixelApocalypse.Pixel",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const;
