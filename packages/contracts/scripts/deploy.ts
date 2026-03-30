import { ethers } from "hardhat";

async function main() {
  console.log("🚀 Deploying ZK Trading Platform...\n");

  // Get signer
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deployer address:", deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)) + " ETH\n");

  // Deploy Vault
  console.log("📦 Deploying ZKTradingVault...");
  const VaultFactory = await ethers.getContractFactory("ZKTradingVault");
  const vault = await VaultFactory.deploy();
  await vault.waitForDeployment();
  const vaultAddress = await vault.getAddress();
  console.log("✅ Vault deployed to:", vaultAddress);

  // Deploy OrderBook
  console.log("\n📦 Deploying OrderBook...");
  const OrderBookFactory = await ethers.getContractFactory("OrderBook");
  const orderBook = await OrderBookFactory.deploy();
  await orderBook.waitForDeployment();
  const orderBookAddress = await orderBook.getAddress();
  console.log("✅ OrderBook deployed to:", orderBookAddress);

  // Deploy TradingEngine
  console.log("\n📦 Deploying TradingEngine...");
  const TradingEngineFactory = await ethers.getContractFactory("TradingEngine");
  const tradingEngine = await TradingEngineFactory.deploy();
  await tradingEngine.waitForDeployment();
  const tradingEngineAddress = await tradingEngine.getAddress();
  console.log("✅ TradingEngine deployed to:", tradingEngineAddress);

  // Print summary
  console.log("\n" + "=".repeat(50));
  console.log("🎉 DEPLOYMENT COMPLETE!\n");
  console.log("Contract Addresses:");
  console.log("  Vault:", vaultAddress);
  console.log("  OrderBook:", orderBookAddress);
  console.log("  TradingEngine:", tradingEngineAddress);
  console.log("\n⚠️  Update your .env.local with these addresses:");
  console.log(`NEXT_PUBLIC_VAULT_CONTRACT=${vaultAddress}`);
  console.log(`NEXT_PUBLIC_TRADING_ENGINE_CONTRACT=${tradingEngineAddress}`);
  console.log(`NEXT_PUBLIC_ORDER_BOOK_CONTRACT=${orderBookAddress}`);
  console.log("=".repeat(50));

  // Save deployment info
  const deploymentInfo = {
    network: "zama_testnet",
    timestamp: new Date().toISOString(),
    deployer: deployer.address,
    contracts: {
      vault: vaultAddress,
      orderBook: orderBookAddress,
      tradingEngine: tradingEngineAddress,
    },
  };

  const fs = await import("fs").then(m => m.promises);
  await fs.writeFile(
    "deployment.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\n📄 Deployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
