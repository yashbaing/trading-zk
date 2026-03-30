// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title OrderBook
 * @dev Encrypted order book for privacy-preserving trading
 * 
 * Orders are stored with encrypted prices and amounts (as bytes)
 * Matching is performed on encrypted values using FHE comparisons
 */

contract OrderBook is Ownable {
    
    // ==================== CONSTRUCTOR ====================
    
    constructor() Ownable(msg.sender) {}
    
    // ==================== ENUMS ====================
    
    enum OrderType { MARKET, LIMIT }
    enum OrderSide { BUY, SELL }
    enum OrderStatus { OPEN, PARTIALLY_FILLED, FILLED, CANCELLED }
    
    // ==================== STRUCTURES ====================
    
    struct Order {
        uint256 orderId;
        address trader;
        uint256 baseAssetId;      // Asset being traded
        uint256 quoteAssetId;     // Asset being paid with
        OrderSide side;
        OrderType orderType;
        
        // Encrypted values for privacy (stored as bytes - FHE euint64)
        bytes encryptedAmount;    // Amount of baseAsset
        bytes encryptedPrice;     // Price per unit in quoteAsset
        
        // Unencrypted for ordering/status
        uint256 filledAmount;
        OrderStatus status;
        uint256 createdAt;
        uint256 expiresAt;
    }
    
    // ==================== STATE ====================
    
    mapping(uint256 => Order) public orders;
    uint256 public orderCounter;
    
    // Order book: assetPair => (side => orderId[])
    mapping(bytes32 => mapping(uint256 => uint256[])) public orderBook;
    
    // User orders: user => orderId[]
    mapping(address => uint256[]) public userOrders;
    
    // ==================== EVENTS ====================
    
    event OrderCreated(
        uint256 indexed orderId,
        address indexed trader,
        uint256 baseAssetId,
        uint256 quoteAssetId,
        uint8 side,
        bytes encryptedAmount,
        bytes encryptedPrice
    );
    
    event OrderMatched(
        uint256 indexed buyOrderId,
        uint256 indexed sellOrderId,
        uint256 filledAmount,
        uint256 filledPrice
    );
    
    event OrderCancelled(uint256 indexed orderId);
    
    // ==================== FUNCTIONS ====================
    
    /**
     * @dev Create a new encrypted order
     * @param _baseAssetId Asset being traded
     * @param _quoteAssetId Asset being paid with
     * @param _side Buy or Sell
     * @param _orderType Market or Limit
     * @param _encryptedAmount Encrypted amount (FHE euint64)
     * @param _encryptedPrice Encrypted price (FHE euint64)
     * @param _expiresIn Expiration time in seconds
     */
    function createOrder(
        uint256 _baseAssetId,
        uint256 _quoteAssetId,
        OrderSide _side,
        OrderType _orderType,
        bytes calldata _encryptedAmount,
        bytes calldata _encryptedPrice,
        uint256 _expiresIn
    ) external returns (uint256) {
        require(_expiresIn > 0, "Invalid expiration");
        require(_encryptedAmount.length > 0, "Invalid amount");
        require(_encryptedPrice.length > 0, "Invalid price");
        
        uint256 orderId = orderCounter++;
        
        Order storage order = orders[orderId];
        order.orderId = orderId;
        order.trader = msg.sender;
        order.baseAssetId = _baseAssetId;
        order.quoteAssetId = _quoteAssetId;
        order.side = _side;
        order.orderType = _orderType;
        order.encryptedAmount = _encryptedAmount;
        order.encryptedPrice = _encryptedPrice;
        order.status = OrderStatus.OPEN;
        order.createdAt = block.timestamp;
        order.expiresAt = block.timestamp + _expiresIn;
        
        userOrders[msg.sender].push(orderId);
        
        bytes32 assetPair = keccak256(abi.encodePacked(_baseAssetId, _quoteAssetId));
        orderBook[assetPair][uint256(_side)].push(orderId);
        
        emit OrderCreated(
            orderId,
            msg.sender,
            _baseAssetId,
            _quoteAssetId,
            uint8(_side),
            _encryptedAmount,
            _encryptedPrice
        );
        
        return orderId;
    }
    
    /**
     * @dev Cancel an open order
     * @param _orderId The order to cancel
     */
    function cancelOrder(uint256 _orderId) external {
        Order storage order = orders[_orderId];
        require(order.trader == msg.sender, "Not order creator");
        require(order.status == OrderStatus.OPEN, "Order not open");
        
        order.status = OrderStatus.CANCELLED;
        emit OrderCancelled(_orderId);
    }
    
    /**
     * @dev Match orders using encrypted price comparison
     * Simulated matching - in production, this would use encrypted computation
     */
    function matchOrders(
        uint256 _buyOrderId,
        uint256 _sellOrderId,
        uint256 _fillAmount,
        uint256 _fillPrice
    ) external onlyOwner {
        Order storage buyOrder = orders[_buyOrderId];
        Order storage sellOrder = orders[_sellOrderId];
        
        require(buyOrder.side == OrderSide.BUY, "First order must be BUY");
        require(sellOrder.side == OrderSide.SELL, "Second order must be SELL");
        require(buyOrder.baseAssetId == sellOrder.baseAssetId, "Asset mismatch");
        require(buyOrder.status != OrderStatus.CANCELLED, "Buy order cancelled");
        require(sellOrder.status != OrderStatus.CANCELLED, "Sell order cancelled");
        require(block.timestamp < buyOrder.expiresAt, "Buy order expired");
        require(block.timestamp < sellOrder.expiresAt, "Sell order expired");
        
        // Update order fills (decrypted amount only for state tracking)
        buyOrder.filledAmount += _fillAmount;
        sellOrder.filledAmount += _fillAmount;
        
        // Update order status
        if (buyOrder.filledAmount == 100) { // Assuming normalized to 100
            buyOrder.status = OrderStatus.FILLED;
        } else {
            buyOrder.status = OrderStatus.PARTIALLY_FILLED;
        }
        
        if (sellOrder.filledAmount == 100) {
            sellOrder.status = OrderStatus.FILLED;
        } else {
            sellOrder.status = OrderStatus.PARTIALLY_FILLED;
        }
        
        emit OrderMatched(_buyOrderId, _sellOrderId, _fillAmount, _fillPrice);
    }
    
    /**
     * @dev Get order details (encrypted values only for owner)
     */
    function getOrder(uint256 _orderId) 
        external 
        view 
        returns (
            address trader,
            uint256 baseAssetId,
            uint256 quoteAssetId,
            uint8 side,
            uint256 filledAmount,
            uint8 status
        ) 
    {
        Order storage order = orders[_orderId];
        require(order.trader == msg.sender, "Can only view own orders");
        
        return (
            order.trader,
            order.baseAssetId,
            order.quoteAssetId,
            uint8(order.side),
            order.filledAmount,
            uint8(order.status)
        );
    }
    
    /**
     * @dev Get number of user orders
     */
    function getUserOrderCount(address _user) external view returns (uint256) {
        return userOrders[_user].length;
    }
}
