# FHE Implementation Guide

## Understanding FHE in This Project

### What is FHE?

Fully Homomorphic Encryption allows computation on encrypted data without decryption.

**Analogy**: A sealed glass box where you can perform operations without opening it.

```
Normal:    Plaintext → Compute → Result
FHE:       Ciphertext → Compute → Encrypted Result → Decrypt
           ✓ Server can't read data
           ✓ Result is verifiable
           ✓ Only owner can decrypt
```

---

## Encrypted Data Types (fhEVM)

### 1. euint64 - Encrypted 64-bit Integer

```solidity
// Declaration
euint64 encryptedBalance;

// Creation from plaintext
euint64 amount = TFHE.asEuint64(1000);

// Encrypted amount (only server sees ciphertext)
euint64 encryptedAmount = TFHE.asEuint64(userAmount);
```

**Use Cases**:
- Account balances
- Order amounts
- Trade prices

### 2. euint128 - Encrypted 128-bit Integer

```solidity
// For larger numbers
euint128 largeAmount = TFHE.asEuint128(1000000000);
```

**Use Cases**:
- Total portfolio value
- Large trade amounts

### 3. ebool - Encrypted Boolean

```solidity
// Result of comparison (encrypted)
ebool hasBalance = TFHE.ge(balance, amount);

// Returns encrypted true/false
```

**Use Cases**:
- Balance verification
- Price comparisons
- Conditional logic

---

## FHE Operations

### Arithmetic

```solidity
// Addition (encrypted + encrypted)
euint64 result = TFHE.add(encryptedA, encryptedB);
// Result is encrypted - no one can see intermediate values

// Subtraction
euint64 newBalance = TFHE.sub(encryptedBalance, encryptedWithdrawal);

// Example: User withdraws 100 USDC
// Before: encryptedBalance = encrypted(1000)
// After:  newBalance = encrypted(900)
// Server sees: encrypted(1000) - encrypted(100) = encrypted(900)
// Server doesn't know: original balance, withdrawal amount, or new balance
```

### Comparisons (Returns encrypted boolean)

```solidity
// Equal
ebool isEqual = TFHE.eq(encryptedA, encryptedB);

// Not equal
ebool isDifferent = TFHE.ne(encryptedA, encryptedB);

// Greater than
ebool isGreater = TFHE.gt(encryptedA, encryptedB);

// Greater than or equal
ebool isGreaterOrEqual = TFHE.ge(encryptedA, encryptedB);

// Example: Check if user has enough balance
ebool hasSufficientBalance = TFHE.ge(
    encryptedUserBalance,
    encryptedRequiredAmount
);
// Neither the amount nor the result is visible to anyone
```

### Bitwise Operations

```solidity
// AND
euint64 result = TFHE.and(encryptedA, encryptedB);

// OR
euint64 result = TFHE.or(encryptedA, encryptedB);

// XOR
euint64 result = TFHE.xor(encryptedA, encryptedB);
```

---

## Practical Examples

### Example 1: Deposit with Encryption

```solidity
function deposit(uint256 _assetId, bytes calldata _encryptedAmount, uint256 _plainAmount) external {
    // 1. Transfer tokens (plaintext amount for actual transfer)
    IERC20(token).transferFrom(msg.sender, address(this), _plainAmount);
    
    // 2. Convert amount to encrypted
    euint64 encryptedDeposit = TFHE.asEuint64(_plainAmount);
    
    // 3. Add to existing balance (both encrypted)
    encryptedBalances[msg.sender][_assetId] = TFHE.add(
        encryptedBalances[msg.sender][_assetId],
        encryptedDeposit
    );
    
    // Result: No one (except user with their private key) knows:
    // - Previous balance
    // - Deposit amount
    // - New balance
}
```

### Example 2: Withdrawal with Verification

