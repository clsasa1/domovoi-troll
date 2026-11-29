import { StrictMode, useEffect, useMemo, useState } from 'react'
import {
  Bell,
  BellOff,
  CheckCheck,
  ChevronDown,
  Archive,
  FileText,
  Image,
  MapPin,
  MoreHorizontal,
  Paperclip,
  Pencil,
  Plus,
  UserPlus,
  Trash2,
  Search,
  Send,
  Smile,
  Settings,
  SlidersHorizontal,
  Users,
  LogOut,
  Moon,
  Bot,
  Sun,
  Volume2,
  X,
} from 'lucide-react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import { RESIDENT_PROFILES } from './data/residentProfiles'

type Message = {
  id: number
  author: string
  initials: string
  color: string
  text: string
  time: string
  mine?: boolean
  reactions?: string
  attachment?: boolean
  replyTo?: { author: string; text: string }
}

const avatarByName: Record<string, string> = Object.fromEntries(
  RESIDENT_PROFILES.filter((resident) => resident.avatar).map((resident) => [resident.name, resident.avatar!]),
)

type ActionResponse = {
  actorId: string
  actorName: string
  messageText: string
  tensionDelta: number
  suspicionDelta: number
  recommendedDelayMs: number
}

type MenuName = 'main' | 'join' | 'settings' | 'header' | 'profile' | 'attachment' | null

const residents = RESIDENT_PROFILES.map((resident, index) => ({
  ...resident,
  role: `${resident.role} · ${resident.apartment}`,
  status: index % 4 === 0 ? 'в сети' : resident.online,
}))

const initialChats = [
  { id: 'north', title: 'ЖК “Северные Высоты” корп. 2', preview: 'Марина: Передам управляющей...', time: '10:55', unread: 3, color: 'blue', image: 'assets/chats/north-heights.png' },
  { id: 'sunny', title: 'ЖК “Солнечный берег”', preview: 'Илья: Лифт опять не работает', time: '09:42', unread: 7, color: 'amber', image: 'assets/chats/sunny-coast.png' },
  { id: 'parking', title: 'Парковка · Северные Высоты', preview: 'Наталья: Кто занял гостевое место?', time: 'Вчера', unread: 0, color: 'teal', image: 'assets/chats/parking.png' },
]

const chatLogoById: Record<string, string> = {
  north: 'assets/chats/north-heights.png',
  sunny: 'assets/chats/sunny-coast.png',
  parking: 'assets/chats/parking.png',
}

const initialMessages: Message[] = [
  { id: 1, author: 'Марина Петрова', initials: 'МП', color: 'rose', text: 'Доброе утро, соседи! Напоминаю: сегодня с 11:00 будут проверять пожарную сигнализацию.', time: '10:42' },
  { id: 2, author: 'Илья Кузнецов', initials: 'ИК', color: 'blue', text: 'А лифт при этом отключат? У меня доставка как раз на это время.', time: '10:44' },
  { id: 3, author: 'Марина Петрова', initials: 'МП', color: 'rose', text: 'Нет, лифт будет работать. Только попросят не пугаться громких сигналов 🙂', time: '10:45' },
  { id: 4, author: 'Ольга Соколова', initials: 'ОС', color: 'violet', text: 'А кто-нибудь знает, почему второй день пахнет краской на 8 этаже? Ремонт вроде бы закончили.', time: '10:48' },
  { id: 5, author: 'Алексей Морозов', initials: 'АМ', color: 'amber', text: 'Это мои рабочие, прошу прощения! Завершают мелочи в санузле, завтра уже точно закончим.', time: '10:51', attachment: true },
  { id: 6, author: 'Вы', initials: 'ВЫ', color: 'green', text: 'Главное, чтобы вентиляцию после ремонта проверили. Вчера вечером снова тянуло запахом в квартиру.', time: '10:53', mine: true },
  { id: 7, author: 'Марина Петрова', initials: 'МП', color: 'rose', text: 'Записала. Передам управляющей компании, пусть посмотрят вентиляционный канал.', time: '10:55', reactions: '👍 3' },
]

