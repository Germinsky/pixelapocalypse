const hre = require("hardhat");

async function main() {
  console.log("🎨 Deploying Pixel Apocalypse to", hre.network.name);
  
  const [deployer] = await hre.ethers.getSigners();
  console.log("📍 Deploying with account:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH");
  
  // Deploy contract
  const PixelApocalypse = await hre.ethers.getContractFactory("PixelApocalypse");
  console.log("⏳ Deploying contract...");
  
  const pixelApocalypse = await PixelApocalypse.deploy();
  await pixelApocalypse.waitForDeployment();
  
  const address = await pixelApocalypse.getAddress();
  console.log("✅ PixelApocalypse deployed to:", address);
  
  // Display contract info
  console.log("\n📊 Contract Info:");
  console.log("   Canvas Size:", await pixelApocalypse.CANVAS_SIZE());
  console.log("   Total Pixels:", await pixelApocalypse.TOTAL_PIXELS());
  console.log("   Tier 1 Price:", hre.ethers.formatEther(await pixelApocalypse.TIER_1_PRICE()), "ETH");
  console.log("   Tier 2 Price:", hre.ethers.formatEther(await pixelApocalypse.TIER_2_PRICE()), "ETH");
  console.log("   Tier 3 Price:", hre.ethers.formatEther(await pixelApocalypse.TIER_3_PRICE()), "ETH");
  console.log("   Tier 4 Price:", hre.ethers.formatEther(await pixelApocalypse.TIER_4_PRICE()), "ETH");
  
  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    contract: address,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber()
  };
  
  console.log("\n💾 Deployment Info:");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  
  // Verification instructions
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\n🔍 To verify on BaseScan:");
    console.log(`npx hardhat verify --network ${hre.network.name} ${address}`);
  }
  
  console.log("\n🎉 Deployment complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
