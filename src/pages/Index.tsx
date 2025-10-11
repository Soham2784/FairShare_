import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Group, User } from '@/types';
import Header from '@/components/Header';
import GroupCard from '@/components/GroupCard';
import GroupDetailPage from '@/components/GroupDetailPage';
import AITripPredictor from '@/components/AITripPredictor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle, Search, Brain, TrendingUp, Users, DollarSign, Star, LogOut, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

const Index = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAIPredictor, setShowAIPredictor] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    members: ['']
  });

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  // Fetch groups from database
  useEffect(() => {
    if (user) {
      fetchGroups();
    }
  }, [user]);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      // @ts-ignore - Types will be generated after migration
      const { data: groupsData, error: groupsError } = await supabase
        .from('groups')
        .select(`
          *,
          group_members!inner(
            profiles(id, name, email, avatar)
          )
        `)
        .order('created_at', { ascending: false });

      if (groupsError) throw groupsError;

      // Transform database data to app format
      const transformedGroups: Group[] = await Promise.all((groupsData || []).map(async (group: any) => {
        // Get all members for this group
        // @ts-ignore - Types will be generated after migration
        const { data: membersData } = await supabase
          .from('group_members')
          .select('profiles(id, name, email, avatar)')
          .eq('group_id', group.id);

        const members: User[] = (membersData || []).map((m: any) => ({
          id: m.profiles.id,
          name: m.profiles.name,
          email: m.profiles.email,
          avatar: m.profiles.avatar
        }));

        // Get total expenses for this group
        // @ts-ignore - Types will be generated after migration
        const { data: expensesData } = await supabase
          .from('expenses')
          .select('amount')
          .eq('group_id', group.id);

        const totalExpenses = (expensesData || []).reduce((sum: number, exp: any) => sum + Number(exp.amount), 0);

        return {
          id: group.id,
          name: group.name,
          description: group.description,
          members,
          createdAt: new Date(group.created_at),
          updatedAt: new Date(group.created_at),
          totalExpenses,
          currency: 'USD'
        };
      }));

      setGroups(transformedGroups);
    } catch (error: any) {
      toast({
        title: "Error loading groups",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroup.name || !user) {
      toast({
        title: "Group name required",
        description: "Please enter a name for your group",
        variant: "destructive"
      });
      return;
    }

    try {
      // Create group
      // @ts-ignore - Types will be generated after migration
      const { data: groupData, error: groupError } = await supabase
        .from('groups')
        .insert({
          name: newGroup.name,
          description: newGroup.description,
          created_by: user.id
        })
        .select()
        .single();

      if (groupError || !groupData) throw groupError || new Error('Failed to create group');

      // Add current user as a member
      // @ts-ignore - Types will be generated after migration
      const { error: memberError } = await supabase
        .from('group_members')
        .insert({
          group_id: groupData.id,
          user_id: user.id,
          name: user.email?.split('@')[0] || 'User',
          email: user.email
        });

      if (memberError) throw memberError;

      setNewGroup({ name: '', description: '', members: [''] });
      setShowCreateGroup(false);
      
      toast({
        title: "Group created!",
        description: `"${groupData.name}" has been created successfully`,
      });

      // Refresh groups list
      fetchGroups();
    } catch (error: any) {
      toast({
        title: "Error creating group",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const addMemberField = () => {
    setNewGroup(prev => ({
      ...prev,
      members: [...prev.members, '']
    }));
  };

  const updateMember = (index: number, value: string) => {
    setNewGroup(prev => ({
      ...prev,
      members: prev.members.map((member, i) => i === index ? value : member)
    }));
  };

  const removeMember = (index: number) => {
    if (newGroup.members.length > 1) {
      setNewGroup(prev => ({
        ...prev,
        members: prev.members.filter((_, i) => i !== index)
      }));
    }
  };

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    group.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  // Show loading state
  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show group detail page if a group is selected
  if (selectedGroup) {
    return (
      <GroupDetailPage
        group={selectedGroup}
        onBack={() => {
          setSelectedGroup(null);
          fetchGroups(); // Refresh groups when going back
        }}
        currentUserId={user?.id}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <Header 
        onCreateGroup={() => setShowCreateGroup(true)}
        onOpenAIPredictor={() => setShowAIPredictor(true)}
      />

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-end mb-4">
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>

        {groups.length === 0 ? (
          <div className="text-center py-16 animate-fade-in">
            <div className="max-w-2xl mx-auto space-y-8">
              <div className="space-y-4">
                <div className="p-4 bg-primary-gradient rounded-full w-20 h-20 mx-auto flex items-center justify-center shadow-glow">
                  <TrendingUp className="h-10 w-10 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-primary-gradient">
                  Welcome to TripSplit
                </h1>
                <p className="text-xl text-muted-foreground max-w-lg mx-auto">
                  The intelligent way to split trip expenses with AI-powered predictions and smart settlements
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="bg-card p-6 rounded-xl shadow-sm border text-center space-y-3">
                  <Users className="h-8 w-8 mx-auto text-primary" />
                  <h3 className="font-semibold">Create Groups</h3>
                  <p className="text-sm text-muted-foreground">
                    Organize your trips with friends and family
                  </p>
                </div>
                <div className="bg-card p-6 rounded-xl shadow-sm border text-center space-y-3">
                  <DollarSign className="h-8 w-8 mx-auto text-green-600" />
                  <h3 className="font-semibold">Track Expenses</h3>
                  <p className="text-sm text-muted-foreground">
                    Add expenses and automatically calculate splits
                  </p>
                </div>
                <div className="bg-card p-6 rounded-xl shadow-sm border text-center space-y-3">
                  <Brain className="h-8 w-8 mx-auto text-ai-primary" />
                  <h3 className="font-semibold">AI Predictions</h3>
                  <p className="text-sm text-muted-foreground">
                    Get smart cost estimates for your trips
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => setShowCreateGroup(true)}
                  size="lg"
                  className="bg-primary-gradient hover:opacity-90 shadow-glow text-lg px-8 py-6"
                >
                  <PlusCircle className="h-5 w-5 mr-2" />
                  Create Your First Group
                </Button>
                <Button
                  onClick={() => setShowAIPredictor(true)}
                  variant="outline"
                  size="lg"
                  className="border-ai-primary/50 text-ai-primary hover:bg-ai-primary/10 text-lg px-8 py-6"
                >
                  <Brain className="h-5 w-5 mr-2" />
                  Try AI Predictor
                </Button>
              </div>

              <div className="flex items-center justify-center space-x-1 text-sm text-muted-foreground">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>AI-powered expense predictions</span>
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold">Your Trip Groups</h1>
                <p className="text-muted-foreground">Manage expenses and settle up with friends</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search groups..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Button
                  onClick={() => setShowAIPredictor(true)}
                  variant="outline"
                  className="hidden sm:inline-flex hover:bg-ai-primary/10 hover:border-ai-primary/50 hover:text-ai-primary"
                >
                  <Brain className="h-4 w-4 mr-2" />
                  AI Predictor
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGroups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  balance={0}
                  onSelect={(group) => {
                    setSelectedGroup(group);
                  }}
                />
              ))}
            </div>

            {filteredGroups.length === 0 && searchQuery && (
              <div className="text-center py-12">
                <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No groups found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or create a new group
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Create Group Dialog */}
      <Dialog open={showCreateGroup} onOpenChange={setShowCreateGroup}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <PlusCircle className="h-5 w-5" />
              <span>Create New Group</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="groupName">Group Name</Label>
              <Input
                id="groupName"
                placeholder="e.g., Bali Adventure 2024"
                value={newGroup.name}
                onChange={(e) => setNewGroup(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="groupDescription">Description (Optional)</Label>
              <Textarea
                id="groupDescription"
                placeholder="Brief description of your trip..."
                value={newGroup.description}
                onChange={(e) => setNewGroup(prev => ({ ...prev, description: e.target.value }))}
                rows={2}
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setShowCreateGroup(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateGroup}
                className="bg-primary-gradient hover:opacity-90"
              >
                Create Group
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* AI Trip Predictor */}
      {showAIPredictor && (
        <AITripPredictor onClose={() => setShowAIPredictor(false)} />
      )}
    </div>
  );
};

export default Index;
