# Quick Start Commands

## 🚀 One-Command Setup (macOS/Linux)

```bash
#!/bin/bash
set -e

echo "🔐 ZK Trading Platform - Quick Setup"
echo "===================================="

# 1. Install dependencies
echo "📦 Installing dependencies..."
npm install

# 2. Deploy contracts
echo "🚀 Deploying smart contracts..."
cd packages/contracts
npm install
cat > .env << EOF
PRIVATE_KEY=your_key_here
FHEVM_RPC_URL=https://testnet.zama.ai
EOF
npm run compile
# npm run deploy  # Uncomment after setting PRIVATE_KEY

# 3. Start backend
echo "🔧 Starting backend..."
cd ../backend
npm install
npm run dev &
BACKEND_PID=$!

# 4. Start frontend
echo "🖥️  Starting frontend..."
cd ../frontend
npm install
cat > .env.local << EOF
NEXT_PUBLIC_FHEVM_RPC_URL=https://testnet.zama.ai
NEXT_PUBLIC_CHAIN_ID=9001
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
EOF
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Setup complete!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "📡 Backend:  http://localhost:3001"
echo ""
echo "Next steps:"
echo "1. Connect your MetaMask wallet"
echo "2. Switch to Zama testnet"
echo "3. Get testnet ETH from faucet"
echo "4. Start trading!"
echo ""
echo "To stop servers: kill $BACKEND_PID $FRONTEND_PID"
```

Save as `setup.sh` and run:
```bash
chmod +x setup.sh
./setup.sh
```

---

## 📋 Step-by-Step Setup

### 1. **Install Root Dependencies**
```bash
cd zk-trading-platform
npm install
```

### 2. **Deploy Smart Contracts**
```bash
cd packages/contracts

# Create .env file
echo 'PRIVATE_KEY=<your-testnet-private-key>' > .env
echo 'FHEVM_RPC_URL=https://testnet.zama.ai' >> .env

# Compile
npm run compile

# Deploy (requires PRIVATE_KEY with testnet ETH)
npm run deploy

# Save output addresses
# Example:
# ✅ Vault deployed to: 0x1234...
# ✅ OrderBook deployed to: 0x5678...
# ✅ TradingEngine deployed to: 0x9abc...
```

### 3. **Start Backend**
```bash
cd packages/backend

# Install dependencies
npm install

# Start server
npm run dev

# Verify: curl http://localhost:3001/health
# Response: { "status": "ok", "timestamp": "..." }
```

### 4. **Start Frontend**
```bash
cd packages/frontend

# Install dependencies
npm install

# Create .env.local
cat > .env.local << 'EOF'
NEXT_PUBLIC_FHEVM_RPC_URL=https://testnet.zama.ai
NEXT_PUBLIC_CHAIN_ID=9001
NEXT_PUBLIC_VAULT_CONTRACT=0x<from-deploy-output>
NEXT_PUBLIC_TRADING_ENGINE_CONTRACT=0x<from-deploy-output>
NEXT_PUBLIC_ORDER_BOOK_CONTRACT=0x<from-deploy-output>
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
EOF

# Start development server
npm run dev

# Open http://localhost:3000
```

---

## 🧪 Testing

### Test Smart Contracts
```bash
cd packages/contracts
npm run test
```

### Test Backend API
```bash
# Health check
curl http://localhost:3001/health

# Create order
curl -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "trader": "0x1234...",
    "baseAsset": "BTC",
    "quoteAsset": "USDT",
    "side": "BUY",
    "price": "50000",
    "amount": "0.1"
  }'

# Get order book
curl http://localhost:3001/api/orderbook/BTC/USDT

# Get prices
curl http://localhost:3001/api/prices
```

---

## 🔧 Configuration

### Environment Variables

#### Backend (`.env`)
```bash
PORT=3001
FHEVM_RPC_URL=https://testnet.zama.ai
PRIVATE_KEY=your_key_here
```

