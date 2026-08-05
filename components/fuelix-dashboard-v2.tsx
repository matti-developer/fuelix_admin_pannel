'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Bell,
  Check,
  Fuel,
  Gift,
  Key,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  ShieldAlert,
  Siren,
  SlidersHorizontal,
  Store,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

type ApiResponse<T> = {
  success: boolean
  data?: T
  error?: string
}

type Admin = {
  id: string
  name: string
  email: string
  role: string
  avatar_initials: string
}

type Stats = {
  activeStations: number
  verifiedUsers: number
  priceReports: number
  activeRewards: number
  redemptionsTotal: number
  activeSosCount: number
}

type RecordItem = Record<string, any> & { id: string }

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'moderation', label: 'Price moderation', icon: SlidersHorizontal },
  { id: 'stations', label: 'Stations', icon: Store },
  { id: 'fraud', label: 'Anti-fraud', icon: ShieldAlert },
  { id: 'rewards', label: 'Rewards', icon: Gift },
  { id: 'sos', label: 'SOS dispatch', icon: Siren },
  { id: 'settings', label: 'Settings', icon: Key },
]

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init)
  const body = (await response.json()) as ApiResponse<T>
  if (!response.ok || !body.success) {
    throw new Error(body.error || `Request failed (${response.status})`)
  }
  return body.data as T
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
      {message}
    </div>
  )
}

function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5">
      <p className="text-sm font-semibold text-destructive">{message}</p>
      <Button className="mt-3" size="sm" variant="outline" onClick={retry}>
        <RefreshCw /> Retry
      </Button>
    </div>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Zap className="size-5" />
      </span>
      <div>
        <p className="font-extrabold tracking-tight">FUELIX ADMIN</p>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Firebase console
        </p>
      </div>
    </div>
  )
}

function Navigation({
  active,
  onChange,
}: {
  active: string
  onChange: (id: string) => void
}) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Main navigation">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            'flex h-10 items-center gap-3 rounded-md px-3 text-[13px] font-semibold transition-colors',
            active === item.id
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <item.icon className="size-4" />
          {item.label}
        </button>
      ))}
    </nav>
  )
}

function Sidebar({
  active,
  onChange,
  admin,
}: {
  active: string
  onChange: (id: string) => void
  admin: Admin | null
}) {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-sidebar px-4 py-5 lg:flex">
      <Brand />
      <div className="mt-9">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          Workspace
        </p>
        <Navigation active={active} onChange={onChange} />
      </div>
      <div className="mt-auto">
        <div className="rounded-lg border bg-card p-3 text-xs">
          <p className="flex items-center gap-2 font-semibold">
            <span className="size-2 rounded-full bg-emerald-500" />
            Firebase connected
          </p>
          <p className="mt-1 text-muted-foreground">Live persistent data</p>
        </div>
        <Separator className="my-4" />
        <div className="flex items-center gap-3">
          <Avatar className="size-9">
            <AvatarFallback>{admin?.avatar_initials || '—'}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{admin?.name || 'Admin'}</p>
            <p className="truncate text-xs text-muted-foreground">
              {admin?.role?.toUpperCase() || 'AUTHENTICATING'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}

function Header({
  active,
  onChange,
  admin,
  onEdit,
  onLogout,
}: {
  active: string
  onChange: (id: string) => void
  admin: Admin | null
  onEdit: () => void
  onLogout: () => void
}) {
  const now = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date())

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur md:px-6 lg:ml-64">
      <Sheet>
        <SheetTrigger render={<Button variant="outline" size="icon" className="lg:hidden" />}>
          <Menu />
        </SheetTrigger>
        <SheetContent side="left" className="w-72">
          <SheetHeader>
            <SheetTitle><Brand /></SheetTitle>
            <SheetDescription>Live Firebase operations console</SheetDescription>
          </SheetHeader>
          <div className="px-4">
            <Navigation active={active} onChange={onChange} />
          </div>
        </SheetContent>
      </Sheet>
      <p suppressHydrationWarning className="hidden text-xs font-semibold text-muted-foreground sm:block">{now}</p>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" size="icon"><Bell /></Button>
        <Button variant="outline" onClick={onEdit}>
          <User />
          <span className="hidden sm:inline">{admin?.name || 'Profile'}</span>
        </Button>
        <Button variant="ghost" size="icon" onClick={onLogout}><LogOut /></Button>
      </div>
    </header>
  )
}

