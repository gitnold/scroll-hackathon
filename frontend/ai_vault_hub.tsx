import React, { useState, useEffect } from 'react';
import { Wallet, BookOpen, Trophy, MessageSquare, Coins, Image, Lock, Unlock, Sparkles, ArrowRight, CheckCircle, Circle, TrendingUp, Shield, Zap } from 'lucide-react';

const AIVaultHub = () => {
  const [activeTab, setActiveTab] = useState('learn');
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [learningProgress, setLearningProgress] = useState({});
  const [vaultAssets, setVaultAssets] = useState({ tokens: [], nfts: [] });
  const [milestones, setMilestones] = useState([]);
  const [aiThinking, setAiThinking] = useState(false);

  // Initialize data from storage
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const progressResult = await window.storage.get('learning-progress');
      if (progressResult) {
        setLearningProgress(JSON.parse(progressResult.value));
      }
      
      const milestonesResult = await window.storage.get('milestones');
      if (milestonesResult) {
        setMilestones(JSON.parse(milestonesResult.value));
      }
      
      const assetsResult = await window.storage.get('vault-assets');
      if (assetsResult) {
        setVaultAssets(JSON.parse(assetsResult.value));
      }
    } catch (error) {
      console.log('Initializing new user data');
      setLearningProgress({ basics: 0, defi: 0, nfts: 0, scroll: 0 });
      setMilestones([]);
      setVaultAssets({ tokens: [], nfts: [] });
    }
  };

  const saveUserData = async () => {
    try {
      await window.storage.set('learning-progress', JSON.stringify(learningProgress));
      await window.storage.set('milestones', JSON.stringify(milestones));
      await window.storage.set('vault-assets', JSON.stringify(vaultAssets));
    } catch (error) {
      console.error('Failed to save data:', error);
    }
  };

  useEffect(() => {
    if (walletConnected) {
      saveUserData();
    }
  }, [learningProgress, milestones, vaultAssets]);

  const connectWallet = () => {
    const mockAddress = '0x' + Math.random().toString(16).substr(2, 40);
    setUserAddress(mockAddress);
    setWalletConnected(true);
    addChatMessage('system', '👋 Welcome! I\'m your AI guide. I can help you learn blockchain, manage your vault, and earn rewards. What would you like to explore?');
  };

  const lessons = [
    {
      id: 'basics',
      title: 'Blockchain Basics',
      description: 'Understanding decentralization, blocks, and consensus',
      icon: BookOpen,
      color: 'from-blue-500 to-cyan-500',
      topics: ['What is Blockchain?', 'Decentralization', 'Consensus Mechanisms', 'Smart Contracts']
    },
    {
      id: 'defi',
      title: 'DeFi Fundamentals',
      description: 'Decentralized Finance protocols and yield strategies',
      icon: TrendingUp,
      color: 'from-purple-500 to-pink-500',
      topics: ['DEXs & AMMs', 'Lending & Borrowing', 'Yield Farming', 'Liquidity Pools']
    },
    {
      id: 'nfts',
      title: 'NFTs & Digital Assets',
      description: 'Non-fungible tokens and digital ownership',
      icon: Image,
      color: 'from-orange-500 to-red-500',
      topics: ['ERC-721 & ERC-1155', 'NFT Marketplaces', 'Digital Ownership', 'Metadata']
    },
    {
      id: 'scroll',
      title: 'Scroll zkEVM',
      description: 'Layer 2 scaling with zero-knowledge proofs',
      icon: Zap,
      color: 'from-green-500 to-emerald-500',
      topics: ['zkRollups', 'Layer 2 Benefits', 'Scroll Architecture', 'Gas Optimization']
    }
  ];

  const addChatMessage = (sender, content) => {
    setChatMessages(prev => [...prev, { sender, content, timestamp: Date.now() }]);
  };

  const simulateAIResponse = async (userMessage) => {
    setAiThinking(true);
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const lowerMsg = userMessage.toLowerCase();
    let response = '';
    
    if (lowerMsg.includes('blockchain') || lowerMsg.includes('basic')) {
      response = '🔗 Great question! Blockchain is a distributed ledger technology where data is stored in blocks linked together. Think of it like a digital notebook that everyone can read, but no one can erase. Key benefits include:\n\n• Transparency - all transactions are visible\n• Security - cryptography protects data\n• Decentralization - no single point of control\n\nWould you like to start the Blockchain Basics lesson?';
      updateProgress('basics', 10);
    } else if (lowerMsg.includes('defi') || lowerMsg.includes('yield')) {
      response = '💰 DeFi (Decentralized Finance) lets you do banking without banks! You can:\n\n• Trade on DEXs (like Uniswap)\n• Lend assets and earn interest\n• Provide liquidity and earn fees\n• Farm yield across protocols\n\nThe vault you see here helps you safely store assets while learning. Ready to explore DeFi strategies?';
      updateProgress('defi', 10);
    } else if (lowerMsg.includes('nft') || lowerMsg.includes('token')) {
      response = '🎨 NFTs are unique digital assets! Unlike regular tokens (fungible), each NFT is one-of-a-kind:\n\n• ERC-721: One unique token per ID\n• ERC-1155: Batch transfers, gaming items\n• Use cases: Art, gaming, tickets, certificates\n\nYou can earn NFT rewards here by completing milestones!';
      updateProgress('nfts', 10);
    } else if (lowerMsg.includes('scroll') || lowerMsg.includes('layer 2') || lowerMsg.includes('zk')) {
      response = '⚡ Scroll is a zkEVM Layer 2! It makes Ethereum faster and cheaper:\n\n• zkRollups batch transactions off-chain\n• Zero-knowledge proofs verify correctness\n• 10-100x lower gas costs\n• Full EVM compatibility\n\nThis vault runs on Scroll, so your transactions are super cheap!';
      updateProgress('scroll', 10);
    } else if (lowerMsg.includes('vault') || lowerMsg.includes('deposit')) {
      response = '🏦 Your vault is a secure smart contract on Scroll that:\n\n• Holds ERC20 tokens safely\n• Stores NFTs with verifiable ownership\n• Tracks your assets on-chain\n• Costs minimal gas fees\n\nTo deposit, go to the Vault tab and connect your assets. All actions are recorded on Scroll zkEVM!';
    } else if (lowerMsg.includes('reward') || lowerMsg.includes('milestone')) {
      response = '🏆 Earn NFT rewards by completing milestones:\n\n• Complete lessons (25% each)\n• Deposit first token/NFT\n• Reach vault milestones\n• Engage with the community\n\nRewards are minted on-chain as ERC721 tokens. Check your progress in the Rewards tab!';
    } else {
      response = '🤖 I\'m here to help you with:\n\n• Learning blockchain, DeFi, NFTs, and Scroll\n• Managing your vault deposits\n• Understanding smart contracts\n• Earning milestone rewards\n\nWhat specific topic interests you?';
    }
    
    setAiThinking(false);
    addChatMessage('ai', response);
    checkMilestones();
  };

  const updateProgress = (category, increment) => {
    setLearningProgress(prev => {
      const current = prev[category] || 0;
      const newValue = Math.min(100, current + increment);
      return { ...prev, [category]: newValue };
    });
  };

  const checkMilestones = () => {
    const newMilestones = [];
    
    // Learning milestones
    Object.entries(learningProgress).forEach(([cat, progress]) => {
      if (progress >= 25 && !milestones.find(m => m.id === `learn-${cat}-25`)) {
        newMilestones.push({
          id: `learn-${cat}-25`,
          title: `${cat.toUpperCase()} Novice`,
          description: `Completed 25% of ${cat} lessons`,
          timestamp: Date.now()
        });
      }
      if (progress >= 100 && !milestones.find(m => m.id === `learn-${cat}-100`)) {
        newMilestones.push({
          id: `learn-${cat}-100`,
          title: `${cat.toUpperCase()} Master`,
          description: `Mastered all ${cat} concepts`,
          timestamp: Date.now()
        });
      }
    });
    
    // Vault milestones
    if (vaultAssets.tokens.length >= 1 && !milestones.find(m => m.id === 'first-deposit')) {
      newMilestones.push({
        id: 'first-deposit',
        title: 'First Deposit',
        description: 'Made your first vault deposit',
        timestamp: Date.now()
      });
    }
    
    if (newMilestones.length > 0) {
      setMilestones(prev => [...prev, ...newMilestones]);
      addChatMessage('system', `🎉 New milestone${newMilestones.length > 1 ? 's' : ''} unlocked! Check the Rewards tab.`);
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    addChatMessage('user', chatInput);
    simulateAIResponse(chatInput);
    setChatInput('');
  };

  const startLesson = (lessonId) => {
    addChatMessage('system', `📚 Starting ${lessons.find(l => l.id === lessonId)?.title}...`);
    setActiveTab('ai');
    setTimeout(() => {
      simulateAIResponse(`Tell me about ${lessonId}`);
    }, 500);
  };

  const depositToken = () => {
    const mockToken = {
      id: Date.now(),
      symbol: 'USDC',
      amount: (Math.random() * 1000).toFixed(2),
      value: (Math.random() * 1000).toFixed(2)
    };
    
    setVaultAssets(prev => ({
      ...prev,
      tokens: [...prev.tokens, mockToken]
    }));
    
    addChatMessage('system', `✅ Deposited ${mockToken.amount} ${mockToken.symbol} to vault`);
    checkMilestones();
  };

  const depositNFT = () => {
    const mockNFT = {
      id: Date.now(),
      name: `Cool NFT #${Math.floor(Math.random() * 9999)}`,
      collection: 'Demo Collection'
    };
    
    setVaultAssets(prev => ({
      ...prev,
      nfts: [...prev.nfts, mockNFT]
    }));
    
    addChatMessage('system', `✅ Deposited ${mockNFT.name} to vault`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-purple-500/30 bg-black/20 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">AI Vault Hub</h1>
              <p className="text-xs text-purple-300">Powered by Scroll zkEVM</p>
            </div>
          </div>
          
          {!walletConnected ? (
            <button
              onClick={connectWallet}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all flex items-center gap-2"
            >
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
          ) : (
            <div className="flex items-center gap-3 px-4 py-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-sm">{userAddress.slice(0, 6)}...{userAddress.slice(-4)}</span>
            </div>
          )}
        </div>
      </header>

      {!walletConnected ? (
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <Shield className="w-12 h-12" />
            </div>
            <h2 className="text-4xl font-bold mb-4">Welcome to AI Vault Hub</h2>
            <p className="text-xl text-purple-200 mb-8">Learn, Save, and Earn on Scroll zkEVM</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="p-6 bg-purple-500/10 rounded-xl border border-purple-500/30">
              <BookOpen className="w-12 h-12 mb-4 mx-auto text-blue-400" />
              <h3 className="font-bold mb-2">Learn Blockchain</h3>
              <p className="text-sm text-purple-200">AI-guided lessons on DeFi, NFTs, and zkEVM</p>
            </div>
            <div className="p-6 bg-purple-500/10 rounded-xl border border-purple-500/30">
              <Lock className="w-12 h-12 mb-4 mx-auto text-green-400" />
              <h3 className="font-bold mb-2">Secure Vault</h3>
              <p className="text-sm text-purple-200">Store tokens and NFTs on Scroll L2</p>
            </div>
            <div className="p-6 bg-purple-500/10 rounded-xl border border-purple-500/30">
              <Trophy className="w-12 h-12 mb-4 mx-auto text-yellow-400" />
              <h3 className="font-bold mb-2">Earn Rewards</h3>
              <p className="text-sm text-purple-200">Unlock NFTs for hitting milestones</p>
            </div>
          </div>
          
          <button
            onClick={connectWallet}
            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/50 transition-all flex items-center gap-3 mx-auto"
          >
            <Wallet className="w-6 h-6" />
            Connect Wallet to Start
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Tabs */}
          <div className="flex gap-2 mb-6 bg-black/20 p-2 rounded-xl backdrop-blur-lg">
            {[
              { id: 'learn', label: 'Learn', icon: BookOpen },
              { id: 'vault', label: 'Vault', icon: Lock },
              { id: 'rewards', label: 'Rewards', icon: Trophy },
              { id: 'ai', label: 'AI Assistant', icon: MessageSquare }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg'
                    : 'hover:bg-purple-500/20'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Learn Tab */}
          {activeTab === 'learn' && (
            <div className="grid md:grid-cols-2 gap-6">
              {lessons.map(lesson => {
                const Icon = lesson.icon;
                const progress = learningProgress[lesson.id] || 0;
                
                return (
                  <div key={lesson.id} className="bg-black/30 rounded-xl p-6 border border-purple-500/30 backdrop-blur-lg hover:border-purple-500/60 transition-all">
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`w-12 h-12 bg-gradient-to-br ${lesson.color} rounded-lg flex items-center justify-center`}>
                        <Icon className="w-7 h-7" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg mb-1">{lesson.title}</h3>
                        <p className="text-sm text-purple-200">{lesson.description}</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span>Progress</span>
                        <span className="font-bold">{progress}%</span>
                      </div>
                      <div className="h-2 bg-purple-900/50 rounded-full overflow-hidden">
                        <div 
                          className={`h-full bg-gradient-to-r ${lesson.color} transition-all duration-500`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      {lesson.topics.map((topic, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          {progress >= (i + 1) * 25 ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <Circle className="w-4 h-4 text-purple-400" />
                          )}
                          <span className={progress >= (i + 1) * 25 ? 'text-white' : 'text-purple-300'}>
                            {topic}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <button
                      onClick={() => startLesson(lesson.id)}
                      className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
                    >
                      {progress === 0 ? 'Start Learning' : 'Continue'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Vault Tab */}
          {activeTab === 'vault' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-black/30 rounded-xl p-6 border border-purple-500/30 backdrop-blur-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <Coins className="w-6 h-6 text-yellow-400" />
                    Token Vault
                  </h3>
                  <button
                    onClick={depositToken}
                    className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-sm font-semibold transition-all"
                  >
                    + Deposit
                  </button>
                </div>
                
                <div className="space-y-3">
                  {vaultAssets.tokens.length === 0 ? (
                    <div className="text-center py-8 text-purple-300">
                      <Unlock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No tokens deposited yet</p>
                    </div>
                  ) : (
                    vaultAssets.tokens.map(token => (
                      <div key={token.id} className="flex items-center justify-between p-4 bg-purple-500/10 rounded-lg">
                        <div>
                          <div className="font-bold">{token.symbol}</div>
                          <div className="text-sm text-purple-300">{token.amount} tokens</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">${token.value}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              
              <div className="bg-black/30 rounded-xl p-6 border border-purple-500/30 backdrop-blur-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <Image className="w-6 h-6 text-pink-400" />
                    NFT Vault
                  </h3>
                  <button
                    onClick={depositNFT}
                    className="px-4 py-2 bg-pink-600 hover:bg-pink-500 rounded-lg text-sm font-semibold transition-all"
                  >
                    + Deposit
                  </button>
                </div>
                
                <div className="space-y-3">
                  {vaultAssets.nfts.length === 0 ? (
                    <div className="text-center py-8 text-purple-300">
                      <Image className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No NFTs deposited yet</p>
                    </div>
                  ) : (
                    vaultAssets.nfts.map(nft => (
                      <div key={nft.id} className="p-4 bg-purple-500/10 rounded-lg">
                        <div className="font-bold">{nft.name}</div>
                        <div className="text-sm text-purple-300">{nft.collection}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Rewards Tab */}
          {activeTab === 'rewards' && (
            <div className="bg-black/30 rounded-xl p-6 border border-purple-500/30 backdrop-blur-lg">
              <h3 className="font-bold text-2xl mb-6 flex items-center gap-3">
                <Trophy className="w-8 h-8 text-yellow-400" />
                Your Achievements
              </h3>
              
              {milestones.length === 0 ? (
                <div className="text-center py-12">
                  <Trophy className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-xl text-purple-300 mb-2">No milestones yet</p>
                  <p className="text-purple-400">Complete lessons and use the vault to earn NFT rewards!</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {milestones.map(milestone => (
                    <div key={milestone.id} className="p-6 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-xl border border-yellow-500/30">
                      <div className="flex items-start gap-4">
                        <Trophy className="w-10 h-10 text-yellow-400 flex-shrink-0" />
                        <div>
                          <h4 className="font-bold text-lg mb-1">{milestone.title}</h4>
                          <p className="text-sm text-purple-200 mb-2">{milestone.description}</p>
                          <p className="text-xs text-purple-400">
                            {new Date(milestone.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AI Assistant Tab */}
          {activeTab === 'ai' && (
            <div className="bg-black/30 rounded-xl border border-purple-500/30 backdrop-blur-lg overflow-hidden flex flex-col" style={{ height: '600px' }}>
              <div className="p-4 bg-purple-600/20 border-b border-purple-500/30 flex items-center gap-3">
                <MessageSquare className="w-6 h-6" />
                <div>
                  <h3 className="font-bold">AI Learning Assistant</h3>
                  <p className="text-xs text-purple-300">Ask me anything about blockchain, DeFi, or your vault</p>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-xl ${
                      msg.sender === 'user'
                        ? 'bg-purple-600 ml-auto'
                        : msg.sender === 'system'
                        ? 'bg-blue-600/50 border border-blue-500/30'
                        : 'bg-purple-900/50'
                    }`}>
                      <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                    </div>
                  </div>
                ))}
                {aiThinking && (
                  <div className="flex justify-start">
                    <div className="bg-purple-900/50 p-4 rounded-xl">
                      <div className="flex gap-2">
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <form onSubmit={handleChatSubmit} className="p-4 bg-purple-600/20 border-t border-purple-500/30">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask about blockchain, DeFi, NFTs, or Scroll..."
                    className="flex-1 px-4 py-3 bg-purple-900/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white placeholder-purple-400"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || aiThinking}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Send
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AIVaultHub;