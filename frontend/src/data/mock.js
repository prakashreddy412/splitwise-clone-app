// Mock data for Splitwise clone

export const mockUsers = [
  {
    id: '1',
    name: 'You',
    email: 'you@example.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'
  }
];

export const mockFriends = [
  {
    id: '2',
    name: 'Earl E. Phart',
    email: 'earl@example.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    balance: -92.21, // You owe Earl $92.21
    settled: false
  },
  {
    id: '3',
    name: 'Gajah',
    email: 'gajah@example.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
    balance: 20.00, // Gajah owes you $20.00
    settled: false
  },
  {
    id: '4',
    name: 'Jorge Jirafa',
    email: 'jorge@example.com',
    avatar: 'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?w=100&h=100&fit=crop&crop=face',
    balance: 0.00, // Settled up
    settled: true
  },
  {
    id: '5',
    name: 'Oli Fant',
    email: 'oli@example.com',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=face',
    balance: -17.51, // You owe Oli $17.51
    settled: false
  },
  {
    id: '6',
    name: 'Stormy',
    email: 'stormy@example.com',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b977?w=100&h=100&fit=crop&crop=face',
    balance: 87.28, // Stormy owes you $87.28
    settled: false
  }
];

export const mockGroups = [
  {
    id: '1',
    name: 'Elle & Earl',
    members: ['1', '2'],
    totalBalance: -67.78,
    avatar: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=100&h=100&fit=crop',
    recentExpenses: [
      {
        id: '1',
        description: "Elle's bakery",
        amount: 51.36,
        paidBy: '2',
        date: '2024-03-18',
        category: 'food',
        splitBetween: ['1', '2']
      },
      {
        id: '2',
        description: 'Fuel up',
        amount: 24.02,
        paidBy: '1',
        date: '2024-03-10',
        category: 'transport',
        splitBetween: ['1', '2']
      },
      {
        id: '3',
        description: 'Movie night',
        amount: 2.50,
        paidBy: '2',
        date: '2024-03-06',
        category: 'entertainment',
        splitBetween: ['1', '2']
      },
      {
        id: '4',
        description: 'Date night in',
        amount: 31.40,
        paidBy: '2',
        date: '2024-03-05',
        category: 'food',
        splitBetween: ['1', '2']
      }
    ]
  },
  {
    id: '2',
    name: 'Tuscany Trip',
    members: ['1', '3', '4', '5'],
    totalBalance: 45.50,
    avatar: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=100&h=100&fit=crop',
    recentExpenses: [
      {
        id: '5',
        description: 'Hotel accommodation',
        amount: 320.00,
        paidBy: '1',
        date: '2024-03-15',
        category: 'accommodation',
        splitBetween: ['1', '3', '4', '5']
      },
      {
        id: '6',
        description: 'Dinner at restaurant',
        amount: 156.80,
        paidBy: '3',
        date: '2024-03-14',
        category: 'food',
        splitBetween: ['1', '3', '4', '5']
      }
    ]
  }
];

export const mockExpenses = [
  ...mockGroups[0].recentExpenses,
  ...mockGroups[1].recentExpenses,
  {
    id: '7',
    description: 'Coffee with friends',
    amount: 12.50,
    paidBy: '1',
    date: '2024-03-20',
    category: 'food',
    splitBetween: ['1', '6'],
    groupId: null // Individual expense
  }
];

export const expenseCategories = [
  { id: 'food', name: 'Food & Drink', icon: '🍽️', color: '#FF6B6B' },
  { id: 'transport', name: 'Transportation', icon: '🚗', color: '#4ECDC4' }, 
  { id: 'accommodation', name: 'Accommodation', icon: '🏠', color: '#45B7D1' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#96CEB4' },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#FECA57' },
  { id: 'utilities', name: 'Utilities', icon: '⚡', color: '#FF9FF3' },
  { id: 'other', name: 'Other', icon: '📝', color: '#A0A0A0' }
];

export const calculateTotalBalance = () => {
  return mockFriends.reduce((total, friend) => total + friend.balance, 0);
};

export const getOwesSummary = () => {
  const youOwe = mockFriends
    .filter(friend => friend.balance < 0)
    .reduce((total, friend) => total + Math.abs(friend.balance), 0);
    
  const oweYou = mockFriends
    .filter(friend => friend.balance > 0)
    .reduce((total, friend) => total + friend.balance, 0);
    
  return { youOwe, oweYou };
};