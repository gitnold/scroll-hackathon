// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;


// ============================================================================
// 2. REWARD NFT - Achievement Badges (Batch-Optimized)
// ============================================================================

import "erc721a/contracts/ERC721A.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title RewardNFT
 * @notice Achievement NFTs for milestone completion
 * @dev Uses ERC721A for batch minting efficiency
 */
contract RewardNFT is ERC721A, Ownable {
    
    // ─────────────────────────────────────────────────────────────────────
    // STATE VARIABLES
    // ─────────────────────────────────────────────────────────────────────
    
    string private baseTokenURI;
    
    // Milestone tracking: user => milestoneId => hasClaimed
    mapping(address => mapping(uint256 => bool)) public userMilestones;
    
    // Authorized minters (VaultCore, backend service)
    mapping(address => bool) public authorizedMinters;
    
    // Token ID to milestone ID mapping
    mapping(uint256 => uint256) public tokenMilestone;
    
    uint256 private nextMilestoneTokenId = 1;
    
    // ─────────────────────────────────────────────────────────────────────
    // EVENTS
    // ─────────────────────────────────────────────────────────────────────
    
    event MilestoneRewardMinted(address indexed user, uint256 indexed milestoneId, uint256 tokenId);
    event BatchMilestoneRewardsMinted(address[] users, uint256[] milestoneIds, uint256 startTokenId);
    event MinterAuthorized(address indexed minter, bool authorized);
    event BaseURIUpdated(string newBaseURI);
    
    // ─────────────────────────────────────────────────────────────────────
    // CONSTRUCTOR
    // ─────────────────────────────────────────────────────────────────────
    
    constructor(string memory name_, string memory symbol_, string memory baseURI_)
        ERC721A(name_, symbol_) Ownable(msg.sender)
    {
        baseTokenURI = baseURI_;
        authorizedMinters[msg.sender] = true;
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // MINTING FUNCTIONS
    // ─────────────────────────────────────────────────────────────────────
    
    /**
     * @notice Mint single reward NFT for milestone completion
     * @param recipient User who completed milestone
     * @param milestoneId Unique milestone identifier
     */
    function mintReward(address recipient, uint256 milestoneId) 
        external 
        onlyAuthorizedMinter 
    {
        require(!userMilestones[recipient][milestoneId], "Milestone already claimed");
        
        userMilestones[recipient][milestoneId] = true;
        uint256 tokenId = nextMilestoneTokenId++;
        tokenMilestone[tokenId] = milestoneId;
        
        _safeMint(recipient, 1);
        
        emit MilestoneRewardMinted(recipient, milestoneId, tokenId);
    }
    
    /**
     * @notice Batch mint rewards (gas-efficient for multiple users)
     * @param recipients Array of users who completed milestones
     * @param milestoneIds Array of milestone IDs (must match recipients length)
     * @dev This is the most cost-effective way to distribute rewards
     */
    function batchMint(address[] calldata recipients, uint256[] calldata milestoneIds)
        external
        onlyAuthorizedMinter
    {
        require(recipients.length == milestoneIds.length, "Length mismatch");
        
        uint256 startTokenId = nextMilestoneTokenId;
        
        for (uint256 i = 0; i < recipients.length; i++) {
            address recipient = recipients[i];
            uint256 milestoneId = milestoneIds[i];
            
            if (!userMilestones[recipient][milestoneId]) {
                userMilestones[recipient][milestoneId] = true;
                tokenMilestone[nextMilestoneTokenId] = milestoneId;
                nextMilestoneTokenId++;
                
                _safeMint(recipient, 1);
            }
        }
        
        emit BatchMilestoneRewardsMinted(recipients, milestoneIds, startTokenId);
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // VIEW FUNCTIONS
    // ─────────────────────────────────────────────────────────────────────
    
    /**
     * @notice Check if user has claimed specific milestone reward
     */
    function hasReward(address user, uint256 milestoneId) 
        external 
        view 
        returns (bool) 
    {
        return userMilestones[user][milestoneId];
    }
    
    /**
     * @notice Get all milestone IDs earned by user
     */
    function getUserMilestones(address user) 
        external 
        view 
        returns (uint256[] memory) 
    {
        uint256 balance = balanceOf(user);
        uint256[] memory milestones = new uint256[](balance);
        uint256 index = 0;
        
        // Iterate through user's tokens
        uint256 totalSupply_ = totalSupply();
        for (uint256 tokenId = 1; tokenId <= totalSupply_ && index < balance; tokenId++) {
            if (ownerOf(tokenId) == user) {
                milestones[index] = tokenMilestone[tokenId];
                index++;
            }
        }
        
        return milestones;
    }
    
    /**
     * @notice Get milestone ID for a specific token
     */
    function getMilestoneForToken(uint256 tokenId) 
        external 
        view 
        returns (uint256) 
    {
        require(_exists(tokenId), "Token does not exist");
        return tokenMilestone[tokenId];
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // ADMIN FUNCTIONS
    // ─────────────────────────────────────────────────────────────────────
    
    /**
     * @notice Authorize/revoke minter
     */
    function setMinterAuthorization(address minter, bool authorized) 
        external 
        onlyOwner 
    {
        authorizedMinters[minter] = authorized;
        emit MinterAuthorized(minter, authorized);
    }
    
    /**
     * @notice Update base URI for metadata
     */
    function setBaseURI(string calldata newBaseURI) 
        external 
        onlyOwner 
    {
        baseTokenURI = newBaseURI;
        emit BaseURIUpdated(newBaseURI);
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // INTERNAL OVERRIDES
    // ─────────────────────────────────────────────────────────────────────
    
    function _baseURI() internal view virtual override returns (string memory) {
        return baseTokenURI;
    }
    
    function _startTokenId() internal pure override returns (uint256) {
        return 1;
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // MODIFIERS
    // ─────────────────────────────────────────────────────────────────────
    
    modifier onlyAuthorizedMinter() {
        require(authorizedMinters[msg.sender], "Not authorized minter");
        _;
    }
}
