import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Plus, Users, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { mockFriends, mockGroups, mockExpenses, getOwesSummary, calculateTotalBalance } from '../data/mock';

const Dashboard = () => {
  const { youOwe, oweYou } = getOwesSummary();
  const totalBalance = calculateTotalBalance();
  const recentExpenses = mockExpenses.slice(0, 5);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(Math.abs(amount));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Keep track of your shared expenses and balances</p>
      </div>

      {/* Balance Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalBalance >= 0 ? '+' : '-'}{formatCurrency(totalBalance)}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalBalance >= 0 ? 'You are owed' : 'You owe'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">You Owe</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(youOwe)}
            </div>
            <p className="text-xs text-muted-foreground">
              To {mockFriends.filter(f => f.balance < 0).length} people
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">You Are Owed</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(oweYou)}
            </div>
            <p className="text-xs text-muted-foreground">
              From {mockFriends.filter(f => f.balance > 0).length} people
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Activity</CardTitle>
              <Link to="/activity">
                <Button variant="outline" size="sm">View all</Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentExpenses.map((expense) => {
                  const paidByYou = expense.paidBy === '1';
                  const amount = expense.amount / expense.splitBetween.length;
                  
                  return (
                    <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-teal-700">
                            {expense.category.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{expense.description}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(expense.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">
                          {formatCurrency(expense.amount)}
                        </p>
                        <p className={`text-sm ${paidByYou ? 'text-green-600' : 'text-red-600'}`}>
                          {paidByYou ? `You paid` : `You owe ${formatCurrency(amount)}`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Friends & Groups Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to="/add-expense">
                <Button className="w-full bg-teal-600 hover:bg-teal-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Expense
                </Button>
              </Link>
              <Link to="/groups">
                <Button variant="outline" className="w-full">
                  <Users className="w-4 h-4 mr-2" />
                  Create Group
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Recent Groups */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Groups</CardTitle>
              <Link to="/groups">
                <Button variant="outline" size="sm">View all</Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockGroups.slice(0, 3).map((group) => (
                  <Link key={group.id} to={`/groups/${group.id}`}>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={group.avatar} alt={group.name} />
                          <AvatarFallback>{group.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-gray-900">{group.name}</p>
                          <p className="text-sm text-gray-500">
                            {group.members.length} members
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={group.totalBalance >= 0 ? "default" : "destructive"}>
                          {group.totalBalance >= 0 ? '+' : '-'}{formatCurrency(group.totalBalance)}
                        </Badge>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Friends Overview */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Friends</CardTitle>
              <Link to="/friends">
                <Button variant="outline" size="sm">View all</Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockFriends.slice(0, 3).map((friend) => (
                  <div key={friend.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={friend.avatar} alt={friend.name} />
                        <AvatarFallback>{friend.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-gray-900">{friend.name}</span>
                    </div>
                    <div className="text-right">
                      <span className={`text-sm font-medium ${
                        friend.balance > 0 ? 'text-green-600' : 
                        friend.balance < 0 ? 'text-red-600' : 'text-gray-500'
                      }`}>
                        {friend.balance === 0 ? 'Settled' : 
                         friend.balance > 0 ? `+${formatCurrency(friend.balance)}` : 
                         `-${formatCurrency(friend.balance)}`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;