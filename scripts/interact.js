const hre = require("hardhat");

async function main() {
  const contractAddress = process.argv[2];
  
  if (!contractAddress) {
    console.error("❌ Please provide contract address");
    console.log("Usage: node scripts/interact.js <CONTRACT_ADDRESS>");
    process.exit(1);
  }
  
  console.log("🎨 Interacting with Pixel Apocalypse at:", contractAddress);
  
  const [signer] = await hre.ethers.getSigners();
  console.log("📍 Using account:", signer.address);
  
  const pixelApocalypse = await hre.ethers.getContractAt("PixelApocalypse", contractAddress);
  
  // Get contract stats
  console.log("\n📊 Contract Stats:");
  const totalMinted = await pixelApocalypse.totalMinted();
  const currentPrice = await pixelApocalypse.getCurrentPrice();
  const isFullySold = await pixelApocalypse.isFullySold();
  
  console.log("   Total Minted:", totalMinted.toString());
  console.log("   Current Price:", hre.ethers.formatEther(currentPrice), "ETH");
  console.log("   Fully Sold:", isFullySold);
  
  // Example: Mint a pixel
  console.log("\n🖌️  Minting a pixel at (50, 50) with RGB(255, 128, 0)...");
  
  const x = 50, y = 50, r = 255, g = 128, b = 0;
  const message = "Hello from Pixel Apocalypse!";
  
  // Check if position is available
  const isAvailable = await pixelApocalypse.isPositionAvailable(x, y);
  
  if (!isAvailable) {
    console.log("❌ Position (50, 50) is already taken!");
    
    // Find first available position
    console.log("🔍 Finding first available position...");
    for (let i = 0; i < 100; i++) {
      for (let j = 0; j < 100; j++) {
        if (await pixelApocalypse.isPositionAvailable(i, j)) {
          console.log(`✅ Found available position: (${i}, ${j})`);
          return;
        }
      }
    }
  } else {
    console.log("✅ Position is available!");
    
    const tx = await pixelApocalypse.mintPixel(x, y, r, g, b, message, {
      value: currentPrice
    });
    
    console.log("⏳ Transaction sent:", tx.hash);
    const receipt = await tx.wait();
    console.log("✅ Pixel minted! Gas used:", receipt.gasUsed.toString());
    
    // Get the token ID from the event
    const event = receipt.logs.find(log => {
      try {
        return pixelApocalypse.interface.parseLog(log).name === "PixelMinted";
      } catch {
        return false;
      }
    });
    
    if (event) {
      const parsed = pixelApocalypse.interface.parseLog(event);
      const tokenId = parsed.args.tokenId;
      console.log("🎫 Token ID:", tokenId.toString());
      
      // Get pixel data
      const pixel = await pixelApocalypse.getPixel(tokenId);
      console.log("\n🎨 Pixel Data:");
      console.log("   Position: (", pixel.x.toString(), ",", pixel.y.toString(), ")");
      console.log("   RGB: (", pixel.red.toString(), ",", pixel.green.toString(), ",", pixel.blue.toString(), ")");
      console.log("   Message:", await pixelApocalypse.getPixelMessage(tokenId));
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