const chatMessages: Record<string, Message[]> = {
  north: initialMessages,
  sunny: [
    { id: 101, author: 'Илья Кузнецов', initials: 'ИК', color: 'blue', text: 'Лифт опять встал между этажами. Кто-нибудь уже написал в УК?', time: '09:35' },
    { id: 102, author: 'Наталья Белова', initials: 'НБ', color: 'teal', text: 'Я оставила заявку, обещали прислать мастера до обеда.', time: '09:42', reactions: '😬 2' },
    { id: 103, author: 'Вы', initials: 'ВЫ', color: 'green', text: 'Главное, чтобы не как в прошлый раз — три дня ждали.', time: '09:45', mine: true },
  ],
  parking: [
    { id: 201, author: 'Наталья Белова', initials: 'НБ', color: 'teal', text: 'Соседи, кто поставил серую Киа на гостевое место у третьего подъезда? Стоит с самого утра.', time: '18:21' },
    { id: 202, author: 'Сергей Ремонт', initials: 'СР', color: 'amber', text: 'Номер 417? Это ко мне приехали рабочие, на полчаса максимум оставил.', time: '18:23' },
    { id: 203, author: 'Наталья Белова', initials: 'НБ', color: 'teal', text: 'На полчаса — это до 11:00, Сергей. Сейчас уже вечер. Там вообще-то разгрузка для скорой нужна.', time: '18:24' },
    { id: 204, author: 'Сергей Ремонт', initials: 'СР', color: 'amber', text: 'Не надо драму разводить. Машина никому не мешает, проезд свободный.', time: '18:26' },
    { id: 205, author: 'Марина Петрова', initials: 'МП', color: 'rose', text: 'Коллеги, место гостевое, не личное. Сергей, пожалуйста, переставьте машину до 19:00.', time: '18:28' },
    { id: 206, author: 'Наталья Белова', initials: 'НБ', color: 'teal', text: 'Я фото приложила в общий чат. Если до семи не уберут, отправлю председателю и в УК.', time: '18:29' },
    { id: 207, author: 'Сергей Ремонт', initials: 'СР', color: 'amber', text: 'Фотографировать чужие машины без разрешения тоже не очень законно вообще-то.', time: '18:31' },
    { id: 208, author: 'Вы', initials: 'ВЫ', color: 'green', text: 'А если поставить рядом табличку «место для очень важных рабочих», эвакуатор не заберёт?', time: '18:33', mine: true, reactions: '😂 4' },
    { id: 209, author: 'Марина Петрова', initials: 'МП', color: 'rose', text: 'Без провокаций, пожалуйста. Сергей, ждём фото, что место освобождено.', time: '18:35' },
    { id: 210, author: 'Сергей Ремонт', initials: 'СР', color: 'amber', text: 'Ладно, переставляю. Но табличку про важных рабочих я бы оставил, смешно же.', time: '18:37' },
  ],
}

const popularEmojis = ['🙂', '😂', '👍', '❤️', '🔥', '😡', '😢', '🤔', '👏', '👀']
const messageReactions = ['👍', '😂', '❤️', '🔥', '😡', '🤔']
const STORAGE_KEY = 'domovoi-chat-state-v1'
const ACCOUNT_STORAGE_KEY = 'domovoi-account-v1'

const accounts = [
  { id: 'account-1', name: 'Александр Зайцев', subtitle: 'квартира 48 · основной аккаунт', initials: 'АЗ', color: 'blue', avatar: 'assets/avatars/ilya-city.png', lastSeen: 'сейчас' },
  { id: 'account-2', name: 'Екатерина Орлова', subtitle: 'квартира 72 · соседка', initials: 'ЕО', color: 'rose', avatar: 'assets/avatars/grandma.jpg', lastSeen: 'вчера в 21:40' },
  { id: 'account-3', name: 'Максим Воронцов', subtitle: 'квартира 31 · новый профиль', initials: 'МВ', color: 'violet', avatar: 'assets/avatars/admin.jpg', lastSeen: 'никогда' },
]

type PersistedChatState = {
  chats: typeof initialChats
  messagesByChat: Record<string, Message[]>
}

