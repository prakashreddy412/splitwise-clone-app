import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Checkbox } from '../components/ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { ArrowLeft, Receipt, Calculator } from 'lucide-react';
import { mockFriends, mockGroups, expenseCategories } from '../data/mock';
import { toast } from '../hooks/use-toast';

const AddExpense = () => {
  const navigate = useNavigate();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [paidBy, setPaidBy] = useState('1'); // Default to current user
  const [splitWith, setSplitWith] = useState(['1']); // Include current user by default
  const [splitType, setSplitType] = useState('equal'); // equal, unequal, percentage

  const allPeople = [
    { id: '1', name: 'You', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face' },
    ...mockFriends
  ];

  const handleSplitToggle = (personId) => {
    if (personId === '1') return; // Can't remove yourself
    
    setSplitWith(prev => 
      prev.includes(personId) 
        ? prev.filter(id => id !== personId)
        : [...prev, personId]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!description.trim() || !amount || !category || splitWith.length === 0) {
      toast({
        variant: "destructive",
        title: "Missing information",
        description: "Please fill in all required fields.",
      });
      return;
    }

    // Mock expense creation
    const newExpense = {
      id: Date.now().toString(),
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      paidBy,
      splitBetween: splitWith,
      groupId: selectedGroup === 'no-group' ? null : selectedGroup,
      date: new Date().toISOString().split('T')[0]
    };

    toast({
      title: "Expense added!",
      description: `"${description}" has been added successfully.`,
    });
    
    navigate('/dashboard');
  };

  const calculateSplit = () => {
    if (!amount || splitWith.length === 0) return 0;
    return (parseFloat(amount) / splitWith.length).toFixed(2);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center mb-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="mr-4"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Add Expense</h1>
          <p className="text-gray-600 mt-1">Split a new expense with friends</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Receipt className="w-5 h-5 mr-2" />
                Expense Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Input
                    id="description"
                    placeholder="What was this expense for?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>

                {/* Amount */}
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount *</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      className="pl-7"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {expenseCategories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          <div className="flex items-center space-x-2">
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Group (Optional) */}
                <div className="space-y-2">
                  <Label>Group (Optional)</Label>
                  <Select value={selectedGroup} onValueChange={setSelectedGroup}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a group or leave blank" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no-group">No Group</SelectItem>
                      {mockGroups.map((group) => (
                        <SelectItem key={group.id} value={group.id}>
                          {group.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Paid By */}
                <div className="space-y-2">
                  <Label>Paid by</Label>
                  <Select value={paidBy} onValueChange={setPaidBy}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {allPeople.map((person) => (
                        <SelectItem key={person.id} value={person.id}>
                          <div className="flex items-center space-x-2">
                            <Avatar className="w-6 h-6">
                              <AvatarImage src={person.avatar} alt={person.name} />
                              <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span>{person.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Split Details Sidebar */}
        <div className="space-y-6">
          {/* Split With */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calculator className="w-5 h-5 mr-2" />
                Split With
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {allPeople.map((person) => (
                  <div key={person.id} className="flex items-center space-x-3">
                    <Checkbox
                      id={`split-${person.id}`}
                      checked={splitWith.includes(person.id)}
                      onCheckedChange={() => handleSplitToggle(person.id)}
                      disabled={person.id === '1'} // Can't uncheck yourself
                    />
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={person.avatar} alt={person.name} />
                      <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <Label 
                      htmlFor={`split-${person.id}`}
                      className="flex-1 font-medium cursor-pointer"
                    >
                      {person.name}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Split Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Split Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total amount:</span>
                  <span className="font-semibold">${amount || '0.00'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Split {splitWith.length} ways:</span>
                  <span className="font-semibold">${calculateSplit()} each</span>
                </div>
                <div className="border-t pt-3">
                  <div className="space-y-2">
                    {splitWith.map((personId) => {
                      const person = allPeople.find(p => p.id === personId);
                      return (
                        <div key={personId} className="flex justify-between items-center text-sm">
                          <span>{person?.name}:</span>
                          <span>${calculateSplit()}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button 
              onClick={handleSubmit}
              className="w-full bg-teal-600 hover:bg-teal-700"
              disabled={!description.trim() || !amount || !category}
            >
              Add Expense
            </Button>
            <Button 
              variant="outline" 
              onClick={() => navigate(-1)}
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddExpense;