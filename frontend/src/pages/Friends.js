import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { UserPlus, DollarSign, CheckCircle, Clock } from 'lucide-react';
import { mockFriends } from '../data/mock';
import { toast } from '../hooks/use-toast';

const Friends = () => {
  const [isAddFriendOpen, setIsAddFriendOpen] = useState(false);
  const [friendEmail, setFriendEmail] = useState('');
  const [friends, setFriends] = useState(mockFriends);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(Math.abs(amount));
  };

  const handleAddFriend = (e) => {
    e.preventDefault();
    if (!friendEmail.trim()) return;

    // Mock adding friend
    const newFriend = {
      id: (friends.length + 2).toString(),
      name: friendEmail.split('@')[0].charAt(0).toUpperCase() + friendEmail.split('@')[0].slice(1),
      email: friendEmail,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.random() * 100000000}?w=100&h=100&fit=crop&crop=face`,
      balance: 0,
      settled: true
    };

    setFriends([...friends, newFriend]);
    setFriendEmail('');
    setIsAddFriendOpen(false);
    
    toast({
      title: "Friend added!",
      description: `${newFriend.name} has been added to your friends list.`,
    });
  };

  const handleSettleUp = (friendId) => {
    setFriends(friends.map(friend => 
      friend.id === friendId 
        ? { ...friend, balance: 0, settled: true }
        : friend
    ));
    
    const friend = friends.find(f => f.id === friendId);
    toast({
      title: "Settled up!",
      description: `You've settled your balance with ${friend?.name}.`,
    });
  };

  const totalYouOwe = friends.filter(f => f.balance < 0).reduce((sum, f) => sum + Math.abs(f.balance), 0);
  const totalOwedToYou = friends.filter(f => f.balance > 0).reduce((sum, f) => sum + f.balance, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Friends</h1>
          <p className="text-gray-600 mt-1">Manage your friends and settle balances</p>
        </div>
        
        <Dialog open={isAddFriendOpen} onOpenChange={setIsAddFriendOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700">
              <UserPlus className="w-4 h-4 mr-2" />
              Add Friend
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Friend</DialogTitle>
              <DialogDescription>
                Add a friend by their email address to start splitting expenses.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddFriend} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="friendEmail">Friend's Email</Label>
                <Input
                  id="friendEmail"
                  type="email"
                  placeholder="friend@example.com"
                  value={friendEmail}
                  onChange={(e) => setFriendEmail(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsAddFriendOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-teal-600 hover:bg-teal-700">
                  Add Friend
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Friends</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{friends.length}</div>
            <p className="text-xs text-muted-foreground">
              Active friendships
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">You Owe</CardTitle>
            <DollarSign className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalYouOwe)}
            </div>
            <p className="text-xs text-muted-foreground">
              To {friends.filter(f => f.balance < 0).length} friends
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Owed to You</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalOwedToYou)}
            </div>
            <p className="text-xs text-muted-foreground">
              From {friends.filter(f => f.balance > 0).length} friends
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Friends List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Friends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {friends.map((friend) => (
              <div key={friend.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={friend.avatar} alt={friend.name} />
                    <AvatarFallback>{friend.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-gray-900">{friend.name}</h3>
                    <p className="text-sm text-gray-500">{friend.email}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  {/* Balance Status */}
                  <div className="text-right">
                    {friend.balance === 0 ? (
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        <span className="text-sm font-medium">Settled up</span>
                      </div>
                    ) : friend.balance > 0 ? (
                      <div>
                        <p className="text-sm text-gray-500">owes you</p>
                        <p className="font-semibold text-green-600">
                          {formatCurrency(friend.balance)}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-500">you owe</p>
                        <p className="font-semibold text-red-600">
                          {formatCurrency(friend.balance)}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    {friend.balance !== 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSettleUp(friend.id)}
                        className="hover:bg-green-50 hover:border-green-300"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Settle up
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="hover:bg-teal-50 hover:border-teal-300"
                    >
                      View details
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {friends.length === 0 && (
            <div className="text-center py-12">
              <UserPlus className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No friends yet</h3>
              <p className="text-gray-500 mb-6">Add friends to start splitting expenses together</p>
              <Button 
                className="bg-teal-600 hover:bg-teal-700"
                onClick={() => setIsAddFriendOpen(true)}
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Add Your First Friend
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Friends;