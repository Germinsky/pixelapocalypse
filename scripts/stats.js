const hre = require("hardhat");

async function main() {
  const contractAddress = process.argv[2];
  
  if (!contractAddress) {
    console.error("❌ Please provide contract address");
    console.log("Usage: node scripts/stats.js <CONTRACT_ADDRESS>");
    process.exit(1);
  }
  
  console.log("📊 Pixel Apocalypse Canvas Statistics\n");
  console.log("Contract:", contractAddress);
  console.log("Network:", hre.network.name, "\n");
  
  const pixelApocalypse = await hre.ethers.getContractAt("PixelApocalypse", contractAddress);
  
  // Get basic stats
  const totalMinted = await pixelApocalypse.totalMinted();
  const isFullySold = await pixelApocalypse.isFullySold();
  const currentPrice = await pixelApocalypse.getCurrentPrice();
  
  console.log("═══════════════════════════════════════");
  console.log("📈 SUPPLY STATS");
  console.log("═══════════════════════════════════════");
  console.log(`Total Minted:     ${totalMinted} / ${await pixelApocalypse.TOTAL_PIXELS()}`);
  console.log(`Completion:       ${(Number(totalMinted) / 10000 * 100).toFixed(2)}%`);
  console.log(`Fully Sold:       ${isFullySold ? "✅ YES" : "❌ NO"}`);
  
  console.log("\n═══════════════════════════════════════");
  console.log("💰 PRICING");
  console.log("═══════════════════════════════════════");
  console.log(`Current Price:    ${hre.ethers.formatEther(currentPrice)} ETH`);
  
  // Calculate which tier we're in
  const supply = Number(totalMinted);
  let tier = 1;
  if (supply >= 6000) tier = 4;
  else if (supply >= 3000) tier = 3;
  else if (supply >= 1000) tier = 2;
  
  console.log(`Current Tier:     ${tier}/4`);
  console.log(`Tier 1 (0-999):   ${hre.ethers.formatEther(await pixelApocalypse.TIER_1_PRICE())} ETH`);
  console.log(`Tier 2 (1k-3k):   ${hre.ethers.formatEther(await pixelApocalypse.TIER_2_PRICE())} ETH`);
  console.log(`Tier 3 (3k-6k):   ${hre.ethers.formatEther(await pixelApocalypse.TIER_3_PRICE())} ETH`);
  console.log(`Tier 4 (6k-10k):  ${hre.ethers.formatEther(await pixelApocalypse.TIER_4_PRICE())} ETH`);
  
  // Calculate total revenue potential
  const tier1Revenue = 1000 * 0.01;
  const tier2Revenue = 2000 * 0.02;
  const tier3Revenue = 3000 * 0.03;
  const tier4Revenue = 4000 * 0.05;
  const totalPotential = tier1Revenue + tier2Revenue + tier3Revenue + tier4Revenue;
  
  console.log(`\nTotal Potential:  ${totalPotential} ETH (if all minted)`);
  
  // Get contract balance
  const balance = await hre.ethers.provider.getBalance(contractAddress);
  console.log(`Contract Balance: ${hre.ethers.formatEther(balance)} ETH`);
  
  console.log("\n═══════════════════════════════════════");
  console.log("🎨 CANVAS INFO");
  console.log("═══════════════════════════════════════");
  console.log(`Canvas Size:      ${await pixelApocalypse.CANVAS_SIZE()}x${await pixelApocalypse.CANVAS_SIZE()}`);
  console.log(`Total Pixels:     ${await pixelApocalypse.TOTAL_PIXELS()}`);
  console.log(`Available:        ${10000 - Number(totalMinted)}`);
  
  // Sample some pixel data if any exist
  if (totalMinted > 0n) {
    console.log("\n═══════════════════════════════════════");
    console.log("🖼️  SAMPLE PIXELS (First 3)");
    console.log("═══════════════════════════════════════");
    
    const sampleCount = Math.min(3, Number(totalMinted));
    for (let i = 0; i < sampleCount; i++) {
      try {
        const pixel = await pixelApocalypse.getPixel(i);
        const owner = await pixelApocalypse.ownerOf(i);
        const message = await pixelApocalypse.getPixelMessage(i);
        
        console.log(`\nToken #${i}:`);
        console.log(`  Position: (${pixel.x}, ${pixel.y})`);
        console.log(`  RGB: (${pixel.red}, ${pixel.green}, ${pixel.blue})`);
        console.log(`  Owner: ${owner.slice(0, 6)}...${owner.slice(-4)}`);
        if (message) {
          console.log(`  Message: "${message.slice(0, 50)}${message.length > 50 ? '...' : ''}"`);
        }
      } catch (error) {
        console.log(`  Error reading pixel ${i}`);
      }
    }
  }
  
  console.log("\n═══════════════════════════════════════");
  console.log("🔗 LINKS");
  console.log("═══════════════════════════════════════");
  
  if (hre.network.name === "baseSepolia") {
    console.log(`Explorer: https://sepolia.basescan.org/address/${contractAddress}`);
  } else if (hre.network.name === "base") {
    console.log(`Explorer: https://basescan.org/address/${contractAddress}`);
  }
  
  console.log("\n✅ Stats retrieved successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
