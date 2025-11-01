// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

// ============================================================================
// 3. VAULT REGISTRY - Indexing & Analytics (Optional)
// ============================================================================

/**
 * @title VaultRegistry
 * @notice Lightweight registry for tracking user activity and analytics
 * @dev Used by frontend for quick queries, reduces RPC calls    *
 */

import "@openzeppelin/contracts/access/Ownable.sol";
import "./VaultCore.sol";
import "./RewardNFT.sol";

contract VaultRegistry is Ownable {
    
    // ─────────────────────────────────────────────────────────────────────
    // STATE VARIABLES
    // ─────────────────────────────────────────────────────────────────────
    
    VaultCore public vaultCore;
    RewardNFT public rewardNFT;
    
    // User stats
    struct UserStats {
        uint256 totalDeposits;      // Number of deposit transactions
        uint256 totalWithdrawals;    // Number of withdrawal transactions
        uint256 nftCount;            // Number of NFTs deposited
        uint256 milestonesEarned;    // Number of milestone NFTs earned
        uint256 firstDepositTime;    // Timestamp of first deposit
        uint256 lastActivityTime;    // Timestamp of last activity
    }
    
    mapping(address => UserStats) public userStats;
    
    // Supported tokens list (for frontend display)
    address[] public supportedTokens;
    mapping(address => bool) public isTokenSupported;
    
    // ─────────────────────────────────────────────────────────────────────
    // EVENTS
    // ─────────────────────────────────────────────────────────────────────
    
    event UserActivityRecorded(address indexed user, string activityType, uint256 timestamp);
    event TokenAdded(address indexed token, string symbol);
    event TokenRemoved(address indexed token);
    
    // ─────────────────────────────────────────────────────────────────────
    // CONSTRUCTOR
    // ─────────────────────────────────────────────────────────────────────
    
    constructor(address vaultCore_, address rewardNFT_)  Ownable(msg.sender){
        vaultCore = VaultCore(vaultCore_);
        rewardNFT = RewardNFT(rewardNFT_);
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // USER ACTIVITY TRACKING
    // ─────────────────────────────────────────────────────────────────────
    
    /**
     * @notice Record user deposit activity
     * @dev Called by VaultCore or authorized service
     */
    function recordDeposit(address user) external onlyOwner {
        UserStats storage stats = userStats[user];
        
        if (stats.firstDepositTime == 0) {
            stats.firstDepositTime = block.timestamp;
        }
        
        stats.totalDeposits++;
        stats.lastActivityTime = block.timestamp;
        
        emit UserActivityRecorded(user, "deposit", block.timestamp);
    }
    
    /**
     * @notice Record user withdrawal activity
     */
    function recordWithdrawal(address user) external onlyOwner {
        UserStats storage stats = userStats[user];
        stats.totalWithdrawals++;
        stats.lastActivityTime = block.timestamp;
        
        emit UserActivityRecorded(user, "withdrawal", block.timestamp);
    }
    
    /**
     * @notice Record NFT deposit
     */
    function recordNFTDeposit(address user) external onlyOwner {
        UserStats storage stats = userStats[user];
        stats.nftCount++;
        stats.lastActivityTime = block.timestamp;
        
        emit UserActivityRecorded(user, "nft_deposit", block.timestamp);
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // VIEW FUNCTIONS
    // ─────────────────────────────────────────────────────────────────────
    
    /**
     * @notice Get user statistics
     */
    function getUserStats(address user) 
        external 
        view 
        returns (UserStats memory) 
    {
        return userStats[user];
    }
    
    /**
     * @notice Get user's total value locked (requires token prices off-chain)
     */
    function getUserTokenBalances(address user) 
        external 
        view 
        returns (address[] memory tokens, uint256[] memory balances) 
    {
        uint256 length = supportedTokens.length;
        tokens = new address[](length);
        balances = new uint256[](length);
        
        for (uint256 i = 0; i < length; i++) {
            tokens[i] = supportedTokens[i];
            balances[i] = vaultCore.tokenBalances(user, supportedTokens[i]);
        }
        
        return (tokens, balances);
    }
    
    /**
     * @notice Get list of all supported tokens
     */
    function getSupportedTokens() 
        external 
        view 
        returns (address[] memory) 
    {
        return supportedTokens;
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // ADMIN FUNCTIONS
    // ─────────────────────────────────────────────────────────────────────
    
    /**
     * @notice Add supported token for tracking
     */
    function addSupportedToken(address token, string calldata symbol) 
        external 
        onlyOwner 
    {
        require(!isTokenSupported[token], "Already supported");
        supportedTokens.push(token);
        isTokenSupported[token] = true;
        emit TokenAdded(token, symbol);
    }
    
    /**
     * @notice Remove supported token
     */
    function removeSupportedToken(address token) 
        external 
        onlyOwner 
    {
        require(isTokenSupported[token], "Not supported");
        
        for (uint256 i = 0; i < supportedTokens.length; i++) {
            if (supportedTokens[i] == token) {
                supportedTokens[i] = supportedTokens[supportedTokens.length - 1];
                supportedTokens.pop();
                break;
            }
        }
        
        isTokenSupported[token] = false;
        emit TokenRemoved(token);
    }
    
    /**
     * @notice Update contract references
     */
    function updateContracts(address vaultCore_, address rewardNFT_) 
        external 
        onlyOwner 
    {
        if (vaultCore_ != address(0)) vaultCore = VaultCore(vaultCore_);
        if (rewardNFT_ != address(0)) rewardNFT = RewardNFT(rewardNFT_);
    }
}


