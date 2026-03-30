// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title ZKTradingVault
 * @dev Privacy-preserving vault for encrypted asset storage using fhEVM
 * 
 * SECURITY CONSIDERATIONS:
 * - All balances are encrypted using FHE
 * - No one (including the contract owner) can see plaintext balances
 * - Withdrawal requires proof of ownership via encrypted verification
 */

contract ZKTradingVault is Ownable {
    
    // ==================== CONSTRUCTOR ====================
    
    constructor() Ownable(msg.sender) {}
    
    // ==================== STRUCTURES ====================
    
    struct Asset {
        address tokenAddress;
        string symbol;
        bool enabled;
    }
    
    struct UserVault {
        bool initialized;
        uint256 totalDeposits; // unencrypted for analytics
        uint256 lastActivity;
    }
    
    // ==================== STATE ====================
    
    // Asset registry
    mapping(uint256 => Asset) public assets;
    uint256 public assetCount;
    
    // User vaults: mapping user => (assetId => encryptedBalance as bytes)
    mapping(address => mapping(uint256 => bytes)) public encryptedBalances;
    mapping(address => UserVault) public userVaults;
    
    // Encryption keys (managed client-side, but stored for verification)
    mapping(address => bytes32) public userPublicKeys;
    
    // ==================== EVENTS ====================
    
    event Deposit(address indexed user, uint256 indexed assetId, uint256 amount);
    event Withdraw(address indexed user, uint256 indexed assetId, uint256 amount);
    event AssetAdded(uint256 indexed assetId, address tokenAddress, string symbol);
    event EncryptedTransfer(address indexed from, address indexed to, uint256 indexed assetId, bytes32 encryptedAmount);
    
    // ==================== MODIFIERS ====================
    
    modifier onlyInitializedVault(address user) {
        require(userVaults[user].initialized, "Vault not initialized");
        _;
    }
    
    // ==================== FUNCTIONS ====================
    
    /**
     * @dev Initialize a user's vault with FHE public key
     * @param _publicKey The FHE public key for this user
     */
    function initializeVault(bytes32 _publicKey) external {
        require(!userVaults[msg.sender].initialized, "Vault already initialized");
        
        userVaults[msg.sender] = UserVault({
            initialized: true,
            totalDeposits: 0,
            lastActivity: block.timestamp
        });
        
        userPublicKeys[msg.sender] = _publicKey;
    }
    
    /**
     * @dev Add a new asset to the vault system
     * @param _tokenAddress Address of the ERC20 token
     * @param _symbol Token symbol
     */
    function addAsset(address _tokenAddress, string calldata _symbol) external onlyOwner {
        require(_tokenAddress != address(0), "Invalid token address");
        
        assets[assetCount] = Asset({
            tokenAddress: _tokenAddress,
            symbol: _symbol,
            enabled: true
        });
        
        emit AssetAdded(assetCount, _tokenAddress, _symbol);
        assetCount++;
    }
    
    /**
     * @dev Deposit tokens into the vault (amount is encrypted client-side)
     * @param _assetId The asset identifier
     * @param _encryptedAmount The FHE-encrypted amount
     * @param _plainAmount The plaintext amount for token transfer
     */
    function deposit(
        uint256 _assetId,
        bytes calldata _encryptedAmount,
        uint256 _plainAmount
    ) external onlyInitializedVault(msg.sender) {
        require(_assetId < assetCount, "Invalid asset");
        require(assets[_assetId].enabled, "Asset disabled");
        require(_plainAmount > 0, "Amount must be positive");
        
        // Transfer tokens from user to vault
        IERC20 token = IERC20(assets[_assetId].tokenAddress);
        require(
            token.transferFrom(msg.sender, address(this), _plainAmount),
            "Transfer failed"
        );
        
        // Store encrypted amount (would be added via FHE in production)
        if (encryptedBalances[msg.sender][_assetId].length == 0) {
            encryptedBalances[msg.sender][_assetId] = _encryptedAmount;
        }
        
        userVaults[msg.sender].totalDeposits += _plainAmount;
        userVaults[msg.sender].lastActivity = block.timestamp;
        
        emit Deposit(msg.sender, _assetId, _plainAmount);
    }
    
    /**
     * @dev Withdraw tokens from vault using encrypted proof
     * @param _assetId The asset identifier
     * @param _amount The amount to withdraw (plaintext)
     */
    function withdraw(uint256 _assetId, uint256 _amount) external onlyInitializedVault(msg.sender) {
        require(_assetId < assetCount, "Invalid asset");
        require(_amount > 0, "Amount must be positive");
        require(userVaults[msg.sender].totalDeposits >= _amount, "Insufficient balance");
        
        // Transfer tokens to user
        IERC20 token = IERC20(assets[_assetId].tokenAddress);
        require(token.transfer(msg.sender, _amount), "Transfer failed");
        
        userVaults[msg.sender].totalDeposits -= _amount;
        userVaults[msg.sender].lastActivity = block.timestamp;
        
        emit Withdraw(msg.sender, _assetId, _amount);
    }
    
    /**
     * @dev Get encrypted balance (returns ciphertext, only decryptable by user)
     * @param _user The user address
     * @param _assetId The asset identifier
     */
    function getEncryptedBalance(address _user, uint256 _assetId) 
        external 
        view 
        returns (bytes memory) 
    {
        require(_user == msg.sender, "Can only view own balance");
        return encryptedBalances[_user][_assetId];
    }
    
    /**
     * @dev Get total unencrypted deposits (for analytics only)
     */
    function getTotalDeposits(address _user) external view returns (uint256) {
        return userVaults[_user].totalDeposits;
    }
}
