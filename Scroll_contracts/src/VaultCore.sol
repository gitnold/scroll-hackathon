// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title Optimized AI Vault Hub Contracts for Scroll zkEVM
 * @notice Cost-effective architecture: Web2 handles heavy logic, blockchain handles custody & proof
 * @dev Separated into 3 contracts: VaultCore (custody), RewardNFT (achievements), VaultRegistry (indexing)
 */

// ============================================================================
// INTERFACES
// ============================================================================

interface IRewardNFT {
    function batchMint(address[] calldata recipients, uint256[] calldata milestoneIds) external;
    function hasReward(address user, uint256 milestoneId) external view returns (bool);
}

// ============================================================================
// 1. VAULT CORE - Asset Custody (Gas-Optimized)
// ============================================================================

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title VaultCore
 * @notice Minimal, gas-optimized vault for ERC20 and ERC721 custody
 * @dev No signature verification, no milestone logic - pure custody only
 */
contract VaultCore is IERC721Receiver, ReentrancyGuard, Pausable, Ownable {
    
    // ─────────────────────────────────────────────────────────────────────
    // STATE VARIABLES (Optimized Storage)
    // ─────────────────────────────────────────────────────────────────────
    
    // ERC20 balances: user => token => amount
    mapping(address => mapping(address => uint256)) public tokenBalances;
    
    // ERC721 ownership: nftContract => tokenId => owner
    mapping(address => mapping(uint256 => address)) public nftOwners;
    
    // User's deposited NFTs list: user => nftContract => tokenId[]
    mapping(address => mapping(address => uint256[])) private userNFTs;
    
    // Emergency withdrawal flag
    bool public emergencyMode;
    
    // ─────────────────────────────────────────────────────────────────────
    // EVENTS
    // ─────────────────────────────────────────────────────────────────────
    
    event TokenDeposited(address indexed user, address indexed token, uint256 amount, uint256 timestamp);
    event TokenWithdrawn(address indexed user, address indexed token, uint256 amount, uint256 timestamp);
    event NFTDeposited(address indexed user, address indexed nftContract, uint256 indexed tokenId, uint256 timestamp);
    event NFTWithdrawn(address indexed user, address indexed nftContract, uint256 indexed tokenId, uint256 timestamp);
    event EmergencyModeActivated(uint256 timestamp);
    
    // ─────────────────────────────────────────────────────────────────────
    // ERRORS (Gas-efficient custom errors)
    // ─────────────────────────────────────────────────────────────────────
    
    error InsufficientBalance(uint256 requested, uint256 available);
    error NotNFTOwner();
    error InvalidAddress();
    error InvalidAmount();
    error TransferFailed();


    //CONSTRUCTOR
    constructor () Ownable(msg.sender) {
        
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // ERC20 FUNCTIONS
    // ─────────────────────────────────────────────────────────────────────
    
    /**
     * @notice Deposit ERC20 tokens into vault
     * @param token ERC20 token address
     * @param amount Amount to deposit
     */
    function depositToken(address token, uint256 amount) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        if (token == address(0)) revert InvalidAddress();
        if (amount == 0) revert InvalidAmount();
        
        // Transfer tokens from user to vault
        bool success = IERC20(token).transferFrom(msg.sender, address(this), amount);
        if (!success) revert TransferFailed();
        
        // Update balance
        tokenBalances[msg.sender][token] += amount;
        
        emit TokenDeposited(msg.sender, token, amount, block.timestamp);
    }
    
    /**
     * @notice Withdraw ERC20 tokens from vault
     * @param token ERC20 token address
     * @param amount Amount to withdraw
     */
    function withdrawToken(address token, uint256 amount) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        if (amount == 0) revert InvalidAmount();
        
        uint256 balance = tokenBalances[msg.sender][token];
        if (balance < amount) revert InsufficientBalance(amount, balance);
        
        // Update balance before transfer (CEI pattern)
        tokenBalances[msg.sender][token] -= amount;
        
        // Transfer tokens to user
        bool success = IERC20(token).transfer(msg.sender, amount);
        if (!success) revert TransferFailed();
        
        emit TokenWithdrawn(msg.sender, token, amount, block.timestamp);
    }
    
    /**
     * @notice Batch deposit multiple tokens (gas-efficient)
     * @param tokens Array of token addresses
     * @param amounts Array of amounts (must match tokens length)
     */
    function batchDepositTokens(address[] calldata tokens, uint256[] calldata amounts)
        external
        nonReentrant
        whenNotPaused
    {
        require(tokens.length == amounts.length, "Length mismatch");
        
        for (uint256 i = 0; i < tokens.length; i++) {
            if (tokens[i] == address(0) || amounts[i] == 0) continue;
            
            bool success = IERC20(tokens[i]).transferFrom(msg.sender, address(this), amounts[i]);
            if (success) {
                tokenBalances[msg.sender][tokens[i]] += amounts[i];
                emit TokenDeposited(msg.sender, tokens[i], amounts[i], block.timestamp);
            }
        }
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // ERC721 FUNCTIONS
    // ─────────────────────────────────────────────────────────────────────
    
    /**
     * @notice Deposit NFT into vault
     * @param nftContract NFT contract address
     * @param tokenId Token ID to deposit
     */
    function depositNFT(address nftContract, uint256 tokenId)
        external
        nonReentrant
        whenNotPaused
    {
        if (nftContract == address(0)) revert InvalidAddress();
        
        // Transfer NFT to vault
        IERC721(nftContract).safeTransferFrom(msg.sender, address(this), tokenId);
        
        // Record ownership
        nftOwners[nftContract][tokenId] = msg.sender;
        userNFTs[msg.sender][nftContract].push(tokenId);
        
        emit NFTDeposited(msg.sender, nftContract, tokenId, block.timestamp);
    }
    
    /**
     * @notice Withdraw NFT from vault
     * @param nftContract NFT contract address
     * @param tokenId Token ID to withdraw
     */
    function withdrawNFT(address nftContract, uint256 tokenId)
        external
        nonReentrant
        whenNotPaused
    {
        if (nftOwners[nftContract][tokenId] != msg.sender) revert NotNFTOwner();
        
        // Clear ownership
        delete nftOwners[nftContract][tokenId];
        _removeNFTFromUser(msg.sender, nftContract, tokenId);
        
        // Transfer NFT back to user
        IERC721(nftContract).safeTransferFrom(address(this), msg.sender, tokenId);
        
        emit NFTWithdrawn(msg.sender, nftContract, tokenId, block.timestamp);
    }
    
    /**
     * @notice Get all NFTs deposited by user for a specific collection
     * @param user User address
     * @param nftContract NFT contract address
     * @return Array of token IDs
     */
    function getUserNFTs(address user, address nftContract) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return userNFTs[user][nftContract];
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // INTERNAL HELPERS
    // ─────────────────────────────────────────────────────────────────────
    
    function _removeNFTFromUser(address user, address nftContract, uint256 tokenId) private {
        uint256[] storage nfts = userNFTs[user][nftContract];
        for (uint256 i = 0; i < nfts.length; i++) {
            if (nfts[i] == tokenId) {
                nfts[i] = nfts[nfts.length - 1];
                nfts.pop();
                break;
            }
        }
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // EMERGENCY FUNCTIONS
    // ─────────────────────────────────────────────────────────────────────
    
    /**
     * @notice Activate emergency mode (allows withdrawals even when paused)
     */
    function activateEmergencyMode() external onlyOwner {
        emergencyMode = true;
        emit EmergencyModeActivated(block.timestamp);
    }
    
    /**
     * @notice Emergency withdraw (user can withdraw in emergency mode)
     */
    function emergencyWithdrawToken(address token) external nonReentrant {
        require(emergencyMode, "Not in emergency mode");
        
        uint256 amount = tokenBalances[msg.sender][token];
        if (amount > 0) {
            tokenBalances[msg.sender][token] = 0;
            IERC20(token).transfer(msg.sender, amount);
        }
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // ADMIN FUNCTIONS
    // ─────────────────────────────────────────────────────────────────────
    
    function pause() external onlyOwner {
        _pause();
    }
    
    function unpause() external onlyOwner {
        _unpause();
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // ERC721 RECEIVER
    // ─────────────────────────────────────────────────────────────────────
    
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        return IERC721Receiver.onERC721Received.selector;
    }
}