#### Frontend (`.env.local`)
```bash
NEXT_PUBLIC_FHEVM_RPC_URL=https://testnet.zama.ai
NEXT_PUBLIC_CHAIN_ID=9001
NEXT_PUBLIC_VAULT_CONTRACT=0x...
NEXT_PUBLIC_TRADING_ENGINE_CONTRACT=0x...
NEXT_PUBLIC_ORDER_BOOK_CONTRACT=0x...
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

---

## 📱 Using the Platform

### 1. **Connect Wallet**
- Click "Connect Wallet" in top-right
- Approve in MetaMask
- Switch to Zama testnet if prompted

### 2. **Initialize Vault**
- Generate FHE keys automatically
- Keys stored locally in browser
- Never transmitted to server

### 3. **Deposit Funds**
- Click "Deposit" button
- Enter amount
- Approve token transfer
- Funds encrypted and stored

### 4. **Place Orders**
- Select trading pair (BTC/USDT, etc.)
- Choose side: BUY or SELL
- Select order type: MARKET or LIMIT
- Enter amount and price
- Submit order

### 5. **Track Trades**
- View order history
- See execution status
- Monitor balance changes

### 6. **Withdraw**
- Click "Withdraw" button
- Enter amount
- Confirm encrypted verification
- Receive funds

---

## 🐛 Troubleshooting

### Issue: "Cannot find module" errors

**Solution:**
```bash
# Clear node_modules
rm -rf node_modules packages/*/node_modules

# Reinstall
npm install

# Clean build
npm run build
```

### Issue: MetaMask not connecting

**Solution:**
```bash
# Check if MetaMask is installed: https://metamask.io
# Check network settings:
# - Network: Zama Testnet
# - Chain ID: 9001
# - RPC: https://testnet.zama.ai
```

### Issue: Contract deployment fails

**Solution:**
```bash
# Check private key format
echo $PRIVATE_KEY  # Should be 64 hex chars

# Check account has testnet ETH
# Get testnet ETH from: https://faucet.zama.ai

# Try deployment again
npm run deploy
```

### Issue: "Contract address not found"

**Solution:**
```bash
# Verify .env.local has correct addresses:
cat packages/frontend/.env.local

# If missing, get from deploy output:
cd packages/contracts
npm run deploy 2>&1 | grep "deployed to:"
```

---

## 📚 Development Guide

### Project Structure
```
packages/
├── contracts/    # Smart contracts (Solidity)
├── frontend/     # Next.js React app
└── backend/      # Express.js API
```

### Making Changes

**To modify smart contracts:**
```bash
cd packages/contracts
# Edit contracts/
npm run compile
npm run test
npm run deploy
```

**To modify frontend:**
```bash
cd packages/frontend
# Edit src/
npm run dev  # Hot reload
```

**To modify backend:**
```bash
cd packages/backend
# Edit src/
npm run dev  # Auto-restart
```

---

## 🚀 Deployment

### Deploy to Testnet
```bash
cd packages/contracts
PRIVATE_KEY=<key> npm run deploy
```

### Deploy Frontend to Vercel
```bash
cd packages/frontend
npm install -g vercel
vercel
```

### Deploy Backend to Railway/Heroku
```bash
cd packages/backend
# Set environment variables on platform
git push  # CI/CD deployment
```

---

## 📊 Monitoring

### Backend Health
```bash
curl http://localhost:3001/health
```

### View Backend Logs
```bash
cd packages/backend
npm run dev 2>&1 | tee backend.log
```

### Monitor Smart Contracts
```bash
# Use Zama Explorer: https://explorer.zama.ai
# View contract: https://explorer.zama.ai/address/<contract-address>
```

---

## 🔐 Security Checklist

- [ ] Private key stored securely (not in code)
- [ ] Environment variables not committed
- [ ] FHE keys generated locally
- [ ] HTTPS used for production
- [ ] Contract addresses verified
- [ ] MetaMask only connects to trusted RPC
- [ ] No secrets in logs or error messages

---

## 🆘 Getting Help

1. **Check Documentation**: `docs/README.md`
2. **Search Issues**: GitHub issues
3. **Ask Community**: Discord
4. **Email Support**: team@zktrading.dev

---

## ✅ Verification Checklist

After setup, verify everything works:

- [ ] `npm install` completes without errors
- [ ] `npm run compile` (contracts) succeeds
- [ ] Backend starts on port 3001
- [ ] Frontend loads on port 3000
- [ ] MetaMask connects successfully
- [ ] FHE keys generated
- [ ] Can place test orders
- [ ] Backend API responds to requests

**If all checked, you're ready to trade! 🎉**

---

Last Updated: March 30, 2026
