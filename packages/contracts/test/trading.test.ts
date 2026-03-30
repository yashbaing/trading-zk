import { expect } from "chai";
import { ethers } from "hardhat";

describe("ZKTradingVault", () => {
  let vault: any;
  let owner: any;
  let user1: any;
  let user2: any;

  beforeEach(async () => {
    [owner, user1, user2] = await ethers.getSigners();
    const VaultFactory = await ethers.getContractFactory("ZKTradingVault");
    vault = await VaultFactory.deploy();
    await vault.waitForDeployment();
  });

  it("Should initialize a vault for a user", async () => {
    const publicKey = ethers.id("test-public-key");
    await vault.connect(user1).initializeVault(publicKey);
    
    const vaultInfo = await vault.userVaults(user1.address);
    expect(vaultInfo.initialized).to.be.true;
  });

  it("Should add an asset", async () => {
    const tokenAddress = ethers.Wallet.createRandom().address;
    await vault.addAsset(tokenAddress, "TEST");
    
    const asset = await vault.assets(0);
    expect(asset.tokenAddress).to.equal(tokenAddress);
    expect(asset.symbol).to.equal("TEST");
  });

  it("Should revert on duplicate vault initialization", async () => {
    const publicKey = ethers.id("test-public-key");
    await vault.connect(user1).initializeVault(publicKey);
    
    await expect(
      vault.connect(user1).initializeVault(publicKey)
    ).to.be.revertedWith("Vault already initialized");
  });
});

describe("OrderBook", () => {
  let orderBook: any;
  let owner: any;
  let user1: any;
  let user2: any;

  beforeEach(async () => {
    [owner, user1, user2] = await ethers.getSigners();
    const OrderBookFactory = await ethers.getContractFactory("OrderBook");
    orderBook = await OrderBookFactory.deploy();
    await orderBook.waitForDeployment();
  });

  it("Should create an order", async () => {
    const encryptedAmount = ethers.toBeHex(100);
    const encryptedPrice = ethers.toBeHex(50);
    
    const tx = await orderBook.connect(user1).createOrder(
      0, // baseAssetId
      1, // quoteAssetId
      0, // BUY
      0, // LIMIT
      encryptedAmount,
      encryptedPrice,
      3600 // 1 hour
    );
    
    await tx.wait();
    const orderCount = await orderBook.getUserOrderCount(user1.address);
    expect(orderCount).to.equal(1);
  });

  it("Should cancel an order", async () => {
    const encryptedAmount = ethers.toBeHex(100);
    const encryptedPrice = ethers.toBeHex(50);
    
    const tx = await orderBook.connect(user1).createOrder(
      0,
      1,
      0,
      0,
      encryptedAmount,
      encryptedPrice,
      3600
    );
    
    await tx.wait();
    await orderBook.connect(user1).cancelOrder(0);
    
    const order = await orderBook.orders(0);
    expect(order.status).to.equal(3); // CANCELLED
  });
});

describe("TradingEngine", () => {
  let engine: any;
  let owner: any;
  let user1: any;
  let user2: any;

  beforeEach(async () => {
    [owner, user1, user2] = await ethers.getSigners();
    const TradingEngineFactory = await ethers.getContractFactory("TradingEngine");
    engine = await TradingEngineFactory.deploy();
    await engine.waitForDeployment();
  });

  it("Should execute a trade", async () => {
    const tradeId = await engine.connect(owner).executeTrade(
      user1.address,
      user2.address,
      0, // baseAssetId
      1, // quoteAssetId
      100, // filledAmount
      50 // filledPrice
    );
    
    await tradeId.wait();
    const tradeCount1 = await engine.getUserTradeCount(user1.address);
    const tradeCount2 = await engine.getUserTradeCount(user2.address);
    
    expect(tradeCount1).to.equal(1);
    expect(tradeCount2).to.equal(1);
  });

  it("Should calculate slippage correctly", async () => {
    const result = await engine.calculateSlippage(100, 102, 5); // 2% slippage, 5% tolerance
    expect(result).to.be.true;
  });

  it("Should reject slippage above threshold", async () => {
    const result = await engine.calculateSlippage(100, 110, 5); // 10% slippage, 5% tolerance
    expect(result).to.be.false;
  });
});
