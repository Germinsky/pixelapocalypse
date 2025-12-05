// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title PixelApocalypse
 * @author Digital Prophets
 * @notice 100x100 pixel canvas NFT with tiered pricing and airdrop reveal mechanism
 * @dev Optimized for Base L2 with gas-efficient struct packing and minimal storage operations
 */
contract PixelApocalypse is ERC721, Ownable, ReentrancyGuard, Pausable {
    
    /// @notice Pixel data packed for gas efficiency
    /// @dev RGB values packed into uint24 (3 bytes), position in uint16 (2 bytes each)
    struct Pixel {
        uint8 red;       // 0-255
        uint8 green;     // 0-255
        uint8 blue;      // 0-255
        uint8 x;         // 0-99
        uint8 y;         // 0-99
        string message;  // Optional message (stored separately to avoid struct bloat)
    }
    
    /// @notice Constants for canvas and pricing
    uint16 public constant CANVAS_SIZE = 100;
    uint16 public constant TOTAL_PIXELS = 10000; // 100 * 100
    uint256 public constant TIER_1_LIMIT = 1000;
    uint256 public constant TIER_2_LIMIT = 3000;
    uint256 public constant TIER_3_LIMIT = 6000;
    
    uint256 public constant TIER_1_PRICE = 0.01 ether;
    uint256 public constant TIER_2_PRICE = 0.02 ether;
    uint256 public constant TIER_3_PRICE = 0.03 ether;
    uint256 public constant TIER_4_PRICE = 0.05 ether;
    
    /// @notice State variables
    uint256 private _nextTokenId;
    bool public isFullySold;
    string public revealData; // QR code / seed phrase revealed after full sale
    
    /// @notice Mappings for pixel data and ownership tracking
    mapping(uint256 => Pixel) public pixels; // tokenId => Pixel
    mapping(uint16 => bool) public positionTaken; // Pack x,y into uint16 for gas efficiency
    mapping(uint256 => string) public pixelMessages; // tokenId => message (stored separately)
    
    /// @notice Events for tracking all state changes
    event PixelMinted(
        uint256 indexed tokenId, 
        address indexed owner, 
        uint8 x, 
        uint8 y, 
        uint8 red, 
        uint8 green, 
        uint8 blue,
        uint256 price
    );
    event PixelUpdated(uint256 indexed tokenId, uint8 red, uint8 green, uint8 blue);
    event MessageSet(uint256 indexed tokenId, string message);
    event CanvasCompleted(uint256 timestamp);
    event RevealDataSet(string data);
    event FundsWithdrawn(address indexed to, uint256 amount);
    
    constructor() ERC721("Pixel Apocalypse", "PIXEL") Ownable(msg.sender) {}
    
    /**
     * @notice Mint a pixel at specified coordinates with RGB color
     * @param x X coordinate (0-99)
     * @param y Y coordinate (0-99)
     * @param red Red value (0-255)
     * @param green Green value (0-255)
     * @param blue Blue value (0-255)
     * @param message Optional message (can be empty string)
     * @return tokenId The minted token ID
     */
    function mintPixel(
        uint8 x,
        uint8 y,
        uint8 red,
        uint8 green,
        uint8 blue,
        string calldata message
    ) external payable nonReentrant whenNotPaused returns (uint256) {
        require(x < CANVAS_SIZE, "X out of bounds");
        require(y < CANVAS_SIZE, "Y out of bounds");
        require(!isFullySold, "Canvas fully sold");
        
        // Pack coordinates into uint16 for efficient lookup
        uint16 position = packCoordinates(x, y);
        require(!positionTaken[position], "Position already minted");
        
        // Check correct payment tier
        uint256 currentPrice = getCurrentPrice();
        require(msg.value >= currentPrice, "Insufficient payment");
        
        uint256 tokenId = _nextTokenId++;
        
        // Mark position as taken
        positionTaken[position] = true;
        
        // Store pixel data
        pixels[tokenId] = Pixel({
            red: red,
            green: green,
            blue: blue,
            x: x,
            y: y,
            message: "" // Message stored separately for gas efficiency
        });
        
        // Store message if provided
        if (bytes(message).length > 0) {
            require(bytes(message).length <= 280, "Message too long"); // Twitter-length limit
            pixelMessages[tokenId] = message;
            emit MessageSet(tokenId, message);
        }
        
        // Mint NFT
        _safeMint(msg.sender, tokenId);
        
        emit PixelMinted(tokenId, msg.sender, x, y, red, green, blue, currentPrice);
        
        // Check if canvas is complete
        if (_nextTokenId == TOTAL_PIXELS) {
            isFullySold = true;
            emit CanvasCompleted(block.timestamp);
        }
        
        // Refund excess payment
        if (msg.value > currentPrice) {
            (bool success, ) = msg.sender.call{value: msg.value - currentPrice}("");
            require(success, "Refund failed");
        }
        
        return tokenId;
    }
    
    /**
     * @notice Update pixel color (only by owner)
     * @param tokenId Token ID to update
     * @param red New red value
     * @param green New green value
     * @param blue New blue value
     */
    function updatePixelColor(
        uint256 tokenId,
        uint8 red,
        uint8 green,
        uint8 blue
    ) external {
        require(ownerOf(tokenId) == msg.sender, "Not pixel owner");
        
        Pixel storage pixel = pixels[tokenId];
        pixel.red = red;
        pixel.green = green;
        pixel.blue = blue;
        
        emit PixelUpdated(tokenId, red, green, blue);
    }
    
    /**
     * @notice Set or update message for a pixel
     * @param tokenId Token ID to update
     * @param message New message
     */
    function setPixelMessage(uint256 tokenId, string calldata message) external {
        require(ownerOf(tokenId) == msg.sender, "Not pixel owner");
        require(bytes(message).length <= 280, "Message too long");
        
        pixelMessages[tokenId] = message;
        emit MessageSet(tokenId, message);
    }
    
    /**
     * @notice Get current mint price based on supply
     * @return Current price in wei
     */
    function getCurrentPrice() public view returns (uint256) {
        uint256 supply = _nextTokenId;
        
        if (supply < TIER_1_LIMIT) {
            return TIER_1_PRICE;
        } else if (supply < TIER_2_LIMIT) {
            return TIER_2_PRICE;
        } else if (supply < TIER_3_LIMIT) {
            return TIER_3_PRICE;
        } else {
            return TIER_4_PRICE;
        }
    }
    
    /**
     * @notice Get pixel data for a token
     * @param tokenId Token ID to query
     * @return Pixel struct data
     */
    function getPixel(uint256 tokenId) external view returns (Pixel memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return pixels[tokenId];
    }
    
    /**
     * @notice Get message for a pixel
     * @param tokenId Token ID to query
     * @return Message string
     */
    function getPixelMessage(uint256 tokenId) external view returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return pixelMessages[tokenId];
    }
    
    /**
     * @notice Check if position is available
     * @param x X coordinate
     * @param y Y coordinate
     * @return true if available
     */
    function isPositionAvailable(uint8 x, uint8 y) external view returns (bool) {
        require(x < CANVAS_SIZE && y < CANVAS_SIZE, "Coordinates out of bounds");
        return !positionTaken[packCoordinates(x, y)];
    }
    
    /**
     * @notice Get total minted count
     * @return Current supply
     */
    function totalMinted() external view returns (uint256) {
        return _nextTokenId;
    }
    
    /**
     * @notice Set reveal data (QR code / seed) - only after full sale
     * @param data Reveal data string
     */
    function setRevealData(string calldata data) external onlyOwner {
        require(isFullySold, "Canvas not fully sold");
        require(bytes(revealData).length == 0, "Reveal already set");
        
        revealData = data;
        emit RevealDataSet(data);
    }
    
    /**
     * @notice Withdraw contract balance to owner
     */
    function withdraw() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        (bool success, ) = owner().call{value: balance}("");
        require(success, "Withdrawal failed");
        
        emit FundsWithdrawn(owner(), balance);
    }
    
    /**
     * @notice Emergency pause
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @notice Unpause
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    /**
     * @dev Pack x,y coordinates into uint16 for gas-efficient storage
     * @param x X coordinate (0-99)
     * @param y Y coordinate (0-99)
     * @return Packed position as uint16
     */
    function packCoordinates(uint8 x, uint8 y) internal pure returns (uint16) {
        return (uint16(x) << 8) | uint16(y);
    }
    
    /**
     * @dev Required override for ERC721
     */
    function _update(address to, uint256 tokenId, address auth)
        internal
        override
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }
}
