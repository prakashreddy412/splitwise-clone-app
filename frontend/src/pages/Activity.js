import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Calendar, Filter, Receipt, Users, DollarSign } from 'lucide-react';
import { mockExpenses, mockFriends, mockGroups, expenseCategories } from '../data/mock';

const Activity = () => {
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(Math.abs(amount));
  };

  const getFriendName = (id) => {
    if (id === '1') return 'You';
    const friend = mockFriends.find(f => f.id === id);
    return friend ? friend.name : 'Unknown';
  };

  const getGroupName = (groupId) => {
    if (!groupId) return null;
    const group = mockGroups.find(g => g.id === groupId);
    return group ? group.name : 'Unknown Group';
  };

  const getCategoryInfo = (category) => {
    const cat = expenseCategories.find(c => c.id === category);
    return cat || { name: 'Other', icon: '📝', color: '#A0A0A0' };
  };

  const filteredExpenses = mockExpenses
    .filter(expense => {
      if (filter === 'all') return true;
      if (filter === 'paid') return expense.paidBy === '1';
      if (filter === 'owe') return expense.paidBy !== '1';
      if (filter === 'group') return expense.groupId;
      if (filter === 'individual') return !expense.groupId;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'amount') return b.amount - a.amount;
      if (sortBy === 'category') return a.category.localeCompare(b.category);
      return 0;
    });

  const totalExpensesThisMonth = mockExpenses
    .filter(expense => new Date(expense.date).getMonth() === new Date().getMonth())
    .reduce((sum, expense) => sum + expense.amount, 0);

  const yourShareThisMonth = mockExpenses
    .filter(expense => new Date(expense.date).getMonth() === new Date().getMonth())
    .reduce((sum, expense) => sum + (expense.amount / expense.splitBetween.length), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Activity</h1>
        <p className="text-gray-600 mt-1">Track all your expenses and transactions</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month's Expenses</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalExpensesThisMonth)}</div>
            <p className="text-xs text-muted-foreground">
              {mockExpenses.filter(e => new Date(e.date).getMonth() === new Date().getMonth()).length} transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Your Share</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(yourShareThisMonth)}</div>
            <p className="text-xs text-muted-foreground">
              Of total expenses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Groups</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockGroups.length}</div>
            <p className="text-xs text-muted-foreground">
              With ongoing expenses
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium">Filter:</span>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All expenses</SelectItem>
                  <SelectItem value="paid">You paid</SelectItem>
                  <SelectItem value="owe">You owe</SelectItem>
                  <SelectItem value="group">Group expenses</SelectItem>
                  <SelectItem value="individual">Individual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium">Sort by:</span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="amount">Amount</SelectItem>
                  <SelectItem value="category">Category</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredExpenses.map((expense) => {
              const paidByYou = expense.paidBy === '1';
              const yourShare = expense.amount / expense.splitBetween.length;
              const categoryInfo = getCategoryInfo(expense.category);
              const groupName = getGroupName(expense.groupId);

              return (
                <div key={expense.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center space-x-4">
                    {/* Category Icon */}
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-medium"
                      style={{ backgroundColor: categoryInfo.color }}
                    >
                      {categoryInfo.icon}
                    </div>

                    {/* Expense Details */}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-gray-900">{expense.description}</h3>
                        {groupName && (
                          <Badge variant="secondary" className="text-xs">
                            {groupName}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {new Date(expense.date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center">
                          <Users className="w-3 h-3 mr-1" />
                          {expense.splitBetween.length} people
                        </div>
                        <span>Paid by {getFriendName(expense.paidBy)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Amount and Status */}
                  <div className="text-right">
                    <div className="font-semibold text-gray-900 text-lg">
                      {formatCurrency(expense.amount)}
                    </div>
                    <div className={`text-sm ${paidByYou ? 'text-green-600' : 'text-red-600'}`}>
                      {paidByYou ? (
                        <span>You paid • You're owed {formatCurrency(expense.amount - yourShare)}</span>
                      ) : (
                        <span>You owe {formatCurrency(yourShare)}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredExpenses.length === 0 && (
            <div className="text-center py-12">
              <Receipt className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No expenses found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your filters or add your first expense</p>
              <Button className="bg-teal-600 hover:bg-teal-700">
                Add Expense
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Activity;