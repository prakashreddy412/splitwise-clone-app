import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowLeft, Plus, UserPlus, Calculator, Receipt, Calendar, Users } from 'lucide-react';
import { mockGroups, mockFriends, expenseCategories } from '../data/mock';
import { toast } from '../hooks/use-toast';

const GroupDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  
  const group = mockGroups.find(g => g.id === id);
  
  if (!group) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Group not found</h1>
          <Button onClick={() => navigate('/groups')} className="mt-4">
            Back to Groups
          </Button>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(Math.abs(amount));
  };

  const getCategoryInfo = (category) => {
    const cat = expenseCategories.find(c => c.id === category);
    return cat || { name: 'Other', icon: '📝', color: '#A0A0A0' };
  };

  const getPersonName = (id) => {
    if (id === '1') return 'You';
    const friend = mockFriends.find(f => f.id === id);
    return friend ? friend.name : 'Unknown';
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!memberEmail.trim()) return;

    // Mock adding member
    const newMemberName = memberEmail.split('@')[0].charAt(0).toUpperCase() + memberEmail.split('@')[0].slice(1);
    
    toast({
      title: "Member added!",
      description: `${newMemberName} has been added to ${group.name}.`,
    });
    
    setMemberEmail('');
    setIsAddMemberOpen(false);
  };

  const calculateMemberBalances = () => {
    // Mock calculation - in real app this would be computed from all expenses
    return group.members.map(memberId => {
      const person = memberId === '1' ? { id: '1', name: 'You' } : mockFriends.find(f => f.id === memberId);
      const balance = Math.random() * 200 - 100; // Random balance for demo
      return {
        ...person,
        balance,
        avatar: person?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'
      };
    });
  };

  const memberBalances = calculateMemberBalances();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/groups')}
            className="mr-4"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center space-x-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={group.avatar} alt={group.name} />
              <AvatarFallback>{group.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{group.name}</h1>
              <div className="flex items-center text-gray-600 mt-1">
                <Users className="w-4 h-4 mr-1" />
                {group.members.length} members
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex space-x-3">
          <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <UserPlus className="w-4 h-4 mr-2" />
                Add Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Member to {group.name}</DialogTitle>
                <DialogDescription>
                  Add a new member to this group by email address.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddMember} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="memberEmail">Member's Email</Label>
                  <Input
                    id="memberEmail"
                    type="email"
                    placeholder="friend@example.com"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsAddMemberOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-teal-600 hover:bg-teal-700">
                    Add Member
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          
          <Button 
            onClick={() => navigate('/add-expense')}
            className="bg-teal-600 hover:bg-teal-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Expense
          </Button>
        </div>
      </div>

      {/* Group Balance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Group Spending</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(group.recentExpenses.reduce((sum, exp) => sum + exp.amount, 0))}
            </div>
            <p className="text-xs text-muted-foreground">
              {group.recentExpenses.length} expenses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Your Balance</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${group.totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {group.totalBalance >= 0 ? '+' : '-'}{formatCurrency(group.totalBalance)}
            </div>
            <p className="text-xs text-muted-foreground">
              {group.totalBalance >= 0 ? 'You are owed' : 'You owe'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Group Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{group.members.length}</div>
            <p className="text-xs text-muted-foreground">
              Active members
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="expenses" className="space-y-6">
        <TabsList>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="balances">Balances</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>

        {/* Expenses Tab */}
        <TabsContent value="expenses">
          <Card>
            <CardHeader>
              <CardTitle>Group Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {group.recentExpenses.map((expense) => {
                  const paidByYou = expense.paidBy === '1';
                  const yourShare = expense.amount / expense.splitBetween.length;
                  const categoryInfo = getCategoryInfo(expense.category);

                  return (
                    <div key={expense.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm"
                          style={{ backgroundColor: categoryInfo.color }}
                        >
                          {categoryInfo.icon}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{expense.description}</h3>
                          <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                            <div className="flex items-center">
                              <Calendar className="w-3 h-3 mr-1" />
                              {new Date(expense.date).toLocaleDateString()}
                            </div>
                            <span>Paid by {getPersonName(expense.paidBy)}</span>
                            <span>{expense.splitBetween.length} people</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">
                          {formatCurrency(expense.amount)}
                        </div>
                        <div className={`text-sm ${paidByYou ? 'text-green-600' : 'text-red-600'}`}>
                          {paidByYou ? (
                            <span>You paid • Owed {formatCurrency(expense.amount - yourShare)}</span>
                          ) : (
                            <span>You owe {formatCurrency(yourShare)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {group.recentExpenses.length === 0 && (
                  <div className="text-center py-12">
                    <Receipt className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No expenses yet</h3>
                    <p className="text-gray-500 mb-6">Start adding expenses to this group</p>
                    <Button 
                      onClick={() => navigate('/add-expense')}
                      className="bg-teal-600 hover:bg-teal-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add First Expense
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Balances Tab */}
        <TabsContent value="balances">
          <Card>
            <CardHeader>
              <CardTitle>Member Balances</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {memberBalances.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={member.avatar} alt={member.name} />
                        <AvatarFallback>{member.name?.charAt(0) || 'U'}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-gray-900">{member.name}</span>
                    </div>
                    <div className="text-right">
                      <Badge variant={member.balance >= 0 ? "default" : "destructive"}>
                        {member.balance >= 0 ? '+' : '-'}{formatCurrency(member.balance)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value="members">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Group Members</CardTitle>
              <Button onClick={() => setIsAddMemberOpen(true)} size="sm">
                <UserPlus className="w-4 h-4 mr-2" />
                Add Member
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {group.members.map((memberId) => {
                  const member = memberId === '1' ? 
                    { id: '1', name: 'You', email: 'you@example.com', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face' } :
                    mockFriends.find(f => f.id === memberId);
                  
                  if (!member) return null;

                  return (
                    <div key={member.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={member.avatar} alt={member.name} />
                          <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-gray-900">{member.name}</p>
                          <p className="text-sm text-gray-500">{member.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {member.id === '1' && (
                          <Badge variant="secondary">Admin</Badge>
                        )}
                        <Badge variant="outline">Member</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GroupDetail;