function Overview() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setError('')
    setStats(null)
    api<Stats>('/api/stats').then(setStats).catch((error: Error) => setError(error.message))
  }, [])
  useEffect(load, [load])

  if (error) return <ErrorState message={error} retry={load} />
  if (!stats) return <Skeleton className="h-36 w-full" />

  const cards = [
    ['Active stations', stats.activeStations, Fuel],
    ['Registered users', stats.verifiedUsers, Users],
    ['Price reports', stats.priceReports, Activity],
    ['Redemptions', stats.redemptionsTotal, Gift],
    ['Active rewards', stats.activeRewards, Gift],
    ['Active SOS', stats.activeSosCount, Siren],
  ] as const

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map(([label, value, Icon]) => (
        <Card key={label}>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon />
            </span>
            <div>
              <p className="text-2xl font-bold">{value.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function Moderation() {
  const [items, setItems] = useState<RecordItem[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    setError('')
    api<RecordItem[]>('/api/moderation').then(setItems).catch((error: Error) => setError(error.message))
  }, [])
  useEffect(load, [load])

  const update = async (id: string, status: 'Approved' | 'Rejected') => {
    try {
      await api('/api/moderation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      load()
    } catch (error) {
      setError((error as Error).message)
    }
  }

  if (error) return <ErrorState message={error} retry={load} />
  if (!items) return <Skeleton className="h-72 w-full" />
  if (!items.length) return <EmptyState message="No price submissions are waiting in Firestore." />

  return (
    <Card>
      <CardHeader>
        <CardTitle>Price moderation queue</CardTitle>
        <CardDescription>Live records from price_submissions</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Reporter</TableHead><TableHead>Station</TableHead>
              <TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.user_name || item.userId}</TableCell>
                <TableCell>{item.station_name || item.stationId}<p className="text-xs text-muted-foreground">{item.fuel_type}</p></TableCell>
                <TableCell>{Number(item.price).toFixed(3)}</TableCell>
                <TableCell><Badge variant="secondary">{item.status}</Badge></TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => update(item.id, 'Rejected')}><X />Reject</Button>
                    <Button size="sm" onClick={() => update(item.id, 'Approved')}><Check />Approve</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

function Stations() {
  const [items, setItems] = useState<RecordItem[] | null>(null)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')

  const load = useCallback(() => {
    setError('')
    api<RecordItem[]>('/api/stations').then(setItems).catch((error: Error) => setError(error.message))
  }, [])
  useEffect(load, [load])

  const add = async () => {
    try {
      await api('/api/stations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, address, latitude, longitude }),
      })
      setName(''); setAddress(''); setLatitude(''); setLongitude('')
      load()
    } catch (error) {
      setError((error as Error).message)
    }
  }

  if (error) return <ErrorState message={error} retry={load} />
  if (!items) return <Skeleton className="h-72 w-full" />

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog>
          <DialogTrigger render={<Button />}><Plus />Add station</DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add station</DialogTitle><DialogDescription>Save a station to Firebase Realtime Database.</DialogDescription></DialogHeader>
            <div className="grid gap-3">
              <Input placeholder="Station name" value={name} onChange={(event) => setName(event.target.value)} />
              <Input placeholder="Address" value={address} onChange={(event) => setAddress(event.target.value)} />
              <Input type="number" placeholder="Latitude" value={latitude} onChange={(event) => setLatitude(event.target.value)} />
              <Input type="number" placeholder="Longitude" value={longitude} onChange={(event) => setLongitude(event.target.value)} />
            </div>
            <DialogFooter><Button disabled={!name || !address || !latitude || !longitude} onClick={add}>Create station</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {!items.length ? <EmptyState message="No stations exist in Firebase Realtime Database." /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((station) => {
            const prices = station.prices || {}
            const firstPrice = Object.entries(prices)[0]
            return (
              <Card key={station.id}>
                <CardHeader>
                  <CardTitle>{station.name || station.brand || station.id}</CardTitle>
                  <CardDescription>{station.address || 'Address unavailable'}</CardDescription>
                </CardHeader>
                <CardContent>
                  {firstPrice ? <p className="font-semibold">{firstPrice[0]}: {String(firstPrice[1])}</p> : <p className="text-sm text-muted-foreground">No current price</p>}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Fraud() {
  const [items, setItems] = useState<RecordItem[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    setError('')
    api<RecordItem[]>('/api/fraud').then(setItems).catch((error: Error) => setError(error.message))
  }, [])
  useEffect(load, [load])

  const update = async (id: string, status: 'banned' | 'whitelisted') => {
    try {
      await api('/api/fraud', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      load()
    } catch (error) {
      setError((error as Error).message)
    }
  }

  if (error) return <ErrorState message={error} retry={load} />
  if (!items) return <Skeleton className="h-72 w-full" />
  if (!items.length) return <EmptyState message="No users currently match the low-trust query." />

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.id}>
          <CardContent className="flex flex-col gap-4 p-4 md:flex-row md:items-center">
            <AlertTriangle className="text-destructive" />
            <div className="flex-1">
              <p className="font-semibold">{item.name || item.email || item.id}</p>
              <p className="text-sm text-muted-foreground">Trust score: {item.trustScore ?? 'Unavailable'} · {item.riskSignal || 'Low trust score'}</p>
            </div>
            <Badge variant="outline">{item.status || 'review'}</Badge>
            <Button size="sm" variant="outline" onClick={() => update(item.id, 'whitelisted')}>Whitelist</Button>
            <Button size="sm" variant="destructive" onClick={() => update(item.id, 'banned')}>Ban</Button>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function Rewards() {
  const [items, setItems] = useState<RecordItem[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    setError('')
    api<RecordItem[]>('/api/redemptions').then(setItems).catch((error: Error) => setError(error.message))
  }, [])
  useEffect(load, [load])

  const fulfill = async (id: string) => {
    try {
      await api('/api/redemptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      load()
    } catch (error) {
      setError((error as Error).message)
    }
  }

  if (error) return <ErrorState message={error} retry={load} />
  if (!items) return <Skeleton className="h-72 w-full" />
  if (!items.length) return <EmptyState message="No redemption records exist in Firestore." />

  return (
    <Card>
      <CardHeader><CardTitle>Redemption queue</CardTitle><CardDescription>Live Tango redemption records</CardDescription></CardHeader>
      <CardContent className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4 border-b py-3 last:border-0">
            <div><p className="font-medium">{item.recipientEmail || item.userId}</p><p className="text-xs text-muted-foreground">{item.rewardId} · {item.status}</p></div>
            <Button size="sm" disabled={item.status === 'completed'} onClick={() => fulfill(item.id)}>Mark completed</Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function Sos() {
  const [items, setItems] = useState<RecordItem[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    setError('')
    api<RecordItem[]>('/api/sos').then(setItems).catch((error: Error) => setError(error.message))
  }, [])
  useEffect(load, [load])

  const update = async (id: string, status: 'Dispatched' | 'Resolved') => {
    try {
      await api('/api/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      load()
    } catch (error) {
      setError((error as Error).message)
    }
  }

  if (error) return <ErrorState message={error} retry={load} />
  if (!items) return <Skeleton className="h-72 w-full" />
  if (!items.length) return <EmptyState message="No SOS alerts exist in Firestore." />

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {items.map((item) => (
        <Card key={item.id}>
          <CardHeader>
            <div className="flex justify-between gap-3">
              <div><CardTitle>{item.userName || item.userId || item.id}</CardTitle><CardDescription>{item.fuelType || item.issue || 'Roadside assistance'}</CardDescription></div>
              <Badge variant={item.isActive ? 'destructive' : 'outline'}>{item.status || (item.isActive ? 'Active' : 'Closed')}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{item.phone || 'No phone provided'}</p>
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="outline" onClick={() => update(item.id, 'Resolved')}><Check />Resolve</Button>
              <Button size="sm" onClick={() => update(item.id, 'Dispatched')}><Zap />Dispatch</Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function Settings() {
  const [settings, setSettings] = useState<Record<string, any> | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const load = useCallback(() => {
    setError('')
    api<Record<string, any> | null>('/api/settings').then((data) => setSettings(data || {})).catch((error: Error) => setError(error.message))
  }, [])
  useEffect(load, [load])

  const save = async () => {
    try {
      const result = await api<Record<string, any>>('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      setSettings(result)
      setMessage('Settings saved to Firestore.')
    } catch (error) {
      setError((error as Error).message)
    }
  }

  if (error) return <ErrorState message={error} retry={load} />
  if (!settings) return <Skeleton className="h-72 w-full" />

  return (
    <Card>
      <CardHeader><CardTitle>Workspace settings</CardTitle><CardDescription>Stored in workspace_settings/default</CardDescription></CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        {[
          ['org_name', 'Organization name'],
          ['support_email', 'Support email'],
          ['timezone', 'Timezone'],
          ['currency', 'Currency'],
        ].map(([key, label]) => (
          <label key={key} className="text-xs font-semibold text-muted-foreground">
            {label}
            <Input className="mt-1" value={settings[key] || ''} onChange={(event) => setSettings({ ...settings, [key]: event.target.value })} />
          </label>
        ))}
        <div className="md:col-span-2">
          <Button onClick={save}>Save settings</Button>
          {message && <span className="ml-3 text-xs font-semibold text-emerald-600">{message}</span>}
        </div>
      </CardContent>
    </Card>
  )
}

export function FuelixDashboardV2() {
  const [active, setActive] = useState('overview')
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [profileMessage, setProfileMessage] = useState('')

  useEffect(() => {
    api<Admin>('/api/auth/me')
      .then((profile) => {
        setAdmin(profile)
        setName(profile.name)
        setEmail(profile.email)
      })
      .catch(() => { window.location.href = '/login' })
  }, [])

  const saveProfile = async () => {
    try {
      const profile = await api<Admin>('/api/admin/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, newPassword: password || undefined }),
      })
      setAdmin(profile)
      setPassword('')
      setProfileMessage('Profile saved to Firestore.')
    } catch (error) {
      setProfileMessage((error as Error).message)
    }
  }

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/login'
  }

  const page = {
    overview: <Overview />,
    moderation: <Moderation />,
    stations: <Stations />,
    fraud: <Fraud />,
    rewards: <Rewards />,
    sos: <Sos />,
    settings: <Settings />,
  }[active]

  const label = navItems.find((item) => item.id === active)?.label || 'Dashboard'

  return (
    <div className="min-h-screen bg-background">
      <Sidebar active={active} onChange={setActive} admin={admin} />
      <Header active={active} onChange={setActive} admin={admin} onEdit={() => setProfileOpen(true)} onLogout={logout} />
      <main className="px-4 py-6 md:px-6 lg:ml-64 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-6">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
              <span className="size-1.5 rounded-full bg-primary" />Live operations
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">{label}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Dynamic data from the Fuelix Firebase project.</p>
          </div>
          {page}
        </div>
      </main>

      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit admin profile</DialogTitle><DialogDescription>Changes persist in Firestore.</DialogDescription></DialogHeader>
          <div className="grid gap-3">
            <Input placeholder="Full name" value={name} onChange={(event) => setName(event.target.value)} />
            <Input type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
            <Input type="password" placeholder="New password (optional)" value={password} onChange={(event) => setPassword(event.target.value)} />
            {profileMessage && <p className="text-xs font-semibold">{profileMessage}</p>}
          </div>
          <DialogFooter><Button onClick={saveProfile}>Save profile</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
