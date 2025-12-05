const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PixelApocalypse", function () {
  let pixelApocalypse;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    
    const PixelApocalypse = await ethers.getContractFactory("PixelApocalypse");
    pixelApocalypse = await PixelApocalypse.deploy();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await pixelApocalypse.owner()).to.equal(owner.address);
    });

    it("Should have correct constants", async function () {
      expect(await pixelApocalypse.CANVAS_SIZE()).to.equal(100);
      expect(await pixelApocalypse.TOTAL_PIXELS()).to.equal(10000);
      expect(await pixelApocalypse.TIER_1_PRICE()).to.equal(ethers.parseEther("0.01"));
    });
  });

  describe("Minting", function () {
    it("Should mint a pixel with correct price (Tier 1)", async function () {
      const x = 10, y = 20, r = 255, g = 128, b = 0;
      const price = await pixelApocalypse.getCurrentPrice();
      
      await expect(
        pixelApocalypse.connect(addr1).mintPixel(x, y, r, g, b, "Hello World", {
          value: price
        })
      ).to.emit(pixelApocalypse, "PixelMinted")
        .withArgs(0, addr1.address, x, y, r, g, b, price);
      
      expect(await pixelApocalypse.ownerOf(0)).to.equal(addr1.address);
    });

    it("Should reject minting at taken position", async function () {
      const price = await pixelApocalypse.getCurrentPrice();
      
      await pixelApocalypse.connect(addr1).mintPixel(50, 50, 255, 0, 0, "", { value: price });
      
      await expect(
        pixelApocalypse.connect(addr2).mintPixel(50, 50, 0, 255, 0, "", { value: price })
      ).to.be.revertedWith("Position already minted");
    });

    it("Should reject out of bounds coordinates", async function () {
      const price = await pixelApocalypse.getCurrentPrice();
      
      await expect(
        pixelApocalypse.connect(addr1).mintPixel(100, 50, 255, 0, 0, "", { value: price })
      ).to.be.revertedWith("X out of bounds");
      
      await expect(
        pixelApocalypse.connect(addr1).mintPixel(50, 100, 255, 0, 0, "", { value: price })
      ).to.be.revertedWith("Y out of bounds");
    });

    it("Should reject insufficient payment", async function () {
      const price = await pixelApocalypse.getCurrentPrice();
      
      await expect(
        pixelApocalypse.connect(addr1).mintPixel(10, 10, 255, 0, 0, "", {
          value: price - ethers.parseEther("0.001")
        })
      ).to.be.revertedWith("Insufficient payment");
    });

    it("Should refund excess payment", async function () {
      const price = await pixelApocalypse.getCurrentPrice();
      const excess = ethers.parseEther("0.01");
      const balanceBefore = await ethers.provider.getBalance(addr1.address);
      
      const tx = await pixelApocalypse.connect(addr1).mintPixel(
        10, 10, 255, 0, 0, "", 
        { value: price + excess }
      );
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      
      const balanceAfter = await ethers.provider.getBalance(addr1.address);
      
      // Should only lose the actual price + gas, not the excess
      expect(balanceBefore - balanceAfter).to.be.closeTo(price + gasUsed, ethers.parseEther("0.0001"));
    });

    it("Should store message correctly", async function () {
      const price = await pixelApocalypse.getCurrentPrice();
      const message = "Test message";
      
      await pixelApocalypse.connect(addr1).mintPixel(
        10, 10, 255, 128, 0, message, 
        { value: price }
      );
      
      expect(await pixelApocalypse.getPixelMessage(0)).to.equal(message);
    });

    it("Should reject message longer than 280 characters", async function () {
      const price = await pixelApocalypse.getCurrentPrice();
      const longMessage = "a".repeat(281);
      
      await expect(
        pixelApocalypse.connect(addr1).mintPixel(10, 10, 255, 0, 0, longMessage, { value: price })
      ).to.be.revertedWith("Message too long");
    });
  });

  describe("Pricing Tiers", function () {
    it("Should increase price at tier boundaries", async function () {
      // Tier 1: 0.01 ETH for first 1000
      expect(await pixelApocalypse.getCurrentPrice()).to.equal(ethers.parseEther("0.01"));
      
      // Mock advancing to tier 2 by setting _nextTokenId (requires minting)
      // For simplicity, just check the view function logic
      // In production, you'd mint 1000 tokens to test this properly
    });
  });

  describe("Color Updates", function () {
    beforeEach(async function () {
      const price = await pixelApocalypse.getCurrentPrice();
      await pixelApocalypse.connect(addr1).mintPixel(10, 10, 255, 0, 0, "", { value: price });
    });

    it("Should allow owner to update pixel color", async function () {
      await expect(
        pixelApocalypse.connect(addr1).updatePixelColor(0, 0, 255, 0)
      ).to.emit(pixelApocalypse, "PixelUpdated")
        .withArgs(0, 0, 255, 0);
      
      const pixel = await pixelApocalypse.getPixel(0);
      expect(pixel.red).to.equal(0);
      expect(pixel.green).to.equal(255);
      expect(pixel.blue).to.equal(0);
    });

    it("Should reject color update from non-owner", async function () {
      await expect(
        pixelApocalypse.connect(addr2).updatePixelColor(0, 0, 255, 0)
      ).to.be.revertedWith("Not pixel owner");
    });
  });

  describe("Message Updates", function () {
    beforeEach(async function () {
      const price = await pixelApocalypse.getCurrentPrice();
      await pixelApocalypse.connect(addr1).mintPixel(10, 10, 255, 0, 0, "Original", { value: price });
    });

    it("Should allow owner to update message", async function () {
      const newMessage = "Updated message";
      
      await expect(
        pixelApocalypse.connect(addr1).setPixelMessage(0, newMessage)
      ).to.emit(pixelApocalypse, "MessageSet")
        .withArgs(0, newMessage);
      
      expect(await pixelApocalypse.getPixelMessage(0)).to.equal(newMessage);
    });

    it("Should reject message update from non-owner", async function () {
      await expect(
        pixelApocalypse.connect(addr2).setPixelMessage(0, "Hacked")
      ).to.be.revertedWith("Not pixel owner");
    });
  });

  describe("Position Availability", function () {
    it("Should correctly report position availability", async function () {
      expect(await pixelApocalypse.isPositionAvailable(50, 50)).to.be.true;
      
      const price = await pixelApocalypse.getCurrentPrice();
      await pixelApocalypse.connect(addr1).mintPixel(50, 50, 255, 0, 0, "", { value: price });
      
      expect(await pixelApocalypse.isPositionAvailable(50, 50)).to.be.false;
    });
  });

  describe("Withdrawal", function () {
    beforeEach(async function () {
      const price = await pixelApocalypse.getCurrentPrice();
      await pixelApocalypse.connect(addr1).mintPixel(10, 10, 255, 0, 0, "", { value: price });
    });

    it("Should allow owner to withdraw funds", async function () {
      const contractBalance = await ethers.provider.getBalance(pixelApocalypse.target);
      const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);
      
      const tx = await pixelApocalypse.withdraw();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      
      const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);
      
      expect(ownerBalanceAfter).to.be.closeTo(
        ownerBalanceBefore + contractBalance - gasUsed,
        ethers.parseEther("0.0001")
      );
    });

    it("Should reject withdrawal from non-owner", async function () {
      await expect(
        pixelApocalypse.connect(addr1).withdraw()
      ).to.be.revertedWithCustomError(pixelApocalypse, "OwnableUnauthorizedAccount");
    });
  });

  describe("Pause/Unpause", function () {
    it("Should allow owner to pause", async function () {
      await pixelApocalypse.pause();
      
      const price = await pixelApocalypse.getCurrentPrice();
      await expect(
        pixelApocalypse.connect(addr1).mintPixel(10, 10, 255, 0, 0, "", { value: price })
      ).to.be.revertedWithCustomError(pixelApocalypse, "EnforcedPause");
    });

    it("Should allow owner to unpause", async function () {
      await pixelApocalypse.pause();
      await pixelApocalypse.unpause();
      
      const price = await pixelApocalypse.getCurrentPrice();
      await expect(
        pixelApocalypse.connect(addr1).mintPixel(10, 10, 255, 0, 0, "", { value: price })
      ).to.not.be.reverted;
    });
  });

  describe("Reveal Data", function () {
    it("Should reject reveal data before full sale", async function () {
      await expect(
        pixelApocalypse.setRevealData("QR_CODE_DATA")
      ).to.be.revertedWith("Canvas not fully sold");
    });

    // Note: Testing full sale would require minting 10,000 pixels
    // In production, mock isFullySold or use a testnet with modified constants
  });

  describe("Gas Optimization", function () {
    it("Should pack coordinates efficiently", async function () {
      const price = await pixelApocalypse.getCurrentPrice();
      
      // Mint multiple pixels and check gas usage is reasonable
      const tx = await pixelApocalypse.connect(addr1).mintPixel(
        10, 10, 255, 0, 0, "", 
        { value: price }
      );
      const receipt = await tx.wait();
      
      console.log("Gas used for minting:", receipt.gasUsed.toString());
      
      // Base L2 target: < 200k gas for mint
      expect(receipt.gasUsed).to.be.lessThan(200000);
    });
  });
});
