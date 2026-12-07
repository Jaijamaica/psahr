import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bell, LayoutDashboard, LogOut, Settings, Users } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useHris } from "@/lib/hris/store";
import { fullName, formatDate } from "@/lib/hris/utils";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const nav = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Employees", url: "/employees", icon: Users },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

function pageTitle(path: string) {
  if (path === "/") return "Dashboard";
  if (path === "/employees/new") return "Add Employee";
  if (path.endsWith("/edit")) return "Edit Employee";
  if (path.startsWith("/employees/")) return "Employee Profile";
  if (path.startsWith("/employees")) return "Employees";
  if (path.startsWith("/settings")) return "Settings";
  return "";
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const data = useHris();
  const isActive = (url: string) => (url === "/" ? path === "/" : path.startsWith(url));
  const recent = data
    ? [...data.employees].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5)
    : [];
  const user = data?.settings.userName ?? "HR Officer";
  const userInitials = user.split(" ").map((p) => p[0] ?? "").join("").slice(0, 2).toUpperCase();

  const logout = async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error(error.message);
        return;
      }
    }
    localStorage.removeItem("mini-hris-session");
    toast.success("Signed out");
    await navigate({ to: "/login", replace: true });
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar collapsible="icon" className="print:hidden">
          <SidebarHeader>
            <div className="flex items-center gap-2 px-1 py-2">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">HR</div>
              <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <p className="truncate text-sm font-semibold">HRIS</p>
                <p className="truncate text-xs text-muted-foreground">{data?.settings.organization ?? "\u00a0"}</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {nav.map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                        <Link to={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur print:hidden">
            <SidebarTrigger />
            <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{pageTitle(path)}</h1>
            <Popover>
              <PopoverTrigger asChild>
                <button aria-label="Notifications" className="relative rounded-full p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground">
                  <Bell className="size-5" />
                  {recent.length > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary" />}
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0">
                <p className="border-b px-4 py-3 text-sm font-semibold">Recent record updates</p>
                <ul className="max-h-80 overflow-auto">
                  {recent.map((e) => (
                    <li key={e.id}>
                      <Link to="/employees/$id" params={{ id: e.id }} className="block px-4 py-2.5 text-sm hover:bg-accent">
                        <span className="font-medium">{fullName(e)}</span>
                        <span className="block text-xs text-muted-foreground">Updated {formatDate(e.updatedAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </PopoverContent>
            </Popover>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-accent" aria-label="Open account menu">
                  <Avatar className="size-9">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">{userInitials}</AvatarFallback>
                  </Avatar>
                  <div className="hidden text-left leading-tight sm:block">
                    <p className="text-sm font-medium">{user}</p>
                    <p className="text-xs text-muted-foreground">{data?.settings.userRole ?? ""}</p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5">
                  <p className="truncate text-sm font-medium">{user}</p>
                  <p className="truncate text-xs text-muted-foreground">{data?.settings.userRole ?? ""}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void logout()} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
