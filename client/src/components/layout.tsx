import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Activity, 
  ShieldAlert, 
  MessageSquare, 
  Settings, 
  Menu,
  Bell,
  User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { usePlant } from "@/lib/plant-context";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { selectedPlant, setSelectedPlant } = usePlant();

  const navItems = [
    { href: "/", label: "Live View", icon: LayoutDashboard },
    { href: "/analysis", label: "Analysis", icon: Activity },
    { href: "/access", label: "Access", icon: ShieldAlert },
    { href: "/messaging", label: "Message", icon: MessageSquare },
    { href: "/settings", label: "Setting", icon: Settings },
  ];

  const NavContent = ({ mobile = false }) => (
    <div className={cn("flex", mobile ? "flex-col space-y-2" : "items-center space-x-1")}>
      {navItems.map((item) => {
        const isActive = location === item.href;
        const Icon = item.icon;
        
        return (
          <Link key={item.href} href={item.href}>
            <a className={cn(
              "flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors",
              isActive 
                ? "bg-primary/10 text-primary" 
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              mobile && "w-full"
            )}>
              <Icon className="w-4 h-4 mr-2" />
              {item.label}
            </a>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/">
              <a className="flex items-center gap-2 font-bold text-xl tracking-tight">
                <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <span>Safety<span className="text-primary">AI</span></span>
              </a>
            </Link>
            
            <nav className="hidden md:block">
              <NavContent />
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full animate-pulse" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarImage src="https://github.com/shadcn.png" />
                    <AvatarFallback>AD</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuItem>Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="md:hidden">
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[240px] sm:w-[300px]">
                  <div className="mt-6">
                    <NavContent mobile />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 container mx-auto px-4 py-6 gap-6">
        {/* Sidebar - Plant Context / Hierarchy */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-24 space-y-6">
            <div className="bg-card rounded-lg border p-4 space-y-4">
              <div className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                Plant Status
              </div>
              <div className="space-y-1">
                <button 
                  onClick={() => setSelectedPlant('plant-a')}
                  className={cn(
                    "w-full flex items-center justify-between p-2 rounded transition-colors text-left",
                    selectedPlant === 'plant-a' 
                      ? "bg-accent/50 border-l-2 border-primary" 
                      : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className="text-sm font-medium">Plant A - Main</span>
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                </button>
                <button 
                  onClick={() => setSelectedPlant('plant-b')}
                  className={cn(
                    "w-full flex items-center justify-between p-2 rounded transition-colors text-left",
                    selectedPlant === 'plant-b' 
                      ? "bg-accent/50 border-l-2 border-primary" 
                      : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className="text-sm font-medium">Plant B - Assembly</span>
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                </button>
                <button 
                  onClick={() => setSelectedPlant('plant-c')}
                  className={cn(
                    "w-full flex items-center justify-between p-2 rounded transition-colors text-left",
                    selectedPlant === 'plant-c' 
                      ? "bg-accent/50 border-l-2 border-primary" 
                      : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className="text-sm font-medium">Plant C - Warehouse</span>
                  <span className="w-2 h-2 rounded-full bg-yellow-500" />
                </button>
              </div>
            </div>

            <div className="bg-card rounded-lg border p-4 space-y-4">
              <div className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                System Health
              </div>
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>AI Server</span>
                    <span className="text-green-500">Online</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 w-full" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Storage</span>
                    <span className="text-yellow-500">85%</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-500 w-[85%]" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Network</span>
                    <span className="text-green-500">1.2 Gbps</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 w-[40%]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
