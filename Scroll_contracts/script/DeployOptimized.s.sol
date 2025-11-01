// ============================================================================
// 4. DEPLOYMENT SCRIPT
// ============================================================================

/**
 * @title DeployOptimized
 * @notice Deployment script for optimized architecture
 */

// DEPLOYMENT SCRIPT (save as scripts/DeployOptimized.s.sol)

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Script.sol";
import "../src/VaultCore.sol";
import "../src/RewardNFT.sol";
import "../src/VaultRegistry.sol";

contract DeployOptimized is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);
        
        vm.startBroadcast(deployerPrivateKey);
        
        console.log("Deploying to Scroll zkEVM...");
        console.log("Deployer:", deployer);
        
        // 1. Deploy RewardNFT
        RewardNFT rewardNFT = new RewardNFT(
            "AI Vault Achievements",
            "AIVA",
            "https://api.aivault.io/metadata/"
        );
        console.log("RewardNFT deployed:", address(rewardNFT));
        
        // 2. Deploy VaultCore
        VaultCore vaultCore = new VaultCore();
        console.log("VaultCore deployed:", address(vaultCore));
        
        // 3. Deploy VaultRegistry
        VaultRegistry registry = new VaultRegistry(
            address(vaultCore),
            address(rewardNFT)
        );
        console.log("VaultRegistry deployed:", address(registry));
        
        // 4. Setup permissions
        rewardNFT.setMinterAuthorization(deployer, true); // Backend can mint
        rewardNFT.setMinterAuthorization(address(vaultCore), true); // Vault can mint
        
        // 5. Add common tokens (example for Scroll Sepolia)
        // registry.addSupportedToken(0x..., "USDC");
        // registry.addSupportedToken(0x..., "WETH");
        
        vm.stopBroadcast();
        
        console.log("\n=== Deployment Complete ===");
        console.log("VaultCore:", address(vaultCore));
        console.log("RewardNFT:", address(rewardNFT));
        console.log("VaultRegistry:", address(registry));
        console.log("\nNext steps:");
        console.log("1. Verify contracts on Scrollscan");
        console.log("2. Update frontend with contract addresses");
        console.log("3. Setup backend API for batch minting");
    }
}

// Deploy command:
// forge script scripts/DeployOptimized.s.sol:DeployOptimized --rpc-url $SCROLL_SEPOLIA_RPC --broadcast --verify -vvvv

