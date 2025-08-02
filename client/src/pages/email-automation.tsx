import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Mail, User, Clock, CheckCircle, XCircle, Settings, Send } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';

interface Contact {
  id: string;
  name: string;
  email: string;
  category: string;
  notes?: string;
  createdAt: string;
}

interface ScheduledEmail {
  id: string;
  contactId: string;
  subject: string;
  content: string;
  scheduledDate: string;
  status: 'pending' | 'sent' | 'failed';
  createdAt: string;
}

export default function EmailAutomation() {
  const [newContact, setNewContact] = useState({
    name: '',
    email: '',
    category: '',
    notes: ''
  });
  
  const [newEmail, setNewEmail] = useState({
    contactId: '',
    subject: '',
    content: '',
    scheduledDate: ''
  });

  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const { toast } = useToast();

  // Get user data including contacts and scheduled emails
  const { data: user, isLoading } = useQuery({
    queryKey: ['/api/users/1'],
  });

  // Gmail authentication status
  const { data: gmailStatus } = useQuery({
    queryKey: ['/api/gmail/status'],
  });

  // Add contact mutation
  const addContactMutation = useMutation({
    mutationFn: async (contact: Omit<Contact, 'id' | 'createdAt'>) => {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contact)
      });
      if (!response.ok) throw new Error('Failed to add contact');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users/1'] });
      setNewContact({ name: '', email: '', category: '', notes: '' });
      setIsContactDialogOpen(false);
      toast({ title: 'Contact added successfully' });
    }
  });

  // Schedule email mutation
  const scheduleEmailMutation = useMutation({
    mutationFn: async (email: Omit<ScheduledEmail, 'id' | 'createdAt' | 'status'>) => {
      const response = await fetch('/api/emails/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(email)
      });
      if (!response.ok) throw new Error('Failed to schedule email');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users/1'] });
      setNewEmail({ contactId: '', subject: '', content: '', scheduledDate: '' });
      setIsEmailDialogOpen(false);
      toast({ title: 'Email scheduled successfully' });
    }
  });

  // Test email mutation
  const testEmailMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await fetch('/api/emails/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (!response.ok) throw new Error('Failed to send test email');
      return response.json();
    },
    onSuccess: (data) => {
      if (data.isSimulation) {
        const isFallback = data.provider === 'simulation-fallback';
        toast({ 
          title: isFallback ? 'Email Simulated (Sender Not Verified)' : 'Email Simulated Successfully!', 
          description: data.note || 'Check the server console for email preview.',
          duration: 5000
        });
      } else {
        toast({ 
          title: 'Real Email Sent!', 
          description: 'Check your email inbox for the test message.'
        });
      }
    }
  });

  const handleAddContact = () => {
    if (!newContact.name || !newContact.email || !newContact.category) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }
    addContactMutation.mutate(newContact);
  };

  const handleScheduleEmail = () => {
    if (!newEmail.contactId || !newEmail.subject || !newEmail.content || !newEmail.scheduledDate) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }
    scheduleEmailMutation.mutate(newEmail);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getContactByEmail = (contactId: string) => {
    return user?.contacts?.find((contact: Contact) => contact.id === contactId);
  };

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-7xl">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Email Automation</h1>
          <p className="text-gray-400">Manage contacts and schedule automated emails</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {gmailStatus?.provider === 'sendgrid' ? (
            <Badge variant="outline" className="bg-yellow-500/10 text-yellow-400 border-yellow-500">
              <Settings className="h-3 w-3 mr-1" />
              SendGrid Setup (Verification Required)
            </Badge>
          ) : (
            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500">
              <CheckCircle className="h-3 w-3 mr-1" />
              Simulation Mode (Testing)
            </Badge>
          )}
          <Button 
            onClick={() => {
              const email = prompt("Enter your email to send a test:");
              if (email) testEmailMutation.mutate(email);
            }}
            disabled={testEmailMutation.isPending}
            size="sm"
            variant="outline"
            className="border-blue-500 text-blue-400 hover:bg-blue-500/10 whitespace-nowrap"
          >
            <Mail className="h-4 w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">
              {gmailStatus?.provider === 'sendgrid' ? 'Send Real Email' : 'Test Simulation'}
            </span>
            <span className="sm:hidden">Test</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
        {/* Contacts Section */}
        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white">Contacts</CardTitle>
                <CardDescription>Manage your email contacts</CardDescription>
              </div>
              <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Contact
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-gray-800 border-gray-700 max-w-md w-full mx-4">
                  <DialogHeader>
                    <DialogTitle className="text-white">Add New Contact</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name" className="text-gray-300">Name *</Label>
                      <Input
                        id="name"
                        value={newContact.name}
                        onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                        className="bg-gray-700 border-gray-600 text-white"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email" className="text-gray-300">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newContact.email}
                        onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                        className="bg-gray-700 border-gray-600 text-white"
                        placeholder="john@example.com"
                      />
                    </div>
                    <div>
                      <Label htmlFor="category" className="text-gray-300">Category *</Label>
                      <Select value={newContact.category} onValueChange={(value) => setNewContact({ ...newContact, category: value })}>
                        <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-700 border-gray-600">
                          <SelectItem value="Boss">Boss</SelectItem>
                          <SelectItem value="Colleague">Colleague</SelectItem>
                          <SelectItem value="Intern">Intern</SelectItem>
                          <SelectItem value="Professor">Professor</SelectItem>
                          <SelectItem value="Client">Client</SelectItem>
                          <SelectItem value="Friend">Friend</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="notes" className="text-gray-300">Notes</Label>
                      <Textarea
                        id="notes"
                        value={newContact.notes}
                        onChange={(e) => setNewContact({ ...newContact, notes: e.target.value })}
                        className="bg-gray-700 border-gray-600 text-white"
                        placeholder="Additional notes..."
                        rows={3}
                      />
                    </div>
                    <Button 
                      onClick={handleAddContact}
                      disabled={addContactMutation.isPending}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                      Add Contact
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {user?.contacts?.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No contacts yet. Add your first contact!</p>
              ) : (
                user?.contacts?.map((contact: Contact) => (
                  <div key={contact.id} className="p-3 bg-gray-700/50 rounded-lg">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <User className="h-5 w-5 text-gray-400 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-white font-medium truncate">{contact.name}</p>
                          <p className="text-sm text-gray-400 truncate">{contact.email}</p>
                          <Badge variant="outline" className="text-blue-400 border-blue-500 text-xs mt-1 inline-block">
                            {contact.category}
                          </Badge>
                          {contact.notes && (
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{contact.notes}</p>
                          )}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-green-500 text-green-400 hover:bg-green-500/10 whitespace-nowrap self-start sm:self-center"
                        onClick={() => {
                          setNewEmail({ ...newEmail, contactId: contact.id });
                          setIsEmailDialogOpen(true);
                        }}
                      >
                        <Send className="h-3 w-3 mr-1" />
                        Schedule Email
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Scheduled Emails Section */}
        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white">Scheduled Emails</CardTitle>
                <CardDescription>View and manage your scheduled emails</CardDescription>
              </div>
              <Dialog open={isEmailDialogOpen} onOpenChange={setIsEmailDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-green-600 hover:bg-green-700">
                    <Mail className="h-4 w-4 mr-2" />
                    Schedule Email
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-gray-800 border-gray-700 max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-white">Schedule New Email</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="contact" className="text-gray-300">Contact *</Label>
                      <Select value={newEmail.contactId} onValueChange={(value) => setNewEmail({ ...newEmail, contactId: value })}>
                        <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                          <SelectValue placeholder="Select contact" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-700 border-gray-600">
                          {user?.contacts?.map((contact: Contact) => (
                            <SelectItem key={contact.id} value={contact.id}>
                              {contact.name} ({contact.email})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="subject" className="text-gray-300">Subject *</Label>
                      <Input
                        id="subject"
                        value={newEmail.subject}
                        onChange={(e) => setNewEmail({ ...newEmail, subject: e.target.value })}
                        className="bg-gray-700 border-gray-600 text-white"
                        placeholder="Email subject"
                      />
                    </div>
                    <div>
                      <Label htmlFor="content" className="text-gray-300">Content *</Label>
                      <Textarea
                        id="content"
                        value={newEmail.content}
                        onChange={(e) => setNewEmail({ ...newEmail, content: e.target.value })}
                        className="bg-gray-700 border-gray-600 text-white"
                        placeholder="Email content..."
                        rows={6}
                      />
                    </div>
                    <div>
                      <Label htmlFor="scheduledDate" className="text-gray-300">Scheduled Date & Time *</Label>
                      <Input
                        id="scheduledDate"
                        type="datetime-local"
                        value={newEmail.scheduledDate}
                        onChange={(e) => setNewEmail({ ...newEmail, scheduledDate: e.target.value })}
                        className="bg-gray-700 border-gray-600 text-white"
                      />
                    </div>
                    <Button 
                      onClick={handleScheduleEmail}
                      disabled={scheduleEmailMutation.isPending}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      Schedule Email
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {user?.scheduledEmails?.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No scheduled emails. Schedule your first email!</p>
              ) : (
                user?.scheduledEmails?.map((email: ScheduledEmail) => {
                  const contact = getContactByEmail(email.contactId);
                  return (
                    <div key={email.id} className="p-3 bg-gray-700/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(email.status)}
                          <span className="text-white font-medium">{email.subject}</span>
                        </div>
                        <Badge variant="outline" className={
                          email.status === 'sent' ? 'text-green-400 border-green-500' :
                          email.status === 'failed' ? 'text-red-400 border-red-500' :
                          'text-yellow-400 border-yellow-500'
                        }>
                          {email.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-400 mb-1">
                        To: {contact?.name} ({contact?.email})
                      </p>
                      <p className="text-sm text-gray-400">
                        Scheduled: {new Date(email.scheduledDate).toLocaleString()}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Assistant Integration Note */}
      <Card className="bg-blue-900/20 border-blue-500/30 mt-6">
        <CardHeader>
          <CardTitle className="text-blue-300 flex items-center">
            <Mail className="h-5 w-5 mr-2" />
            Smart Email System - How It Works
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-blue-200">
            {gmailStatus?.provider === 'sendgrid' ? (
              <>
                <p>
                  <strong>🔧 SendGrid Configured:</strong> API key is set up, but sender verification is required for real emails.
                </p>
                <p>
                  <strong>📋 Setup Steps:</strong> 
                  1. Verify your sender identity in SendGrid 
                  2. Add VERIFIED_SENDER_EMAIL to Secrets 
                  3. Emails will be sent for real!
                </p>
                <p>
                  <strong>🔗 SendGrid Setup:</strong> Visit <a href="https://sendgrid.com/docs/for-developers/sending-email/sender-identity/" target="_blank" rel="noopener noreferrer" className="text-blue-300 underline">SendGrid Sender Identity</a> to verify your email.
                </p>
              </>
            ) : (
              <>
                <p>
                  <strong>🔧 Simulation Mode:</strong> The system is running in test mode - perfect for development and demonstrations.
                </p>
                <p>
                  <strong>📝 Email Preview:</strong> All email content is logged to the console so you can see exactly what would be sent.
                </p>
              </>
            )}
            <p>
              <strong>🤖 AI Integration:</strong> Ask the AI assistant to schedule emails for you! Try saying:
            </p>
            <div className="space-y-2 text-sm text-blue-100 ml-4">
              <p className="bg-blue-800/30 p-2 rounded italic">
                "Schedule an email to my boss tomorrow at 9 AM asking for time off"
              </p>
              <p className="bg-blue-800/30 p-2 rounded italic">
                "Send my professor an email on Friday about the project deadline"
              </p>
              <p className="bg-blue-800/30 p-2 rounded italic">
                "Write and schedule an email to the intern about the meeting notes"
              </p>
            </div>

          </div>
        </CardContent>
      </Card>
    </div>
  );
}