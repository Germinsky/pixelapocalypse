'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import { PixelCanvas } from '../components/PixelCanvas';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="border-b border-gray-800 bg-gray-900/50 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">🎨 Pixel Apocalypse</h1>
            <p className="text-sm text-gray-400">100x100 NFT Canvas on Base Sepolia</p>
          </div>
          <ConnectButton />
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Mint Your Pixel</h2>
          <p className="text-gray-400">
            Click any pixel on the canvas, choose a color, add a message, and mint your NFT on Base Sepolia!
          </p>
        </div>

        <PixelCanvas />
      </main>

      <footer className="border-t border-gray-800 mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-gray-400 text-sm">
          <p>Contract: 0x249DCD14d6A6c26e274Ebe81ADbae9715c90811c</p>
          <p className="mt-1">
            <a 
              href="https://sepolia.basescan.org/address/0x249DCD14d6A6c26e274Ebe81ADbae9715c90811c" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300"
            >
              View on BaseScan →
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
