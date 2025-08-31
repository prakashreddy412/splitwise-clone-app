import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Plus, Users, Calendar } from 'lucide-react';
import { mockGroups, mockFriends } from '../data/mock';
import { toast } from '../hooks/use-toast';

const Groups = () => {
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groups, setGroups] = useState(mockGroups);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(Math.abs(amount));
  };

  const handleCreateGroup = (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;

    const newGroup = {
      id: (groups.length + 1).toString(),
      name: groupName,
      members: ['1'], // Just the current user initially
      totalBalance: 0,
      avatar: `https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop`,
      recentExpenses: []
    };

    setGroups([...groups, newGroup]);
    setGroupName('');
    setIsCreateGroupOpen(false);
    
    toast({
      title: "Group created!",
      description: `"${groupName}" has been created successfully.`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Groups</h1>
          <p className="text-gray-600 mt-1">Organize your shared expenses by groups</p>
        </div>
        
        <Dialog open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Group
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Group</DialogTitle>
              <DialogDescription>
                Create a group to start splitting expenses with friends, family, or roommates.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="groupName">Group Name</Label>
                <Input
                  id="groupName"
                  placeholder="e.g., Trip to Paris, Roommates, etc."
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsCreateGroupOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-teal-600 hover:bg-teal-700">
                  Create Group
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.map((group) => (
          <Link key={group.id} to={`/groups/${group.id}`}>
            <Card className="hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={group.avatar} alt={group.name} />
                    <AvatarFallback>{group.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{group.name}</CardTitle>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <Users className="w-4 h-4 mr-1" />
                      {group.members.length} member{group.members.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Balance */}
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Your balance:</span>
                    <Badge variant={group.totalBalance >= 0 ? "default" : "destructive"}>
                      {group.totalBalance >= 0 ? '+' : '-'}{formatCurrency(group.totalBalance)}
                    </Badge>
                  </div>

                  {/* Recent Activity */}
                  {group.recentExpenses.length > 0 && (
                    <div className="border-t pt-3">
                      <div className="flex items-center text-sm text-gray-500 mb-2">
                        <Calendar className="w-4 h-4 mr-1" />
                        Recent activity
                      </div>
                      <div className="space-y-2">
                        {group.recentExpenses.slice(0, 2).map((expense) => (
                          <div key={expense.id} className="flex justify-between items-center text-sm">
                            <span className="truncate text-gray-700">{expense.description}</span>
                            <span className="font-medium text-gray-900">
                              {formatCurrency(expense.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {group.recentExpenses.length === 0 && (
                    <div className="text-center py-4 text-gray-500">
                      <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No expenses yet</p>
                      <p className="text-xs">Start adding expenses to this group</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}

        {/* Create Group Card */}
        <Dialog open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen}>
          <DialogTrigger asChild>
            <Card className="border-2 border-dashed border-gray-300 hover:border-teal-400 hover:bg-teal-50 transition-all duration-200 cursor-pointer">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                  <Plus className="w-6 h-6 text-teal-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Create New Group</h3>
                <p className="text-sm text-gray-500 text-center">
                  Start splitting expenses with friends or family
                </p>
              </CardContent>
            </Card>
          </DialogTrigger>
        </Dialog>
      </div>

      {groups.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No groups yet</h3>
          <p className="text-gray-500 mb-6">Create your first group to start splitting expenses</p>
          <Button 
            className="bg-teal-600 hover:bg-teal-700"
            onClick={() => setIsCreateGroupOpen(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Group
          </Button>
        </div>
      )}
    </div>
  );
};

export default Groups;