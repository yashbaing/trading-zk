# Architecture Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                   │
│                      USER BROWSER                                │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Next.js Frontend (Port 3000)                │   │
│  │                                                           │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │   │
│  │  │  Dashboard   │  │   Trading    │  │  Portfolio   │   │   │
│  │  │  Portfolio   │  │   Panel      │  │  History     │   │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │   │
│  │                                                           │   │
│  │  FHE Key Generation & Encryption (Client-side)          │   │
│  │  - Generate public/private key pair                      │   │
│  │  - Encrypt data before sending to backend               │   │
│  │  - Decrypt own data locally                            │   │
│  └────────────────────────┬────────────────────────────────┘   │
│                           │                                      │
│                    State Management                              │
│                    (Zustand Store)                               │
│                           │                                      │
└───────────────────────────┼──────────────────────────────────────┘
                            │
            ┌───────────────┼────────────────┐
            │               │                │
       ┌────▼────┐    ┌─────▼─────┐    ┌───▼──────────┐
       │ MetaMask │    │  Backend  │    │  Zama fhEVM  │
       │  Wallet  │    │  API      │    │  Network     │
       └────┬────┘    │(Port 3001)│    │              │
            │         │           │    │              │
            │         │ ┌───────┐ │    │  ┌─────────┐ │
            │         │ │Orders │ │    │  │Vault.sol│ │
            │         │ │API    │ │    │  └─────────┘ │
            │         │ ├───────┤ │    │              │
            │         │ │Trades │ │    │  ┌────────┐  │
            │         │ │API    │ │    │  │OrderBk │  │
            │         │ ├───────┤ │    │  └────────┘  │
            │         │ │Price  │ │    │              │
            │         │ │API    │ │    │  ┌──────────┐│
            │         │ └───────┘ │    │  │Trading  ││
            │         └───────────┘    │  │Engine   ││
            │                          │  └──────────┘│
            │                          │              │
            └──────────┬───────────────┴──────────────┘
                       │
                       │ HTTPS/WSS
                       │
                  ┌────▼────┐
                  │ Zama    │
                  │ Testnet │
                  │ 9001    │
                  └─────────┘
```

## Data Flow: Place & Execute Trade

```
┌──────────────────────────────────────────────────────────────┐
│ Step 1: User Places Order                                     │
├──────────────────────────────────────────────────────────────┤
│                                                                │
│  Frontend                 Backend                  Contracts   │
│     │                        │                         │       │
│     │ 1. Encrypt Order       │                         │       │
│     ├──────────────────────→ │                         │       │
│     │    (Plaintext)         │                         │       │
│     │                        │ 2. Store Order          │       │
│     │                        │ (Indexed)               │       │
│     │                        ├──────────────────────→  │       │
│     │                        │                    Store to    │
│     │                        │                 Blockchain    │
│     │ 3. Confirm Receipt     │                         │       │
│     │←─────────────────────  │←────────────────────────│       │
│     │  (Order ID)            │  (Transaction Hash)     │       │
│                                                                │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ Step 2: Matching & Execution                                  │
├──────────────────────────────────────────────────────────────┤
│                                                                │
│  Matching Engine           Smart Contracts                    │
│     │                             │                           │
│     │ 1. Find Matching Orders     │                           │
│     │    (BUY meets SELL)         │                           │
│     │                             │                           │
│     │ 2. FHE Price Comparison     │                           │
│     │    TFHE.ge(buyPrice,        │                           │
│     │            sellPrice)       │                           │
│     │                        ┌────▼─────────────┐             │
│     │                        │ Encrypted Ops    │             │
│     │                        │ No one sees $    │             │
│     │                        │ actual amounts   │             │
│     │                        └─────────────────┘             │
│     │ 3. Execute Trade       │                               │
│     │    Update Balances     │                               │
│     │ (On encrypted data)    │                               │
│                             │                                │
│                    ┌─────────▼────────┐                       │
│                    │ TFHE.sub() from   │                       │
│                    │ buyer balance     │                       │
│                    │ TFHE.add() to     │                       │
│                    │ seller balance    │                       │
│                    └───────────────────┘                       │
│                                                                │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ Step 3: User Verification (Client-side only)                  │
├──────────────────────────────────────────────────────────────┤
│                                                                │
│  User Backend                Vault Contract                   │
│   │       │                       │                           │
│   │       │ Request: Decrypt my   │                           │
│   │       │          balance      │                           │
│   │       ├──────────────────────→│                           │
│   │       │                 Returns ciphertext               │
│   │       │←──────────────────────┤                           │
│   │       │                                                   │
│   │ Decrypt using private key (only user has it)             │
│   │ View plaintext balance                                   │
│   │                                                            │
│   No one else can decrypt                                    │
│                                                                │
└──────────────────────────────────────────────────────────────┘
```

## Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│ Layer 1: Client Encryption                                   │
│  - FHE key generation (Ed25519 + TFHE)                       │
│  - All orders encrypted before transmission                  │
│  - Private keys never leave device                           │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ Layer 2: Transport Security                                  │
│  - HTTPS/WSS for all communication                           │
│  - Certificate pinning (optional)                            │
│  - No plaintext data in transit                              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ Layer 3: Backend API                                          │
│  - Receives encrypted data only                              │
│  - Indexes for order matching                                │
│  - Cannot decrypt (no private keys)                          │
│  - API authentication & rate limiting                        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ Layer 4: Smart Contract Storage                              │
│  - All balances as euint64 (encrypted)                       │
│  - Orders stored with encrypted amounts                      │
│  - Computation via FHE (euint64 OP euint64)                 │
│  - No decryption on-chain                                    │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ Layer 5: User Decryption                                      │
│  - Only user's private key can decrypt                       │
│  - Decryption happens locally                                │
│  - No server-side decryption                                 │
└─────────────────────────────────────────────────────────────┘
```

---

**Zama fhEVM ensures end-to-end privacy while maintaining verifiability.**