function loadPersistedChatState(): PersistedChatState {
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) return { chats: initialChats, messagesByChat: chatMessages }
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedChatState>
    if (!Array.isArray(parsed.chats) || !parsed.messagesByChat || typeof parsed.messagesByChat !== 'object') {
      return { chats: initialChats, messagesByChat: chatMessages }
    }
    return {
      chats: parsed.chats.map((chat) => ({ ...chat, unread: 0, image: chatLogoById[chat.id] ?? chat.image })),
      messagesByChat: parsed.messagesByChat,
    } as PersistedChatState
  } catch {
    return { chats: initialChats, messagesByChat: chatMessages }
  }
}

function Avatar({ initials, color, online = false, large = false, image, system = false }: { initials: string; color: string; online?: boolean; large?: boolean; image?: string; system?: boolean }) {
  return <span className={`avatar avatar-${color} ${large ? 'avatar-large' : ''} ${image ? 'avatar-photo' : ''} ${system ? 'avatar-system' : ''}`}>{system ? <Bot size={16} /> : <>{initials}{image && <img src={image} alt="" onError={(event) => { event.currentTarget.style.display = 'none' }} />}</>}{online && <i className="online-dot" />}</span>
}

function messageAvatar(message: Message): string | undefined {
  return Object.entries(avatarByName).find(([name]) => message.author.includes(name))?.[1]
}

function LoginScreen({ theme, onThemeChange, onLogin }: { theme: 'dark' | 'light'; onThemeChange: () => void; onLogin: (accountId: string) => void }) {
  return <main className={`login-shell theme-${theme}`}>
    <section className="login-card">
      <div className="login-brand"><div className="brand-mark"><img src="assets/branding/vk-game-logo-64.webp" width={30} height={30} alt="Логотип Домовой Тролль" /></div><strong>VK Мессенджер</strong></div>
      <div className="login-heading"><h1>Кто сегодня в чате?</h1><p>Выберите игровой аккаунт, чтобы войти в домовом чате</p></div>
      <div className="account-list">{accounts.map((account) => <button className="account-option" key={account.id} onClick={() => onLogin(account.id)}><Avatar initials={account.initials} color={account.color} large /><span><strong>{account.name}</strong><small>{account.subtitle}</small><em>Последний вход: {account.lastSeen}</em></span><span className="account-arrow">›</span></button>)}</div>
      <button className="create-account" onClick={() => onLogin(`account-${Date.now()}`)}><span>＋</span> Создать новый аккаунт</button>
      <button className="login-theme" onClick={onThemeChange}>{theme === 'dark' ? '☀ Светлая тема' : '☾ Тёмная тема'}</button>
      <small className="login-disclaimer">Это игровое пространство. Аккаунты вымышленные и хранятся только в этом браузере.</small>
    </section>
  </main>
}

function NarrowNotice({ theme, onContinue }: { theme: 'dark' | 'light'; onContinue: () => void }) {
  return <main className={`login-shell theme-${theme}`}>
    <section className="login-card narrow-notice" role="dialog" aria-labelledby="narrow-notice-title">
      <div className="login-heading"><h1 id="narrow-notice-title">Лучше открыть на компьютере</h1><p>Чат пока рассчитан на широкий экран. На телефоне его придётся листать вбок.</p></div>
      <button className="create-account" onClick={onContinue}>Всё равно продолжить</button>
    </section>
  </main>
}

const wait = (milliseconds: number) => new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds))

