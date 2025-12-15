import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Mail, MessageSquare, Server } from "lucide-react";

export default function Messaging() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Messaging Configuration</h2>
        <p className="text-muted-foreground">Configure alert notifications via Email and SMS.</p>
      </div>

      <Tabs defaultValue="email" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="email">Email (SMTP)</TabsTrigger>
          <TabsTrigger value="sms">SMS / WhatsApp</TabsTrigger>
        </TabsList>
        
        <TabsContent value="email" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                <CardTitle>SMTP Settings</CardTitle>
              </div>
              <CardDescription>Configure outgoing email server for violation alerts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>SMTP Host</Label>
                  <Input placeholder="smtp.gmail.com" />
                </div>
                <div className="space-y-2">
                  <Label>Port</Label>
                  <Input placeholder="587" />
                </div>
                <div className="space-y-2">
                  <Label>Username</Label>
                  <Input placeholder="alerts@company.com" />
                </div>
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input type="password" placeholder="••••••••" />
                </div>
              </div>
              
              <div className="flex items-center space-x-2 pt-2">
                <Switch id="secure" />
                <Label htmlFor="secure">Use SSL/TLS</Label>
              </div>

              <div className="pt-4 border-t">
                 <h3 className="text-sm font-medium mb-2">Alert Recipients</h3>
                 <Textarea placeholder="Enter email addresses separated by commas..." className="min-h-[80px]" />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline">Test Connection</Button>
                <Button>Save Configuration</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sms" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                <CardTitle>SMS / WhatsApp Gateway</CardTitle>
              </div>
              <CardDescription>Configure Twilio or WhatsApp Business API for instant alerts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Provider</Label>
                <select className="w-full p-2 rounded-md border bg-background text-sm">
                  <option>Twilio</option>
                  <option>WhatsApp Business API</option>
                  <option>Custom Webhook</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>API Key / SID</Label>
                <Input type="password" value="ACbe42918..." />
              </div>

              <div className="space-y-2">
                <Label>Auth Token</Label>
                <Input type="password" value="••••••••••••••" />
              </div>

              <div className="space-y-2">
                <Label>Sender Number</Label>
                <Input placeholder="+1234567890" />
              </div>
              
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline">Send Test Message</Button>
                <Button>Save Configuration</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
