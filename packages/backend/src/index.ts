import express, { Request, Response } from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { ethers } from 'ethers';

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Types
interface OrderData {
  orderId: string;
  trader: string;
  baseAsset: string;
  quoteAsset: string;
  side: string;
  price: string;
  amount: string;
  timestamp: Date;
}

interface TradeData {
  tradeId: string;
  buyer: string;
  seller: string;
  baseAsset: string;
  quoteAsset: string;
  filledAmount: string;
  filledPrice: string;
  timestamp: Date;
}

// In-memory storage (in production, use a database)
let orders: OrderData[] = [];
let trades: TradeData[] = [];

// ==================== ROUTES ====================

/**
 * Health check endpoint
 */
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

/**
 * Create a new order (indexing encrypted orders)
 */
app.post('/api/orders', (req: Request, res: Response) => {
  try {
    const {
      trader,
      baseAsset,
      quoteAsset,
      side,
      price,
      amount,
    } = req.body;

    if (!trader || !baseAsset || !quoteAsset || !side || !price || !amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const order: OrderData = {
      orderId: ethers.id(Date.now().toString()),
      trader,
      baseAsset,
      quoteAsset,
      side,
      price,
      amount,
      timestamp: new Date(),
    };

    orders.push(order);

    res.json({
      success: true,
      orderId: order.orderId,
      message: 'Order created successfully',
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create order' });
  }
});

/**
 * Get orders for a specific user
 */
app.get('/api/orders/:trader', (req: Request, res: Response) => {
  try {
    const { trader } = req.params;
    const userOrders = orders.filter(o => o.trader.toLowerCase() === trader.toLowerCase());
    res.json(userOrders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

/**
 * Get order book for a trading pair
 */
app.get('/api/orderbook/:baseAsset/:quoteAsset', (req: Request, res: Response) => {
  try {
    const { baseAsset, quoteAsset } = req.params;
    
    const buyOrders = orders
      .filter(o => 
        o.baseAsset === baseAsset && 
        o.quoteAsset === quoteAsset && 
        o.side === 'BUY'
      )
      .sort((a, b) => parseFloat(b.price) - parseFloat(a.price));

    const sellOrders = orders
      .filter(o => 
        o.baseAsset === baseAsset && 
        o.quoteAsset === quoteAsset && 
        o.side === 'SELL'
      )
      .sort((a, b) => parseFloat(a.price) - parseFloat(b.price));

    res.json({
      pair: `${baseAsset}/${quoteAsset}`,
      buyOrders,
      sellOrders,
      spread: buyOrders.length > 0 && sellOrders.length > 0
        ? parseFloat(sellOrders[0].price) - parseFloat(buyOrders[0].price)
        : null,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order book' });
  }
});

/**
 * Record a trade
 */
app.post('/api/trades', (req: Request, res: Response) => {
  try {
    const {
      buyer,
      seller,
      baseAsset,
      quoteAsset,
      filledAmount,
      filledPrice,
    } = req.body;

    if (!buyer || !seller || !baseAsset || !quoteAsset || !filledAmount || !filledPrice) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const trade: TradeData = {
      tradeId: ethers.id(Date.now().toString()),
      buyer,
      seller,
      baseAsset,
      quoteAsset,
      filledAmount,
      filledPrice,
      timestamp: new Date(),
    };

    trades.push(trade);

    res.json({
      success: true,
      tradeId: trade.tradeId,
      message: 'Trade recorded successfully',
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to record trade' });
  }
});

/**
 * Get trades for a specific user
 */
app.get('/api/trades/:user', (req: Request, res: Response) => {
  try {
    const { user } = req.params;
    const userTrades = trades.filter(t => 
      t.buyer.toLowerCase() === user.toLowerCase() || 
      t.seller.toLowerCase() === user.toLowerCase()
    );
    res.json(userTrades);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trades' });
  }
});

/**
 * Get trading volume
 */
app.get('/api/volume/:baseAsset/:quoteAsset', (req: Request, res: Response) => {
  try {
    const { baseAsset, quoteAsset } = req.params;
    
    const pairTrades = trades.filter(t => 
      t.baseAsset === baseAsset && t.quoteAsset === quoteAsset
    );

    const volume = pairTrades.reduce((sum, t) => {
      return sum + (parseFloat(t.filledAmount) * parseFloat(t.filledPrice));
    }, 0);

    res.json({
      pair: `${baseAsset}/${quoteAsset}`,
      volume,
      trades: pairTrades.length,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch volume' });
  }
});

/**
 * Get market prices
 */
app.get('/api/prices', (req: Request, res: Response) => {
  try {
    const pairs = new Set(trades.map(t => `${t.baseAsset}/${t.quoteAsset}`));
    const prices: Record<string, string> = {};

    pairs.forEach(pair => {
      const [base, quote] = pair.split('/');
      const pairTrades = trades.filter(t => t.baseAsset === base && t.quoteAsset === quote);
      if (pairTrades.length > 0) {
        const lastTrade = pairTrades[pairTrades.length - 1];
        prices[pair] = lastTrade.filledPrice;
      }
    });

    res.json(prices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch prices' });
  }
});

/**
 * Validate FHE encryption (placeholder)
 */
app.post('/api/validate-fhe', (req: Request, res: Response) => {
  try {
    const { encryptedData, publicKey } = req.body;

    if (!encryptedData || !publicKey) {
      return res.status(400).json({ error: 'Missing encryption data' });
    }

    // In production, use actual FHE validation with Zama SDK
    res.json({
      valid: true,
      message: 'Encryption validated successfully',
    });
  } catch (error) {
    res.status(500).json({ error: 'Validation failed' });
  }
});

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// ==================== SERVER ====================

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📡 API endpoints:`);
  console.log(`   - GET  /health`);
  console.log(`   - POST /api/orders`);
  console.log(`   - GET  /api/orders/:trader`);
  console.log(`   - GET  /api/orderbook/:baseAsset/:quoteAsset`);
  console.log(`   - POST /api/trades`);
  console.log(`   - GET  /api/trades/:user`);
  console.log(`   - GET  /api/volume/:baseAsset/:quoteAsset`);
  console.log(`   - GET  /api/prices`);
});

export default app;