function App() {
  const [persistedState] = useState(loadPersistedChatState)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const savedTheme = window.localStorage.getItem('domovoi-theme')
    return savedTheme === 'light' ? 'light' : 'dark'
  })
  const [accountId, setAccountId] = useState(() => window.localStorage.getItem(ACCOUNT_STORAGE_KEY))
  const [messagesByChat, setMessagesByChat] = useState(persistedState.messagesByChat)
  const [draft, setDraft] = useState('')
  const [search, setSearch] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [chats, setChats] = useState(persistedState.chats)
  const [selectedChatId, setSelectedChatId] = useState('north')
  const [typingActor, setTypingActor] = useState<string>()
  const [metrics, setMetrics] = useState({ tension: 0, suspicion: 0 })
  const [gameOver, setGameOver] = useState<string>()
  const [openMenu, setOpenMenu] = useState<MenuName>(null)
  const [replyTo, setReplyTo] = useState<Message>()
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [conversationQuery, setConversationQuery] = useState('')
  const [toast, setToast] = useState('')
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [reactionMessageId, setReactionMessageId] = useState<number>()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [gameOptions, setGameOptions] = useState({ drama: true, autoNoise: true, hardMode: false })
  const selectedChat = chats.find((chat) => chat.id === selectedChatId) ?? chats[0]
  const messages = messagesByChat[selectedChatId] ?? []

  const selectChat = (chatId: string) => {
    setSelectedChatId(chatId)
    setChats((current) => current.map((chat) => chat.id === chatId ? { ...chat, unread: 0 } : chat))
  }

  const leaveChat = (chatId: string) => {
    const remaining = chats.filter((chat) => chat.id !== chatId)
    if (remaining.length === 0) {
      notify('Нельзя выйти из последнего чата')
      return
    }
    setChats(remaining)
    setMessagesByChat((current) => {
      const next = { ...current }
      delete next[chatId]
      return next
    })
    if (selectedChatId === chatId) setSelectedChatId(remaining[0].id)
    setOpenMenu(null)
    notify('Вы вышли из чата')
  }

  const visibleChats = useMemo(
    () => chats.filter((chat) => `${chat.title} ${chat.preview}`.toLowerCase().includes(search.toLowerCase())),
    [chats, search],
  )
  const visibleMessages = useMemo(
    () => messages.filter((message) => message.text.toLowerCase().includes(conversationQuery.toLowerCase())),
    [conversationQuery, messages],
  )

  useEffect(() => {
    window.localStorage.setItem('domovoi-theme', theme)
  }, [theme])

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ chats, messagesByChat }))
  }, [chats, messagesByChat])

  useEffect(() => {
    setChats((current) => {
      const selected = current.find((chat) => chat.id === selectedChatId)
      if (!selected || selected.unread === 0) return current
      return current.map((chat) => chat.id === selectedChatId ? { ...chat, unread: 0 } : chat)
    })
  }, [selectedChatId])

  const notify = (text: string) => {
    setToast(text)
    window.setTimeout(() => setToast(''), 2200)
  }

  const [isNarrow, setIsNarrow] = useState(() => window.innerWidth < 1024)
  const [narrowAccepted, setNarrowAccepted] = useState(() => window.sessionStorage.getItem('domovoi-narrow-ok') === '1')
  useEffect(() => {
    const onResize = () => setIsNarrow(window.innerWidth < 1024)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const currentAccount = accounts.find((account) => account.id === accountId) ?? (accountId ? { id: accountId, name: 'Новый игрок', subtitle: 'новый игровой аккаунт', initials: 'Н', color: 'green', avatar: undefined, lastSeen: 'сейчас' } : undefined)
  if (!currentAccount) {
    return <LoginScreen theme={theme} onThemeChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')} onLogin={(id) => { setAccountId(id); window.localStorage.setItem(ACCOUNT_STORAGE_KEY, id) }} />
  }

  if (isNarrow && !narrowAccepted) {
    return <NarrowNotice theme={theme} onContinue={() => { setNarrowAccepted(true); window.sessionStorage.setItem('domovoi-narrow-ok', '1') }} />
  }

  const sendMessage = async () => {
    const text = draft.trim()
    const chatId = selectedChatId
    if (!text || gameOver) return
    const reply = replyTo
    setMessagesByChat((current) => ({ ...current, [selectedChatId]: [...(current[selectedChatId] ?? []), { id: Date.now(), author: 'Вы', initials: 'ВЫ', color: 'green', text, time: 'сейчас', mine: true, replyTo: reply ? { author: reply.author, text: reply.text } : undefined }] }))
    setDraft('')
    setReplyTo(undefined)
    try {
      const controller = new AbortController()
      const timeoutId = window.setTimeout(() => controller.abort(), 20_000)
      const response = await fetch('/domovoi/api/chat/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          recentMessages: messages.slice(-15).map((message) => ({
            id: String(message.id),
            author: message.author,
            text: message.text,
          })),
          currentTension: metrics.tension,
          currentSuspicion: metrics.suspicion,
          lastPlayerMessage: text,
          replyToMessageId: reply ? String(reply.id) : null,
        }),
      }).finally(() => window.clearTimeout(timeoutId))
      if (!response.ok) throw new Error('Game API request failed')
      const result = await response.json() as ActionResponse
      setMetrics((current) => ({
        tension: Math.max(0, Math.min(100, current.tension + result.tensionDelta)),
        suspicion: Math.max(0, Math.min(100, current.suspicion + result.suspicionDelta)),
      }))
      setTypingActor(result.actorName)
      await wait(Math.max(4000, Math.min(12_000, result.recommendedDelayMs)))
      setTypingActor(undefined)
      setMessagesByChat((current) => ({ ...current, [chatId]: [...(current[chatId] ?? []), { id: Date.now() + Math.random(), author: result.actorName, initials: result.actorName.slice(0, 2).toUpperCase(), color: 'blue', text: result.messageText, time: 'сейчас' }] }))
    } catch {
      setTypingActor(undefined)
      notify('Сервер не ответил. Попробуйте ещё раз.')
    }
  }

  return (
    <main className={`app-shell theme-${theme}`}>
      <aside className="sidebar">
        <header className="sidebar-header">
          <div className="brand">
            <button className={`menu-button ${openMenu === 'main' ? 'selected' : ''}`} aria-label="Открыть меню" aria-expanded={openMenu === 'main'} onClick={() => setOpenMenu(openMenu === 'main' ? null : 'main')}><span /><span /><span /></button>
            <div className="brand-mark"><img src="assets/branding/vk-game-logo-64.webp" width={30} height={30} alt="Логотип Домовой Тролль" /></div>
            <span>VK Мессенджер</span>
            {openMenu === 'main' && <div className="context-menu main-menu">
              <div className="main-menu-account"><Avatar initials={currentAccount.initials} color={currentAccount.color} image={currentAccount.avatar} /><span><strong>{currentAccount.name}</strong><small>{currentAccount.subtitle}</small></span></div>
              <button onClick={() => { notify('Профиль игрока открыт'); setOpenMenu(null) }}><Users size={16} /> Мой профиль</button>
              <button onClick={() => { setSettingsOpen(true); setOpenMenu(null) }}><Settings size={16} /> Настройки игры</button>
              <button onClick={() => { setTheme(theme === 'dark' ? 'light' : 'dark'); setOpenMenu(null) }}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</button>
              <button onClick={() => { setAccountId(null); window.localStorage.removeItem(ACCOUNT_STORAGE_KEY); setOpenMenu(null) }}><LogOut size={16} /> Сменить аккаунт</button>
            </div>}
          </div>
          <div className="header-actions">
            <button className="icon-button" aria-label="Переключить тему" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className={`icon-button ${settingsOpen ? 'selected' : ''}`} aria-label="Настройки игры" onClick={() => setSettingsOpen(true)}><Settings size={18} /></button>
          </div>
        </header>
        <div className="search-box">
          <Search size={17} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск" aria-label="Поиск по чатам" />
          {search && <button onClick={() => setSearch('')} aria-label="Очистить поиск"><X size={15} /></button>}
        </div>
        <div className="network-status"><span className="network-dot" /> Tension {metrics.tension} · Suspicion {metrics.suspicion}</div>
        <div className="sidebar-section-title">Чаты <button aria-label="Вступить в чат" aria-expanded={openMenu === 'join'} onClick={() => setOpenMenu(openMenu === 'join' ? null : 'join')}><Plus size={16} /></button>
          {openMenu === 'join' && <div className="context-menu join-menu">
            <strong>Вступить в чат</strong>
            <button onClick={() => {
              const newChat = { id: `river-${Date.now()}`, title: 'ЖК “Речной квартал”', preview: 'Новый чат · Добро пожаловать', time: 'сейчас', unread: 0, color: 'teal', image: 'assets/chats/river-quarter.png' }
              const existing = chats.find((chat) => chat.title === newChat.title)
              if (existing) {
                setSelectedChatId(existing.id)
                notify('Вы уже состоите в «Речном квартале»')
              } else {
                setChats((current) => [...current, newChat])
                setSelectedChatId(newChat.id)
                notify('Вы вступили в «Речной квартал»')
              }
              setOpenMenu(null)
            }}><UserPlus size={16} /> ЖК «Речной квартал»</button>
            <button onClick={() => { setOpenMenu(null); notify('Других доступных чатов пока нет') }}><Plus size={16} /> Найти другой чат</button>
          </div>}
        </div>
        <div className="chat-list">
          {visibleChats.map((chat) => (
            <button className={`chat-card ${selectedChatId === chat.id ? 'chat-card-active' : ''}`} key={chat.id} onClick={() => selectChat(chat.id)}>
              <div className={`building-avatar building-${chat.color} ${chat.image ? 'building-photo' : ''}`}>
                {chat.image ? <img src={chat.image} alt={`Логотип ${chat.title}`} onError={(event) => { event.currentTarget.style.display = 'none' }} /> : <><div className="building-roof" /><div className="building-windows">▪▪<br />▪▪</div></>}
              </div>
              <div className="chat-card-content">
                <div className="chat-card-title"><strong>{chat.title}</strong><time>{chat.time}</time></div>
                <div className="chat-card-preview"><span>{chat.preview}</span>{chat.unread > 0 && <b>{chat.unread}</b>}</div>
              </div>
            </button>
          ))}
        </div>
        <div className="sidebar-footer"><Avatar initials={currentAccount.initials} color={currentAccount.color} online large image={currentAccount.avatar} /><div><strong>{currentAccount.name}</strong><small><span className="network-dot" /> в сети</small></div><button className="icon-button" aria-label="Меню профиля" onClick={() => setOpenMenu(openMenu === 'profile' ? null : 'profile')}><MoreHorizontal size={19} /></button>
          {openMenu === 'profile' && <div className="context-menu profile-menu"><button onClick={() => notify('Профиль игрока открыт')}>Мой профиль</button><button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</button><button onClick={() => { setAccountId(null); window.localStorage.removeItem(ACCOUNT_STORAGE_KEY) }}><LogOut size={16} /> Выйти из аккаунта</button></div>}
        </div>
      </aside>

      <section className="conversation">
        <header className="conversation-header">
          <div className="conversation-title"><div className={`building-avatar small building-${selectedChat.color} ${selectedChat.image ? 'building-photo' : ''}`}>{selectedChat.image ? <img src={selectedChat.image} alt={`Логотип ${selectedChat.title}`} /> : <><div className="building-roof" /><div className="building-windows">▪▪<br />▪▪</div></>}</div><div><h1>{selectedChat.title}</h1><p><span className="online-text">●</span> 42 участника, 6 онлайн</p></div></div>
          <div className="header-actions"><button className={`icon-button ${infoOpen ? 'selected' : ''}`} aria-label="Участники чата" onClick={() => setInfoOpen(!infoOpen)}><Users size={19} /></button><button className={`icon-button ${isSearching ? 'selected' : ''}`} onClick={() => setIsSearching(!isSearching)} aria-label="Поиск по диалогу"><Search size={20} /></button><button className={`icon-button ${notificationsEnabled ? '' : 'selected'}`} aria-label="Уведомления" onClick={() => { setNotificationsEnabled(!notificationsEnabled); notify(notificationsEnabled ? 'Уведомления выключены' : 'Уведомления включены') }}>{notificationsEnabled ? <Bell size={20} /> : <BellOff size={20} />}</button><button className={`icon-button ${openMenu === 'header' ? 'selected' : ''}`} aria-label="Меню чата" onClick={() => setOpenMenu(openMenu === 'header' ? null : 'header')}><MoreHorizontal size={21} /></button>{openMenu === 'header' && <div className="context-menu header-menu"><strong>Меню чата</strong><button onClick={() => { setSettingsOpen(true); setOpenMenu(null) }}><Settings size={16} /> Настройки игры</button><button onClick={() => { setOpenMenu(null); notify('Чат добавлен в архив') }}><Archive size={16} /> Архивировать</button><button className="danger" onClick={() => leaveChat(selectedChatId)}><LogOut size={16} /> Выйти из чата</button><button className="danger" onClick={() => { setMessagesByChat((current) => ({ ...current, [selectedChatId]: [] })); setOpenMenu(null); notify('История чата очищена') }}><Trash2 size={16} /> Удалить историю</button></div>}</div>
        </header>
        {isSearching && <div className="conversation-search"><Search size={16} /><input autoFocus value={conversationQuery} onChange={(event) => setConversationQuery(event.target.value)} placeholder="Поиск в переписке" /><button onClick={() => { setIsSearching(false); setConversationQuery('') }} aria-label="Закрыть поиск"><X size={16} /></button></div>}
        <div className="messages-scroll">
          <div className="date-divider"><span>Сегодня</span></div>
          <div className="message-list">
            {visibleMessages.map((message, index) => (
              <div className={`message-row ${message.mine ? 'message-row-mine' : ''}`} key={message.id} onMouseLeave={() => setReactionMessageId(undefined)}>
                {!message.mine && <Avatar initials={message.initials} color={message.color} image={messageAvatar(message)} system={message.author === 'Система'} />}
                <div className="message-body">
                  {!message.mine && (index === 0 || visibleMessages[index - 1]?.author !== message.author) && <div className="message-author">{message.author}</div>}
                  {message.attachment && <div className="attachment-card"><div className="attachment-icon"><FileText size={20} /></div><div><strong>Акт выполненных работ</strong><small>PDF · 1,2 МБ</small></div><button onClick={() => notify('Действия файла открыты')} aria-label="Действия файла"><ChevronDown size={17} /></button></div>}
                  <div className="bubble-wrap">{message.replyTo && <div className="message-quote"><strong>{message.replyTo.author}</strong>{message.replyTo.text}</div>}<div className="bubble">{message.text}</div><button className="message-reply-trigger" onClick={() => setReplyTo(message)} aria-label={`Ответить ${message.author}`}>Ответить</button>{!message.mine && <button className="message-reaction-trigger" onClick={() => setReactionMessageId(reactionMessageId === message.id ? undefined : message.id)} aria-label="Поставить реакцию">☺</button>}{reactionMessageId === message.id && <div className="message-reaction-picker">{messageReactions.map((reaction) => <button key={reaction} onClick={() => { setMessagesByChat((current) => ({ ...current, [selectedChatId]: (current[selectedChatId] ?? []).map((item) => item.id === message.id ? { ...item, reactions: `${reaction} 1` } : item) })); setReactionMessageId(undefined) }} aria-label={`Поставить реакцию ${reaction}`}>{reaction}</button>)}</div>}</div>
                  <div className="message-meta">{message.time} {message.mine && <CheckCheck size={15} />} {message.reactions && <span className="reaction">{message.reactions}</span>}</div>
                </div>
              </div>
            ))}
          </div>
          {typingActor && <div className="typing"><Avatar initials={typingActor.slice(0, 2).toUpperCase()} color="violet" image={avatarByName[typingActor]} /><span>{typingActor} печатает</span><i /><i /><i /></div>}
        </div>
        <footer className="composer">
          {replyTo && <div className="reply-note"><span><strong>Ответ для {replyTo.author}</strong>{replyTo.text}</span><button onClick={() => setReplyTo(undefined)} aria-label="Отменить ответ"><X size={14} /></button></div>}
          <div className="composer-row"><button className="icon-button" aria-label="Прикрепить" onClick={() => setOpenMenu(openMenu === 'attachment' ? null : 'attachment')}><Paperclip size={21} /></button>{openMenu === 'attachment' && <div className="context-menu attachment-menu"><button onClick={() => notify('Выберите фотографию для отправки')}><Image size={16} /> Фото</button><button onClick={() => notify('Выберите файл для отправки')}><FileText size={16} /> Файл</button><button onClick={() => notify('Опрос создан')}><Plus size={16} /> Опрос</button></div>}<textarea disabled={Boolean(gameOver)} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage() } }} placeholder={gameOver ?? 'Написать сообщение...'} rows={1} /><button className={`icon-button ${emojiOpen ? 'selected' : ''}`} aria-label="Смайлики" onClick={() => setEmojiOpen(!emojiOpen)}><Smile size={21} /></button>{emojiOpen && <div className="emoji-picker">{popularEmojis.map((emoji) => <button key={emoji} onClick={() => { setDraft((current) => `${current}${current ? ' ' : ''}${emoji}`); setEmojiOpen(false) }} aria-label={`Добавить ${emoji}`}>{emoji}</button>)}</div>}<button className={`send-button ${draft.trim() ? 'send-button-active' : ''}`} onClick={() => void sendMessage()} aria-label="Отправить"><Send size={19} /></button></div>
          <div className="composer-tools"><span>Enter: отправить</span><div><button aria-label="Добавить фото" onClick={() => notify('Выберите фотографию для отправки')}><Image size={16} /></button><button aria-label="Добавить геолокацию" onClick={() => notify('Геолокация добавлена к сообщению')}><MapPin size={16} /></button><button aria-label="Голосовое сообщение" onClick={() => notify('Запись голосового сообщения началась')}><Volume2 size={16} /></button></div></div>
        </footer>
      </section>
      {infoOpen && <aside className="info-panel"><button className="info-close" onClick={() => setInfoOpen(false)} aria-label="Закрыть информацию"><X size={18} /></button><div className="info-building"><div className={`building-avatar building-${selectedChat.color} info-avatar ${selectedChat.image ? 'building-photo' : ''}`}>{selectedChat.image ? <img src={selectedChat.image} alt={`Логотип ${selectedChat.title}`} /> : <><div className="building-roof" /><div className="building-windows">▪▪<br />▪▪</div></>}</div><h2>{selectedChat.title}</h2><p>42 участника · 6 онлайн</p></div><div className="info-tabs"><button className="active">Участники</button><button>Медиа</button></div><div className="info-search"><Search size={15} /><input placeholder="Поиск жильца" /></div><div className="info-residents">{residents.map((resident) => <div className="info-resident" key={resident.name}><Avatar initials={resident.initials} color={resident.color} image={avatarByName[resident.name]} online={resident.role === 'в сети'} /><div><strong>{resident.name}</strong><small>{resident.role}</small></div></div>)}</div></aside>}
      {settingsOpen && <div className="modal-backdrop" role="presentation" onClick={() => setSettingsOpen(false)}><section className="game-settings" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(event) => event.stopPropagation()}><header><div><h2 id="settings-title">Настройки игры</h2><p>Управляйте правилами симуляции чата</p></div><button className="icon-button" onClick={() => setSettingsOpen(false)} aria-label="Закрыть настройки"><X size={20} /></button></header><label className="setting-row"><span><strong>Драматичный режим</strong><small>NPC чаще вступают в перепалки</small></span><input type="checkbox" checked={gameOptions.drama} onChange={(event) => setGameOptions({ ...gameOptions, drama: event.target.checked })} /></label><label className="setting-row"><span><strong>Фоновый шум</strong><small>Локальные реплики жильцов без вызова LLM</small></span><input type="checkbox" checked={gameOptions.autoNoise} onChange={(event) => setGameOptions({ ...gameOptions, autoNoise: event.target.checked })} /></label><label className="setting-row"><span><strong>Сложный режим</strong><small>Подозрительность растёт быстрее</small></span><input type="checkbox" checked={gameOptions.hardMode} onChange={(event) => setGameOptions({ ...gameOptions, hardMode: event.target.checked })} /></label><div className="settings-metrics"><div><span>Напряжение</span><b>{metrics.tension}</b></div><div><span>Подозрение</span><b>{metrics.suspicion}</b></div></div><button className="primary-button" onClick={() => { setSettingsOpen(false); notify('Настройки игры сохранены') }}>Сохранить</button></section></div>}
      {toast && <div className="toast">{toast}</div>}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
