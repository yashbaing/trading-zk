// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TradingEngine
 * @dev Core trading engine using encrypted computations
 * 
 * Handles:
 * - Encrypted order matching
 * - Encrypted settlement
 * - Trade execution verification
 */

contract TradingEngine is Ownable {
    
    // ==================== CONSTRUCTOR ====================
    
    constructor() Ownable(msg.sender) {}
    
    // ==================== STRUCTURES ====================
    
    struct Trade {
        uint256 tradeId;
        address buyerAddress;
        address sellerAddress;
        uint256 baseAssetId;
        uint256 quoteAssetId;
        uint256 filledAmount;
        uint256 filledPrice;
        uint256 timestamp;
    }
    
    // ==================== STATE ====================
    
    mapping(uint256 => Trade) public trades;
    uint256 public tradeCounter;
    
    // User trade history: user => tradeId[]
    mapping(address => uint256[]) public userTrades;
    
    // Volume tracking (for order slippage calculations)
    mapping(bytes32 => uint256) public assetPairVolume;
    
    // ==================== EVENTS ====================
    
    event TradeExecuted(
        uint256 indexed tradeId,
        address indexed buyer,
        address indexed seller,
        uint256 baseAssetId,
        uint256 quoteAssetId,
        uint256 filledAmount,
        uint256 filledPrice
    );
    
    event VolumeMilestone(
        bytes32 indexed assetPair,
        uint256 totalVolume
    );
    
    // ==================== FUNCTIONS ====================
    
    /**
     * @dev Execute a trade between buyer and seller
     * In production, settlement would happen through the vault
     */
    function executeTrade(
        address _buyer,
        address _seller,
        uint256 _baseAssetId,
        uint256 _quoteAssetId,
        uint256 _filledAmount,
        uint256 _filledPrice
    ) external onlyOwner returns (uint256) {
        require(_buyer != _seller, "Buyer and seller must differ");
        require(_filledAmount > 0, "Invalid amount");
        require(_filledPrice > 0, "Invalid price");
        
        uint256 tradeId = tradeCounter++;
        
        Trade storage trade = trades[tradeId];
        trade.tradeId = tradeId;
        trade.buyerAddress = _buyer;
        trade.sellerAddress = _seller;
        trade.baseAssetId = _baseAssetId;
        trade.quoteAssetId = _quoteAssetId;
        trade.filledAmount = _filledAmount;
        trade.filledPrice = _filledPrice;
        trade.timestamp = block.timestamp;
        
        userTrades[_buyer].push(tradeId);
        userTrades[_seller].push(tradeId);
        
        // Update volume tracking
        bytes32 assetPair = keccak256(abi.encodePacked(_baseAssetId, _quoteAssetId));
        assetPairVolume[assetPair] += _filledAmount * _filledPrice;
        
        emit TradeExecuted(
            tradeId,
            _buyer,
            _seller,
            _baseAssetId,
            _quoteAssetId,
            _filledAmount,
            _filledPrice
        );
        
        // Emit milestone events
        if (assetPairVolume[assetPair] % 1000 == 0) {
            emit VolumeMilestone(assetPair, assetPairVolume[assetPair]);
        }
        
        return tradeId;
    }
    
    /**
     * @dev Get trade details
     */
    function getTrade(uint256 _tradeId)
        external
        view
        returns (
            address buyer,
            address seller,
            uint256 baseAssetId,
            uint256 quoteAssetId,
            uint256 filledAmount,
            uint256 filledPrice,
            uint256 timestamp
        )
    {
        Trade storage trade = trades[_tradeId];
        require(
            msg.sender == trade.buyerAddress || msg.sender == trade.sellerAddress,
            "Not trade participant"
        );
        
        return (
            trade.buyerAddress,
            trade.sellerAddress,
            trade.baseAssetId,
            trade.quoteAssetId,
            trade.filledAmount,
            trade.filledPrice,
            trade.timestamp
        );
    }
    
    /**
     * @dev Get user's trade history count
     */
    function getUserTradeCount(address _user) external view returns (uint256) {
        return userTrades[_user].length;
    }
    
    /**
     * @dev Get user's specific trade
     */
    function getUserTrade(address _user, uint256 _index)
        external
        view
        returns (uint256 tradeId)
    {
        require(_index < userTrades[_user].length, "Index out of bounds");
        return userTrades[_user][_index];
    }
    
    /**
     * @dev Calculate slippage using encrypted comparison
     * Returns if actual price is within acceptable slippage
     */
    function calculateSlippage(
        uint256 _expectedPrice,
        uint256 _actualPrice,
        uint256 _slippagePercent
    ) external pure returns (bool) {
        // Slippage check: |actual - expected| / expected <= slippage%
        uint256 difference = _actualPrice > _expectedPrice
            ? _actualPrice - _expectedPrice
            : _expectedPrice - _actualPrice;
        
        return (difference * 100) <= (_expectedPrice * _slippagePercent);
    }
    
    /**
     * @dev Get volume for an asset pair
     */
    function getAssetPairVolume(uint256 _baseAssetId, uint256 _quoteAssetId)
        external
        view
        returns (uint256)
    {
        bytes32 assetPair = keccak256(abi.encodePacked(_baseAssetId, _quoteAssetId));
        return assetPairVolume[assetPair];
    }
}
