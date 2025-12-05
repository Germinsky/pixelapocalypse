'use client';

import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useReadContract, useWatchContractEvent } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../lib/contract';

interface PixelData {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  message: string;
  tokenId: number;
}

interface Transaction {
  hash: string;
  x: number;
  y: number;
  timestamp: number;
  color: string;
}

export function PixelCanvas() {
  const { address, isConnected } = useAccount();
  const [selectedPixel, setSelectedPixel] = useState<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState('#ff0000');
  const [message, setMessage] = useState('');
  const [ownedPixels, setOwnedPixels] = useState<PixelData[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'mint' | 'owned' | 'history'>('mint');
  
  const { writeContract, isPending, data: txHash } = useWriteContract();
  
  const { data: currentPrice } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getCurrentPrice',
  });

  const { data: totalMinted } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'totalMinted',
  });

  const handlePixelClick = (x: number, y: number) => {
    setSelectedPixel({ x, y });
  };

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 255, g: 0, b: 0 };
  };

  const mintPixel = async () => {
    if (!selectedPixel || !isConnected) return;
    
    const rgb = hexToRgb(color);
    
    try {
      await writeContract({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'mintPixel',
        args: [
          selectedPixel.x,
          selectedPixel.y,
          rgb.r,
          rgb.g,
          rgb.b,
          message || ''
        ],
        value: currentPrice || parseEther('0.01'),
      });
      
      // Add to transaction history
      const newTx: Transaction = {
        hash: txHash || '0x...',
        x: selectedPixel.x,
        y: selectedPixel.y,
        timestamp: Date.now(),
        color: color,
      };
      setTransactions(prev => [newTx, ...prev]);
      
    } catch (error) {
      console.error('Minting error:', error);
    }
  };

  // Watch for PixelMinted events
  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    eventName: 'PixelMinted',
    onLogs(logs) {
      logs.forEach((log: any) => {
        if (log.args.owner === address) {
          // Refresh owned pixels when user mints
          loadOwnedPixels();
        }
      });
    },
  });

  // Load user's owned pixels
  const loadOwnedPixels = async () => {
    if (!address) return;
    
    // This is a simplified version - in production you'd query events or use a subgraph
    const pixels: PixelData[] = [];
    
    // For demo purposes, we'll just show recent transactions
    // In a real app, you'd need to track token ownership via events
    setOwnedPixels(pixels);
  };

  useEffect(() => {
    if (address && isConnected) {
      loadOwnedPixels();
    }
  }, [address, isConnected]);

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Canvas */}
      <div className="flex-1">
        <div 
          className="grid gap-0 border-2 border-gray-700 inline-block bg-gray-900"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(100, 6px)`,
            width: '600px',
            height: '600px',
          }}
        >
          {Array.from({ length: 100 }, (_, y) =>
            Array.from({ length: 100 }, (_, x) => (
              <div
                key={`${x}-${y}`}
                className={`cursor-pointer hover:opacity-70 transition-opacity ${
                  selectedPixel?.x === x && selectedPixel?.y === y ? 'ring-2 ring-yellow-400' : ''
                }`}
                style={{
                  width: '6px',
                  height: '6px',
                  backgroundColor: '#1f2937',
                }}
                onClick={() => handlePixelClick(x, y)}
                title={`(${x}, ${y})`}
              />
            ))
          )}
        </div>
        
        <div className="mt-4 text-sm text-gray-400">
          <p>Total Minted: {totalMinted?.toString() || '0'} / 10,000</p>
          <p>Current Price: {currentPrice ? formatEther(currentPrice) : '0.01'} ETH</p>
        </div>
      </div>

      {/* Controls */}
      <div className="w-full lg:w-80 bg-gray-800 p-6 rounded-lg">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-700">
          <button
            onClick={() => setActiveTab('mint')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'mint'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Mint
          </button>
          <button
            onClick={() => setActiveTab('owned')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'owned'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            My Pixels ({ownedPixels.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'history'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            History
          </button>
        </div>

        {/* Mint Tab */}
        {activeTab === 'mint' && (
          <>
            <h2 className="text-2xl font-bold mb-4">Mint Pixel</h2>
            
            {!isConnected ? (
              <p className="text-gray-400">Connect your wallet to mint pixels</p>
            ) : selectedPixel ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-400">Selected Position</p>
                  <p className="text-lg font-mono">({selectedPixel.x}, {selectedPixel.y})</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Color
                  </label>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full h-12 rounded cursor-pointer"
                  />
                  <p className="text-xs text-gray-400 mt-1">{color}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Message (optional, max 280 chars)
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value.slice(0, 280))}
                    maxLength={280}
                    className="w-full px-3 py-2 bg-gray-700 rounded text-white"
                    rows={3}
                    placeholder="Leave a message..."
                  />
                  <p className="text-xs text-gray-400 mt-1">{message.length}/280</p>
                </div>

                <div className="pt-4 border-t border-gray-700">
                  <p className="text-sm text-gray-400 mb-2">
                    Price: {currentPrice ? formatEther(currentPrice) : '0.01'} ETH
                  </p>
                  <button
                    onClick={mintPixel}
                    disabled={isPending}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-3 px-4 rounded transition-colors"
                  >
                    {isPending ? 'Minting...' : 'Mint Pixel NFT'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-gray-400">Click a pixel on the canvas to start</p>
            )}
          </>
        )}

        {/* My Pixels Tab */}
        {activeTab === 'owned' && (
          <>
            <h2 className="text-2xl font-bold mb-4">My Pixels</h2>
            {!isConnected ? (
              <p className="text-gray-400">Connect your wallet to view your pixels</p>
            ) : ownedPixels.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-2">You don't own any pixels yet</p>
                <p className="text-sm text-gray-500">Mint your first pixel to get started!</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {ownedPixels.map((pixel, idx) => (
                  <div
                    key={idx}
                    className="bg-gray-700 p-3 rounded cursor-pointer hover:bg-gray-600 transition-colors"
                    onClick={() => setSelectedPixel({ x: pixel.x, y: pixel.y })}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded border border-gray-600"
                        style={{
                          backgroundColor: `rgb(${pixel.r}, ${pixel.g}, ${pixel.b})`
                        }}
                      />
                      <div className="flex-1">
                        <p className="font-mono text-sm">({pixel.x}, {pixel.y})</p>
                        {pixel.message && (
                          <p className="text-xs text-gray-400 truncate">{pixel.message}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Transaction History Tab */}
        {activeTab === 'history' && (
          <>
            <h2 className="text-2xl font-bold mb-4">Transaction History</h2>
            {!isConnected ? (
              <p className="text-gray-400">Connect your wallet to view your history</p>
            ) : transactions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-2">No transactions yet</p>
                <p className="text-sm text-gray-500">Your minting history will appear here</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {transactions.map((tx, idx) => (
                  <div
                    key={idx}
                    className="bg-gray-700 p-3 rounded"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div
                        className="w-8 h-8 rounded border border-gray-600"
                        style={{ backgroundColor: tx.color }}
                      />
                      <div className="flex-1">
                        <p className="font-mono text-sm">
                          Pixel ({tx.x}, {tx.y})
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(tx.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <a
                      href={`https://sepolia.basescan.org/tx/${tx.hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-400 hover:text-blue-300 font-mono truncate block"
                    >
                      {tx.hash}
                    </a>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