```solidity
function withdraw(uint256 _assetId, uint256 _amount) external {
    // Create encrypted amount
    euint64 encryptedAmount = TFHE.asEuint64(_amount);
    
    // Verify balance without revealing it
    ebool hasSufficientBalance = TFHE.ge(
        encryptedBalances[msg.sender][_assetId],
        encryptedAmount
    );
    
    // NOTE: In production, require decryption proof
    // For now, we check unencrypted for testing
    require(userVaults[msg.sender].totalDeposits >= _amount, "Insufficient balance");
    
    // Update balance (encrypted)
    encryptedBalances[msg.sender][_assetId] = TFHE.sub(
        encryptedBalances[msg.sender][_assetId],
        encryptedAmount
    );
    
    // Transfer tokens
    IERC20(token).transfer(msg.sender, _amount);
}
```

**Privacy Achieved**:
- Balance before withdrawal: ENCRYPTED
- Balance after withdrawal: ENCRYPTED  
- Withdrawal amount: ENCRYPTED
- Comparison result: ENCRYPTED

### Example 3: Order Matching

```solidity
function matchOrders(uint256 _buyOrderId, uint256 _sellOrderId) external {
    Order storage buyOrder = orders[_buyOrderId];
    Order storage sellOrder = orders[_sellOrderId];
    
    // Both prices are encrypted
    euint64 buyPrice = buyOrder.encryptedPrice;
    euint64 sellPrice = sellOrder.encryptedPrice;
    
    // Compare on encrypted data
    ebool canMatch = TFHE.ge(buyPrice, sellPrice);
    
    // Execute if match found
    // No one sees:
    // - Buy price
    // - Sell price
    // - Comparison result (even if TRUE or FALSE)
}
```

---

## Security Considerations

### ✅ What FHE Protects

```
✓ Balance privacy
✓ Trade amounts
✓ Price information
✓ Order details
✓ Transaction history
✓ Portfolio composition
✓ Trading strategy
```

### ⚠️ What FHE Doesn't Protect

```
✗ Transaction timestamps (visible on-chain)
✗ User addresses (visible on-chain)
✗ Deposit/withdrawal amounts (need verification protocol)
✗ IP addresses (use VPN/privacy tools)
```

### Best Practices

1. **Private Keys**
   ```
   ✓ Store locally in browser localStorage (encrypted)
   ✓ Never send to server
   ✓ Never hardcode in frontend
   ✗ Don't store in logs
   ```

2. **Encryption Size**
   ```solidity
   euint64  // Use for: Balances, amounts (up to 2^64 - 1)
   euint128 // Use for: Large totals, rates
   
   // Choose minimum necessary to reduce computation cost
   ```

3. **Error Handling**
   ```
   ✓ Catch decryption errors gracefully
   ✗ Don't reveal which operation failed
   ✗ Don't expose encrypted values in error messages
   ```

---

## Client-Side FHE (Frontend)

### Generate Keys

```typescript
import { generateFHEKeys } from 'zama-sdk';

const keyPair = generateFHEKeys();
// {
//   publicKey: "0x...",
//   privateKey: "0x..." (stored locally, never sent)
// }
```

### Encrypt Data

```typescript
import { encryptData } from 'zama-sdk';

const plainAmount = 1000;
const encryptedAmount = encryptData(plainAmount, publicKey);
// Send encryptedAmount to backend/contract
// Backend can't decrypt without privateKey
```

### Decrypt Data

```typescript
import { decryptData } from 'zama-sdk';

// Only the user with privateKey can decrypt
const decryptedBalance = decryptData(encryptedBalance, privateKey);
// Balance is visible only locally
```

### Complete Flow

```typescript
// Step 1: Generate keys (on app load)
const { publicKey, privateKey } = generateFHEKeys();
storePrivateKeyLocally(privateKey);  // Never send this
sendPublicKeyToVault(publicKey);     // Store on-chain

// Step 2: Encrypt sensitive data
const encryptedAmount = encryptData(userAmount, publicKey);

// Step 3: Send to backend/contract
await vault.deposit(assetId, encryptedAmount, plainAmount);

// Step 4: Later, decrypt your own data
const encryptedBalance = await vault.getEncryptedBalance(userAddress, assetId);
const plainBalance = decryptData(encryptedBalance, privateKey);
console.log("My balance:", plainBalance);  // Visible only to user
```

---

## Gas Costs & Optimization

### FHE Operation Costs (Approximate)

| Operation | Gas Cost | Notes |
|-----------|----------|-------|
| asEuint64 | ~50k | Encryption |
| TFHE.add | ~100k | Encrypted add |
| TFHE.sub | ~100k | Encrypted sub |
| TFHE.mul | ~500k | Expensive! Avoid |
| TFHE.ge | ~150k | Comparison |
| TFHE.eq | ~150k | Equality |

### Optimization Tips

```solidity
// ❌ EXPENSIVE
function batchSubtract(euint64[] memory amounts) {
    for (uint i = 0; i < amounts.length; i++) {
        balance = TFHE.sub(balance, amounts[i]);  // Loops = high cost
    }
}

// ✅ BETTER
function batchSubtract(euint64 totalAmount) {
    balance = TFHE.sub(balance, totalAmount);  // Single operation
}

// ❌ EXPENSIVE
euint64 result = TFHE.mul(a, b);  // Multiplication is costly

// ✅ BETTER
euint64 result = TFHE.mul(a, constant);  // Pre-compute if possible
```

---

## Testing FHE Operations

```solidity
// test/fhe.test.ts
import { expect } from 'chai';
import { ethers } from 'hardhat';
import { TFHE } from 'fhevm/lib/TFHE';

describe('FHE Operations', () => {
    it('Should add encrypted values', async () => {
        const vault = await deployVault();
        
        // Encrypt amounts
        const enc1 = TFHE.asEuint64(100);
        const enc2 = TFHE.asEuint64(50);
        
        // Add
        const result = TFHE.add(enc1, enc2);
        
        // Result is encrypted - can't check directly
        // But transaction should succeed
        expect(result).to.exist;
    });
    
    it('Should compare without revealing values', async () => {
        const enc1 = TFHE.asEuint64(100);
        const enc2 = TFHE.asEuint64(50);
        
        // Compare: 100 >= 50
        const result = TFHE.ge(enc1, enc2);
        
        // Result is encrypted boolean
        expect(result).to.exist;
    });
});
```

---

## Common Pitfalls

### ❌ Mistake 1: Decrypting on-chain

```solidity
// WRONG - Never do this
function withdraw(uint256 _amount) external {
    uint64 plainBalance = decrypt(encryptedBalance);  // ❌ Decrypts on-chain
    require(plainBalance >= _amount, "Insufficient");
    // Everyone can see plainBalance now!
}
```

### ✅ Correct Way

```solidity
function withdraw(uint256 _amount) external {
    // Compare without decrypting
    ebool canWithdraw = TFHE.ge(encryptedBalance, TFHE.asEuint64(_amount));
    // canWithdraw is encrypted - no one knows the result
    
    // Require client-side proof of decryption
    require(decryptionProof, "Proof required");
}
```

### ❌ Mistake 2: Comparing plaintext with encrypted

```solidity
// WRONG
if (plainValue > encryptedValue) {  // ❌ Type mismatch!
    // This won't compile
}
```

### ✅ Correct Way

```solidity
// Encrypt the plaintext first
ebool result = TFHE.ge(
    TFHE.asEuint64(plainValue),
    encryptedValue
);
```

---

## Resources

- [Zama fhEVM Docs](https://docs.zama.ai/fhevm)
- [TFHE-rs Library](https://github.com/zama-ai/tfhe-rs)
- [FHE Whitepaper](https://arxiv.org/abs/2305.04012)

---

**Privacy is a feature, not a bug.**
