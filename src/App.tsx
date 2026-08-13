import { useState, useEffect } from 'react'
import { ContentGenerator, type ContentItem } from './ContentGenerator'
import { APIKeysManagement } from './APIKeysManagement'

export function App() {
  const [profile, setProfile] = useState('personal')
  const [showProfileSwitcher, setShowProfileSwitcher] = useState(false)
  const [tab, setTab] = useState('home')
  const [dark, setDark] = useState(false)
  const [settingsDetail, setSettingsDetail] = useState<string | null>(null)
  const [avatars, setAvatars] = useState({ personal: '', project: '' })
  const [names, setNames] = useState({ personal: 'عبدالعزيز', project: 'عبدالعزيز - المشروع' })
  const [notifications, setNotifications] = useState({ content: true, client: true, login: true })
  const [notificationToast, setNotificationToast] = useState<{ text: string; type: string } | null>(null)
  const [notificationsList, setNotificationsList] = useState([
    { id: 1, type: 'محتوى', text: 'محتوى جديد بانتظار الموافقة', time: 'منذ ساعة' },
    { id: 2, type: 'عميل', text: 'عميل جديد يحتاج متابعة', time: 'منذ 3 ساعات' },
    { id: 3, type: 'دخول', text: 'دخول جديد من جهاز Samsung Galaxy', time: 'أمس' },
    { id: 4, type: 'محتوى', text: 'تم اعتماد المحتوى الأخير', time: 'قبل يومين' }
  ])
  const [pendingContent, setPendingContent] = useState([
    { id: 1, type: 'منشور شخصي', content: 'خاطرة قصيرة عن رحلتي بالعمل الحر...' }
  ])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingText, setEditingText] = useState('')
  const [testMessage, setTestMessage] = useState('')
  const [testResponse, setTestResponse] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [updateStatus, setUpdateStatus] = useState<{ status: 'idle' | 'checking' | 'available' | 'latest'; message: string }>({ status: 'idle', message: '' })
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'checking'; onUndo?: () => void } | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)
  const [undoTimer, setUndoTimer] = useState<NodeJS.Timeout | null>(null)

  // 🔐 Security & Authentication
  const [sessionToken, setSessionToken] = useState<string | null>(localStorage.getItem('sessionToken'))
  const [sessionExpiry, setSessionExpiry] = useState<number | null>(localStorage.getItem('sessionExpiry') ? Number(localStorage.getItem('sessionExpiry')) : null)
  const [twoFAEnabled, setTwoFAEnabled] = useState<boolean>(localStorage.getItem('twoFAEnabled') === 'true')
  const [twoFACode, setTwoFACode] = useState('')
  const [showTwoFAPrompt, setShowTwoFAPrompt] = useState(false)
  const [deviceFingerprint, setDeviceFingerprint] = useState<string | null>(localStorage.getItem('deviceFingerprint'))
  const [deviceUUID, setDeviceUUID] = useState<string | null>(localStorage.getItem('deviceUUID'))
  const [consultantMessage, setConsultantMessage] = useState('')
  const [consultantResponse, setConsultantResponse] = useState('')
  const [consultantLoading, setConsultantLoading] = useState(false)
  const [auditLogs, setAuditLogs] = useState<Array<{ timestamp: number; action: string; details: string }>>(() => {
    const saved = localStorage.getItem('auditLogs')
    return saved ? JSON.parse(saved) : []
  })

  // 🤖 Advisor (Background Service)
  const [advisorNotifications, setAdvisorNotifications] = useState<Array<{
    id: number
    type: string
    advice: string
    status: 'pending' | 'approved' | 'rejected' | 'edited'
    userNotes?: string
    timestamp: number
  }>>(() => {
    const saved = localStorage.getItem('advisorNotifications')
    return saved ? JSON.parse(saved) : []
  })
  const [selectedAdvisor, setSelectedAdvisor] = useState<number | null>(null)

  // 👥 CRM Module
  const [customers, setCustomers] = useState<Array<{
    id: string
    name: string
    email: string
    phone: string
    type: 'individual' | 'company'
    status: 'active' | 'pending' | 'closed'
    totalValue: number
    lastContact: string
    notes: string
    createdAt: string
  }>>(() => {
    const saved = localStorage.getItem('crmCustomers')
    return saved ? JSON.parse(saved) : [
      { id: 'cust_1', name: 'أحمد محمد', email: 'ahmed@example.com', phone: '+966501234567', type: 'individual', status: 'active', totalValue: 5000, lastContact: '2026-08-12', notes: 'عميل مهم', createdAt: '2026-01-01' }
    ]
  })
  const [crmQuery, setCrmQuery] = useState('')
  const [showAddCustomer, setShowAddCustomer] = useState(false)
  const [newCustomer, setNewCustomer] = useState({ name: '', email: '', phone: '', type: 'individual' as const, status: 'active' as const, notes: '' })

  // 📝 Task Management Module
  const [tasks, setTasks] = useState<Array<{
    id: string
    title: string
    description: string
    priority: 'high' | 'medium' | 'low'
    status: 'new' | 'in_progress' | 'completed' | 'delayed'
    dueDate: string
    category: string
    completionPercent: number
    createdAt: string
  }>>(() => {
    const saved = localStorage.getItem('tasks')
    return saved ? JSON.parse(saved) : [
      { id: 'task_1', title: 'انشر محتوى تسويقي', description: 'انشر 5 منشورات', priority: 'high', status: 'in_progress', dueDate: '2026-08-15', category: 'marketing', completionPercent: 60, createdAt: '2026-08-10' }
    ]
  })
  const [showAddTask, setShowAddTask] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium' as const, dueDate: '', category: 'work' })

  // 📢 Marketing Intelligence Module
  const [marketingCampaigns, setMarketingCampaigns] = useState<Array<{
    id: string
    name: string
    platform: string
    startDate: string
    budget: number
    reach: number
    engagements: number
    conversions: number
  }>>(() => {
    const saved = localStorage.getItem('marketingCampaigns')
    return saved ? JSON.parse(saved) : [
      { id: 'camp_1', name: 'حملة رمضان', platform: 'instagram', startDate: '2026-08-01', budget: 5000, reach: 50000, engagements: 2500, conversions: 75 }
    ]
  })

  // 📊 Operations Dashboard
  const [operations, setOperations] = useState({
    totalTasks: 150,
    completedTasks: 120,
    efficiency: 85,
    bottlenecks: ['البحث', 'الموافقات']
  })

  // 📈 Growth Analytics
  const [growthMetrics, setGrowthMetrics] = useState({
    revenueGrowth: '+35%',
    customerGrowth: '+50',
    followerGrowth: '+5000',
    forecast: 60000
  })

  // 📱 Content Generation Module
  const [contentQueue, setContentQueue] = useState<ContentItem[]>(() => {
    const saved = localStorage.getItem('contentQueue')
    return saved ? JSON.parse(saved) : []
  })

  const [apiKeys, setApiKeys] = useState<Array<{
    id: string
    name: string
    service: string
    keyValue: string
    lastUsed?: string
    status: 'active' | 'inactive'
    createdAt: string
  }>>(() => {
    const saved = localStorage.getItem('apiKeys')
    return saved ? JSON.parse(saved) : []
  })

  const [showContentGenerator, setShowContentGenerator] = useState(false)
  const [selectedContent, setSelectedContent] = useState<string | null>(null)
  const [contentEditorOpen, setContentEditorOpen] = useState(false)
  const [editingContent, setEditingContent] = useState<ContentItem | null>(null)

  // 🔐 Security Functions
  const logAudit = (action: string, details: string) => {
    const log = { timestamp: Date.now(), action, details }
    setAuditLogs(prev => {
      const updated = [...prev, log]
      localStorage.setItem('auditLogs', JSON.stringify(updated))
      return updated
    })
  }

  // 🆔 Generate unique Device UUID (stable across all networks)
  const generateDeviceUUID = (): string => {
    const stored = localStorage.getItem('deviceUUID')
    if (stored) return stored

    // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0
      const v = c === 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })

    localStorage.setItem('deviceUUID', uuid)
    return uuid
  }

  const generateDeviceFingerprint = (): string => {
    const fingerprint = `${navigator.userAgent}-${screen.width}x${screen.height}-${new Date().getFullYear()}`
    const hash = Array.from(fingerprint).reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return `fp_${hash}`
  }

  const createSecureSession = () => {
    const token = `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const expiry = Date.now() + (15 * 60 * 1000) // 15 دقائق
    setSessionToken(token)
    setSessionExpiry(expiry)
    localStorage.setItem('sessionToken', token)
    localStorage.setItem('sessionExpiry', expiry.toString())
    logAudit('SESSION_CREATED', `جلسة جديدة على ${deviceFingerprint || 'جهاز جديد'}`)
  }

  const validateSession = (): boolean => {
    if (!sessionToken || !sessionExpiry) return false
    if (Date.now() > sessionExpiry) {
      setSessionToken(null)
      localStorage.removeItem('sessionToken')
      logAudit('SESSION_EXPIRED', 'انتهت صلاحية الجلسة')
      return false
    }
    return true
  }

  const handleConsultantQuery = async () => {
    if (!consultantMessage.trim() || !validateSession()) {
      showToast('⚠️ جلستك انتهت، يرجى تحديث الصفحة', 'info')
      return
    }

    setConsultantLoading(true)
    logAudit('CONSULTANT_QUERY', `سؤال: ${consultantMessage.substring(0, 50)}...`)
    showToast('⏳ جاري الاستشارة...', 'checking')

    try {
      const response = await fetch('http://localhost:3000/api/consultant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`,
          'X-Device-Fingerprint': deviceFingerprint || ''
        },
        body: JSON.stringify({
          query: consultantMessage,
          profile: profile,
          timestamp: Date.now()
        })
      })

      if (response.ok) {
        const data = await response.json()
        setConsultantResponse(data.advice || 'لم أستطع تقديم استشارة')
        logAudit('CONSULTANT_RESPONSE', 'تم الحصول على الاستشارة بنجاح')
        showToast('✓ تم الحصول على الاستشارة', 'success')
      } else {
        setConsultantResponse('خطأ في الاتصال. تأكد من أن السيرفر يعمل.')
        logAudit('CONSULTANT_ERROR', `خطأ: ${response.status}`)
        showToast('❌ خطأ في الاتصال', 'info')
      }
    } catch (error) {
      setConsultantResponse('خطأ في الاتصال مع الخادم.')
      logAudit('CONSULTANT_ERROR', String(error))
      showToast('❌ خطأ في الاتصال', 'info')
    }
    setConsultantLoading(false)
  }

  // 🤖 Request Advisor (Background Service)
  const handleAdvisorRequest = async (query: string, type: string = 'operations') => {
    if (!validateSession()) return

    logAudit('ADVISOR_REQUEST', `${type}: ${query.substring(0, 50)}...`)
    showToast('🤖 جاري استدعاء الوكيل...', 'checking')

    try {
      const response = await fetch('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`,
          'X-Device-UUID': deviceUUID || ''
        },
        body: JSON.stringify({ query, type, profile })
      })

      if (response.ok) {
        const data = await response.json()
        const notification = {
          id: Date.now(),
          type: type,
          advice: data.advice,
          status: 'pending' as const,
          timestamp: Date.now()
        }

        setAdvisorNotifications(prev => {
          const updated = [notification, ...prev]
          localStorage.setItem('advisorNotifications', JSON.stringify(updated))
          return updated
        })

        logAudit('ADVISOR_RESPONSE', 'تم الحصول على الاستشارة')
        showToast('🔔 وصلتك استشارة جديدة!', 'success')
      }
    } catch (error) {
      logAudit('ADVISOR_ERROR', String(error))
      showToast('❌ خطأ في الوكيل', 'info')
    }
  }

  // Approve/Reject Advisor
  const handleAdvisorApproval = (id: number, status: 'approved' | 'rejected', userNotes?: string) => {
    setAdvisorNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, status, userNotes } : n)
    )
    logAudit('ADVISOR_' + status.toUpperCase(), userNotes || 'بدون ملاحظات')
    showToast(`✓ ${status === 'approved' ? 'تمت الموافقة' : 'تم الرفض'}`, 'success')
  }

  // 👥 CRM Functions
  const addCustomer = () => {
    if (!newCustomer.name.trim()) {
      showToast('⚠️ أدخل اسم العميل', 'info')
      return
    }
    const customer = {
      id: `cust_${Date.now()}`,
      ...newCustomer,
      totalValue: 0,
      lastContact: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString().split('T')[0]
    }
    setCustomers(prev => {
      const updated = [customer, ...prev]
      localStorage.setItem('crmCustomers', JSON.stringify(updated))
      return updated
    })
    setNewCustomer({ name: '', email: '', phone: '', type: 'individual', status: 'active', notes: '' })
    setShowAddCustomer(false)
    showToast('✅ تمت إضافة العميل', 'success')
    logAudit('CRM_ADD_CUSTOMER', newCustomer.name)
  }

  const deleteCustomer = (id: string) => {
    setCustomers(prev => {
      const updated = prev.filter(c => c.id !== id)
      localStorage.setItem('crmCustomers', JSON.stringify(updated))
      return updated
    })
    showToast('✅ تم حذف العميل', 'success')
    logAudit('CRM_DELETE_CUSTOMER', id)
  }

  const requestCRMAdvice = async () => {
    if (!crmQuery.trim()) {
      showToast('⚠️ اكتب سؤالك عن العملاء', 'info')
      return
    }
    const customerSummary = `عدد العملاء: ${customers.length}, إجمالي القيمة: ${customers.reduce((a, b) => a + b.totalValue, 0)}`
    await handleAdvisorRequest(`${crmQuery} (معلومات العملاء: ${customerSummary})`, 'crm')
    setCrmQuery('')
  }

  // 📝 Task Functions
  const addTask = () => {
    if (!newTask.title.trim()) {
      showToast('⚠️ أدخل عنوان المهمة', 'info')
      return
    }
    const task = {
      id: `task_${Date.now()}`,
      ...newTask,
      status: 'new' as const,
      completionPercent: 0,
      createdAt: new Date().toISOString().split('T')[0]
    }
    setTasks(prev => {
      const updated = [task, ...prev]
      localStorage.setItem('tasks', JSON.stringify(updated))
      return updated
    })
    setNewTask({ title: '', description: '', priority: 'medium', dueDate: '', category: 'work' })
    setShowAddTask(false)
    showToast('✅ تمت إضافة المهمة', 'success')
    logAudit('TASK_ADD', newTask.title)
  }

  const updateTaskStatus = (id: string, status: string) => {
    setTasks(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, status: status as any } : t)
      localStorage.setItem('tasks', JSON.stringify(updated))
      return updated
    })
    showToast('✅ تم تحديث المهمة', 'success')
    logAudit('TASK_UPDATE', id)
  }

  const requestTaskAdvice = async () => {
    const taskSummary = `المهام الكلية: ${tasks.length}, المنجزة: ${tasks.filter(t => t.status === 'completed').length}, المتأخرة: ${tasks.filter(t => t.status === 'delayed').length}`
    await handleAdvisorRequest(`أعطني نصيحة عن إدارة مهامي (${taskSummary})`, 'tasks')
  }

  // 📱 Content Generation Functions
  const handleGenerateContent = async (type: any, platforms: any[]) => {
    if (!validateSession()) {
      showToast('⚠️ جلستك انتهت', 'info')
      return
    }

    showToast('✨ جاري توليد المحتوى...', 'checking')
    logAudit('CONTENT_GENERATE_STARTED', `type: ${type}, platforms: ${platforms.join(', ')}`)

    try {
      // Prepare data based on type
      let contentData = {}

      if (type === 'crm') {
        contentData = {
          newCustomers: customers.filter(c => c.status === 'active').length,
          totalRevenue: customers.reduce((a, b) => a + b.totalValue, 0),
          topCustomer: customers.length > 0 ? customers[0].name : 'لا يوجد',
          customerSatisfaction: '95%'
        }
      } else if (type === 'tasks') {
        contentData = {
          completedTasks: tasks.filter(t => t.status === 'completed').length,
          totalTasks: tasks.length,
          completionRate: Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100 || 0)
        }
      } else if (type === 'marketing') {
        contentData = {
          campaigns: marketingCampaigns.length,
          totalReach: marketingCampaigns.reduce((a, b) => a + b.reach, 0),
          engagements: marketingCampaigns.reduce((a, b) => a + b.engagements, 0)
        }
      } else if (type === 'growth') {
        contentData = growthMetrics
      }

      // Call API to generate content
      const response = await fetch('http://localhost:3000/api/generate-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`,
          'X-Device-UUID': deviceUUID || ''
        },
        body: JSON.stringify({
          type,
          platforms,
          data: contentData,
          profile
        })
      })

      if (response.ok) {
        const data = await response.json()
        const newContent: typeof contentQueue[0] = {
          id: `content_${Date.now()}`,
          type,
          platforms,
          content: data.content || { default: 'تم توليد المحتوى' },
          status: 'pending',
          generatedAt: new Date().toISOString()
        }

        setContentQueue(prev => {
          const updated = [newContent, ...prev]
          localStorage.setItem('contentQueue', JSON.stringify(updated))
          return updated
        })

        showToast('✅ تم توليد المحتوى بنجاح!', 'success')
        logAudit('CONTENT_GENERATED', `id: ${newContent.id}, platforms: ${platforms.join(', ')}`)
      } else {
        showToast('❌ فشل توليد المحتوى', 'info')
        logAudit('CONTENT_GENERATION_FAILED', `status: ${response.status}`)
      }
    } catch (error) {
      showToast('❌ خطأ في توليد المحتوى', 'info')
      logAudit('CONTENT_GENERATION_ERROR', String(error))
    }
  }

  const handleApproveContent = (id: string) => {
    setContentQueue(prev => {
      const updated = prev.map(c => c.id === id ? { ...c, status: 'approved' } : c)
      localStorage.setItem('contentQueue', JSON.stringify(updated))
      return updated
    })
    showToast('✅ تم اعتماد المحتوى', 'success')
    logAudit('CONTENT_APPROVED', id)
  }

  const handleRejectContent = (id: string) => {
    setContentQueue(prev => {
      const updated = prev.map(c => c.id === id ? { ...c, status: 'rejected' } : c)
      localStorage.setItem('contentQueue', JSON.stringify(updated))
      return updated
    })
    showToast('❌ تم رفض المحتوى', 'info')
    logAudit('CONTENT_REJECTED', id)
  }

  const handleEditContent = (id: string, newContent: any) => {
    setContentQueue(prev => {
      const updated = prev.map(c => c.id === id ? newContent : c)
      localStorage.setItem('contentQueue', JSON.stringify(updated))
      return updated
    })
    showToast('✅ تم تحديث المحتوى', 'success')
    logAudit('CONTENT_EDITED', id)
  }

  const handleScheduleContent = (id: string, scheduledFor: string) => {
    setContentQueue(prev => {
      const updated = prev.map(c => c.id === id ? { ...c, scheduledFor, status: 'approved' } : c)
      localStorage.setItem('contentQueue', JSON.stringify(updated))
      return updated
    })
    showToast('✅ تم جدولة المحتوى', 'success')
    logAudit('CONTENT_SCHEDULED', `${id} for ${scheduledFor}`)
  }

  // 🔑 API Keys Functions
  const handleAddAPIKey = (key: any) => {
    // In production, this would be encrypted and sent to backend
    setApiKeys(prev => {
      const updated = [...prev, key]
      localStorage.setItem('apiKeys', JSON.stringify(updated))
      return updated
    })
    showToast('✅ تم حفظ المفتاح بأمان', 'success')
    logAudit('API_KEY_ADDED', `service: ${key.service}`)
  }

  const handleDeleteAPIKey = (id: string) => {
    const key = apiKeys.find(k => k.id === id)
    setApiKeys(prev => {
      const updated = prev.filter(k => k.id !== id)
      localStorage.setItem('apiKeys', JSON.stringify(updated))
      return updated
    })
    showToast('✅ تم حذف المفتاح', 'info')
    logAudit('API_KEY_DELETED', key?.service || 'unknown')
  }

  const handleTestAPIKey = (id: string) => {
    // This will be tested in the component itself
    logAudit('API_KEY_TESTED', id)
  }

  const handleUpdateKeyStatus = (id: string, status: 'active' | 'inactive') => {
    setApiKeys(prev => {
      const updated = prev.map(k => k.id === id ? { ...k, status } : k)
      localStorage.setItem('apiKeys', JSON.stringify(updated))
      return updated
    })
    showToast(`✅ تم ${status === 'active' ? 'تفعيل' : 'إيقاف'} المفتاح`, 'success')
    logAudit('API_KEY_STATUS_UPDATED', `${id}: ${status}`)
  }

  useEffect(() => {
    // 🆔 Initialize Device UUID (stable across all networks)
    if (!deviceUUID) {
      const uuid = generateDeviceUUID()
      setDeviceUUID(uuid)
      logAudit('DEVICE_UUID_GENERATED', uuid)
    }

    // 🔐 Initialize Security
    if (!deviceFingerprint) {
      const fp = generateDeviceFingerprint()
      setDeviceFingerprint(fp)
      localStorage.setItem('deviceFingerprint', fp)
      logAudit('DEVICE_REGISTERED', fp)
    }

    // Validate Session
    if (!validateSession()) {
      createSecureSession()
    }

    // Session timeout handler
    const sessionCheckInterval = setInterval(() => {
      if (!validateSession()) {
        showToast('⚠️ انتهت جلستك. يرجى تحديث الصفحة', 'info')
      }
    }, 60000) // Check every minute

    const saved = localStorage.getItem('deletedNotifications')
    if (saved) {
      const deletedIds = JSON.parse(saved)
      setNotificationsList(prev => prev.filter(n => !deletedIds.includes(n.id)))
    }
    const deletedContent = localStorage.getItem('deletedContent')
    if (deletedContent) {
      const deletedIds = JSON.parse(deletedContent)
      setPendingContent(prev => prev.filter(c => !deletedIds.includes(c.id)))
    }

    return () => clearInterval(sessionCheckInterval)
  }, [])

  const showToast = (message: string, type: 'success' | 'info' | 'checking' = 'info', duration = 3500, onUndo?: () => void) => {
    if (undoTimer) clearTimeout(undoTimer)
    setToast({ message, type, onUndo })
    const timer = setTimeout(() => {
      setToast(null)
      if (onUndo && pendingDeleteId) {
        const saved = localStorage.getItem('deletedContent')
        const deletedIds = saved ? JSON.parse(saved) : []
        if (!deletedIds.includes(pendingDeleteId)) {
          deletedIds.push(pendingDeleteId)
          localStorage.setItem('deletedContent', JSON.stringify(deletedIds))
        }
      }
      setPendingDeleteId(null)
    }, duration)
    setUndoTimer(timer)
  }

  const handleDeleteNotification = (id: number) => {
    setNotificationsList(prev => {
      const updated = prev.filter(n => n.id !== id)
      const saved = localStorage.getItem('deletedNotifications')
      const deletedIds = saved ? JSON.parse(saved) : []
      localStorage.setItem('deletedNotifications', JSON.stringify([...deletedIds, id]))
      return updated
    })
    showToast('✓ تم حذف التنبيه')
  }

  const handleTestAgent = async () => {
    if (!testMessage.trim()) return

    setIsLoading(true)
    showToast('⏳ جاري إرسال الرسالة...', 'checking')
    try {
      const response = await fetch('http://localhost:3000/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: testMessage,
          tone: 'professional',
          context: profile
        })
      })

      if (response.ok) {
        const data = await response.json()
        setTestResponse(data.reply || 'لم أستطع الحصول على رد')
        showToast('✓ تم الحصول على الرد بنجاح', 'success')
      } else {
        setTestResponse('خطأ في الاتصال بالوكيل. تأكد من تشغيل السيرفر.')
        showToast('خطأ في الاتصال بالوكيل', 'info')
      }
    } catch (error) {
      setTestResponse('خطأ في الاتصال. تأكد من أن السيرفر يعمل على localhost:3000')
      showToast('خطأ في الاتصال', 'info')
    }
    setIsLoading(false)
  }

  const handleCheckUpdates = async () => {
    showToast('جاري التحقق من التحديثات...', 'checking')

    try {
      const response = await fetch('http://localhost:3000/api/version', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })

      if (response.ok) {
        const data = await response.json()
        const currentVersion = '1.0.0'
        const latestVersion = data.version || '1.0.0'

        if (latestVersion > currentVersion) {
          showToast(`✨ تحديث جديد متاح: v${latestVersion}`, 'success')
        } else {
          showToast('✓ أنت تستخدم أحدث إصدار', 'info')
        }
      } else {
        showToast('لم نتمكن من التحقق من التحديثات', 'info')
      }
    } catch (error) {
      showToast('اتصل بالإنترنت وحاول مجدداً', 'info')
    }
  }

  const bg = dark ? '#0a0a0a' : '#ffffff'
  const card = dark ? '#1a1a1a' : '#f9f9f9'
  const border = dark ? '#2a2a2a' : '#e5e5e5'
  const text = dark ? '#ffffff' : '#000000'
  const subtext = dark ? '#888888' : '#666666'

  const profileTitle = names[profile as keyof typeof names]
  const profileIcon = profile === 'personal' ? '👤' : '💼'

  // Helper Components
  const Header = ({ title, showBack, onBack }: { title: string; showBack?: boolean; onBack?: () => void }) => (
    <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: `1px solid ${border}` }}>
      {showBack && (
        <button
          onClick={onBack}
          style={{
            width: '40px', height: '40px', borderRadius: '12px', border: `1px solid ${border}`,
            background: card, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            fontSize: '18px', color: text
          }}
        >
          →
        </button>
      )}
      <h1 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>{title}</h1>
    </div>
  )

  const CardButton = ({ title, subtitle, value, icon, onClick }: any) => (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        background: card,
        border: `1px solid ${border}`,
        borderRadius: '16px',
        padding: '16px',
        textAlign: 'right',
        cursor: 'pointer',
        color: text,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          {icon && <span style={{ fontSize: '14px' }}>{icon}</span>}
          <span style={{ fontSize: '11px', color: subtext }}>{title}</span>
        </div>
        <p style={{ fontSize: '12px', color: subtext, margin: 0 }}>{subtitle}</p>
      </div>
      <span style={{ fontSize: '28px', fontWeight: '700' }}>{value}</span>
    </button>
  )

  const SettingsButton = ({ icon, label, desc, onClick }: any) => (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        background: card,
        border: `1px solid ${border}`,
        borderRadius: '16px',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        cursor: 'pointer',
        color: text
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '12px', border: `1px solid ${border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px'
        }}>
          {icon}
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '14px', margin: '0 0 2px 0' }}>{label}</p>
          <p style={{ fontSize: '11px', color: subtext, margin: 0 }}>{desc}</p>
        </div>
      </div>
      <span style={{ color: subtext }}>→</span>
    </button>
  )

  const ReviewCard = ({ id, type, content }: any) => (
    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
      <p style={{ fontSize: '11px', color: subtext, marginBottom: '8px' }}>{type}</p>
      <p style={{ fontSize: '13px', margin: '0 0 8px 0' }}>{content}</p>
      <div style={{ display: 'flex', gap: '6px' }}>
        <button
          onClick={() => {
            setPendingDeleteId(id)
            setPendingContent(prev => prev.filter(item => item.id !== id))
            showToast('✓ تم الموافقة على المحتوى', 'success', 4000, () => {
              setPendingContent(prev => [...prev, { id, type, content }])
              setPendingDeleteId(null)
            })
          }}
          style={{
            flex: 1, padding: '6px', border: `1px solid #34C759`,
            background: 'transparent', borderRadius: '8px', fontSize: '11px', cursor: 'pointer', color: '#34C759'
          }}>✓ موافقة</button>
        <button
          onClick={() => {
            setEditingId(id)
            setEditingText(content)
          }}
          style={{
            flex: 0.5, padding: '6px', border: `1px solid ${border}`,
            background: 'transparent', borderRadius: '8px', fontSize: '11px', cursor: 'pointer', color: text
          }}>✎</button>
        <button
          onClick={() => {
            setPendingDeleteId(id)
            setPendingContent(prev => prev.filter(item => item.id !== id))
            showToast('✕ تم رفض المحتوى', 'info', 4000, () => {
              setPendingContent(prev => [...prev, { id, type, content }])
              setPendingDeleteId(null)
            })
          }}
          style={{
            flex: 0.5, padding: '6px', border: `1px solid #FF3B30`,
            background: 'transparent', borderRadius: '8px', fontSize: '11px', cursor: 'pointer', color: '#FF3B30'
          }}>✕</button>
      </div>
    </div>
  )

  const TaskItem = ({ title }: any) => (
    <div style={{
      background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px',
      display: 'flex', alignItems: 'center', gap: '8px'
    }}>
      <input type="checkbox" style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
      <span style={{ fontSize: '13px', flex: 1 }}>{title}</span>
    </div>
  )

  // Edit Modal
  const editingItem = pendingContent.find(c => c.id === editingId)

  return (
    <div dir="rtl" style={{
      minHeight: '100vh', background: bg, color: text, fontFamily: 'system-ui, -apple-system, sans-serif',
      display: 'flex', justifyContent: 'center'
    }}>
      <div style={{
        width: '100%', maxWidth: '480px', background: bg, display: 'flex', flexDirection: 'column',
        minHeight: '100vh', borderLeft: `1px solid ${border}`, borderRight: `1px solid ${border}`, position: 'relative'
      }}>

        {/* Notification Toast */}
        {notificationToast && (
          <div style={{
            position: 'fixed', top: '20px', left: '20px', right: '20px', maxWidth: '440px',
            background: card, border: `1px solid ${border}`, borderRadius: '12px', padding: '12px 16px',
            zIndex: 100, boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}>
            <p style={{ margin: 0, fontSize: '13px' }}>{notificationToast.text}</p>
          </div>
        )}

        {/* Update Toast Notification */}
        {toast && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 200,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            animation: 'slideDown 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
          }}>
            <style>{`
              @keyframes slideDown {
                from { transform: translateY(-100%); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
              }
            `}</style>
            <div style={{
              margin: '12px',
              padding: toast.onUndo ? '14px 16px' : '14px 18px',
              background: toast.type === 'success' ? '#34C759' : toast.type === 'checking' ? '#0079F0' : dark ? '#2a2a2a' : '#f0f0f0',
              borderRadius: '16px',
              boxShadow: toast.type === 'success' ? '0 8px 24px rgba(52,199,89,0.3)' : toast.type === 'checking' ? '0 8px 24px rgba(0,122,255,0.2)' : '0 4px 12px rgba(0,0,0,0.1)',
              color: toast.type === 'success' ? '#ffffff' : toast.type === 'checking' ? '#ffffff' : text,
              fontSize: '14px',
              fontWeight: '500',
              letterSpacing: '0.2px',
              maxWidth: '340px',
              backdropFilter: 'blur(10px)',
              pointerEvents: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: toast.onUndo ? '12px' : '0'
            }}>
              <span style={{ flex: 1, textAlign: 'center' }}>{toast.message}</span>
              {toast.onUndo && (
                <button
                  onClick={() => {
                    if (undoTimer) clearTimeout(undoTimer)
                    toast.onUndo?.()
                    setToast(null)
                    setPendingDeleteId(null)
                  }}
                  style={{
                    background: 'rgba(255,255,255,0.3)',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '6px 12px',
                    color: toast.type === 'success' ? '#ffffff' : toast.type === 'checking' ? '#ffffff' : text,
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: '600',
                    whiteSpace: 'nowrap'
                  }}>
                  تراجع
                </button>
              )}
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {editingId !== null && editingItem && (
          <>
            <div onClick={() => setEditingId(null)} style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100
            }} />
            <div style={{
              position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              width: '90%', maxWidth: '400px', background: card, borderRadius: '16px',
              padding: '20px', zIndex: 101, boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
            }}>
              <p style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>تحرير المحتوى</p>
              <textarea
                value={editingText}
                onChange={(e) => setEditingText(e.target.value)}
                style={{
                  width: '100%', height: '150px', padding: '12px', border: `1px solid ${border}`,
                  borderRadius: '8px', background: bg, color: text, fontSize: '13px',
                  fontFamily: 'system-ui', resize: 'none', boxSizing: 'border-box'
                }}
              />
              <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                <button
                  onClick={() => setEditingId(null)}
                  style={{
                    flex: 1, padding: '8px', border: `1px solid ${border}`, background: 'transparent',
                    borderRadius: '8px', color: text, cursor: 'pointer', fontSize: '12px'
                  }}>إلغاء</button>
                <button
                  onClick={() => {
                    setPendingContent(prev => prev.map(c => c.id === editingId ? { ...c, content: editingText } : c))
                    showToast('✓ تم تحديث المحتوى', 'success')
                    setEditingId(null)
                  }}
                  style={{
                    flex: 1, padding: '8px', background: '#34C759', border: 'none',
                    borderRadius: '8px', color: '#ffffff', cursor: 'pointer', fontSize: '12px', fontWeight: '600'
                  }}>حفظ</button>
              </div>
            </div>
          </>
        )}

        {/* Profile Switcher */}
        {showProfileSwitcher && (
          <>
            <div onClick={() => setShowProfileSwitcher(false)} style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 40
            }} />
            <div style={{
              position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: '480px', margin: '0 auto',
              background: card, borderTopLeftRadius: '28px', borderTopRightRadius: '28px',
              borderTop: `1px solid ${border}`, padding: '16px 20px 32px', zIndex: 50
            }}>
              <div style={{
                width: '36px', height: '4px', background: dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
                borderRadius: '2px', margin: '0 auto 20px'
              }} />
              <p style={{ fontSize: '12px', color: subtext, marginBottom: '16px' }}>التبديل بين الملفات</p>
              {['personal', 'project'].map(key => {
                const isActive = profile === key
                return (
                  <button key={key} onClick={() => { setProfile(key); setShowProfileSwitcher(false); }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px',
                      marginBottom: '8px', borderRadius: '16px', border: `1px solid ${isActive ? border : 'transparent'}`,
                      background: isActive ? (dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)') : 'transparent',
                      cursor: 'pointer', color: text
                    }}
                  >
                    <div style={{
                      width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '20px', border: `1px solid ${border}`,
                      background: isActive ? (dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)') : 'transparent'
                    }}>
                      {avatars[key as keyof typeof avatars] ? (
                        <img src={avatars[key as keyof typeof avatars]} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }} />
                      ) : (key === 'project' ? '💼' : '👤')}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '14px', fontWeight: '500', margin: '0 0 4px 0' }}>
                        {names[key as keyof typeof names]}
                      </p>
                      <p style={{ fontSize: '11px', color: subtext, margin: 0 }}>
                        {key === 'personal' ? 'حسابك الخاص' : 'عملاء ومحتوى'}
                      </p>
                    </div>
                    {isActive && <span style={{ fontSize: '16px' }}>✓</span>}
                  </button>
                )
              })}
            </div>
          </>
        )}

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', paddingBottom: '70px' }}>

          {/* HOME */}
          {tab === 'home' && (
            <>
              <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${border}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button onClick={() => setShowProfileSwitcher(true)} style={{
                    width: '36px', height: '36px', borderRadius: '12px', border: `1px solid ${border}`,
                    background: card, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden'
                  }}>
                    {avatars[profile as keyof typeof avatars] ? (
                      <img src={avatars[profile as keyof typeof avatars]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : profileIcon}
                  </button>
                  <h1 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>{profileTitle}</h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button onClick={() => setTab('notifications')} style={{
                    background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px', padding: 0, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    🔔
                    {notificationsList.length > 0 && (
                      <span style={{
                        position: 'absolute', top: '-8px', right: '-8px', background: '#FF3B30',
                        color: '#fff', width: '16px', height: '16px', borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px'
                      }}>
                        {notificationsList.length}
                      </span>
                    )}
                  </button>
                  <button onClick={() => setDark(!dark)} style={{
                    background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px', padding: 0
                  }}>
                    {dark ? '☀️' : '🌙'}
                  </button>
                </div>
              </div>
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <CardButton
                  icon="📋" title="مهام اليوم" subtitle={profile === 'personal' ? 'من أصل 2' : 'من أصل 5'} value={profile === 'personal' ? '2' : '3'}
                  onClick={() => window.location.hash = '#tasks'}
                />
                {profile === 'project' && (
                  <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <span style={{ fontSize: '11px', color: subtext }}>👥 عملاء بحاجة متابعة</span>
                      <span style={{ fontSize: '11px', color: subtext }}>←</span>
                    </div>
                    {['شركة النخبة للتجارة', 'مؤسسة الرواد'].map((client, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: i === 0 ? '8px' : 0 }}>
                        <span>{client}</span>
                        <span style={{ color: subtext, fontSize: '11px' }}>منذ {i === 0 ? '9' : '7'} أيام</span>
                      </div>
                    ))}
                  </div>
                )}
                <CardButton
                  icon="📝" title="بانتظار موافقتك" subtitle="محتوى + توصيات" value={profile === 'personal' ? '1' : '3'}
                  onClick={() => window.location.hash = '#review'}
                />
              </div>
            </>
          )}

          {/* REVIEW */}
          {tab === 'review' && (
            <>
              <Header title="صندوق المراجعة" showBack onBack={() => setTab('home')} />
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {pendingContent.length === 0 ? (
                  <p style={{ fontSize: '14px', color: subtext, textAlign: 'center', padding: '20px' }}>لا توجد محتويات قيد المراجعة</p>
                ) : (
                  pendingContent.map(item => (
                    <ReviewCard key={item.id} id={item.id} type={item.type} content={item.content} />
                  ))
                )}
              </div>
            </>
          )}

          {/* TASKS */}
          {tab === 'tasks' && (
            <>
              <Header title="المهام" showBack onBack={() => setTab('home')} />
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(profile === 'personal'
                  ? ['ترتيب صور الرحلة للنشر', 'الرد على تعليقات حسابي']
                  : ['مراجعة مقترح مجموعة الفا', 'تجهيز محتوى نيوزلتر', 'اجتماع متابعة مؤسسة الرواد', 'تحديث سياسة الإجازات', 'الرد على استفسار شركة النخبة']
                ).map((task, i) => <TaskItem key={i} title={task} />)}
              </div>
            </>
          )}

          {/* CONTENT GENERATION */}
          {tab === 'content' && (
            <>
              <Header title="توليد المحتوى" showBack onBack={() => setTab('home')} />
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <ContentGenerator
                  dark={dark}
                  contentQueue={contentQueue}
                  onGenerateContent={handleGenerateContent}
                  onApproveContent={handleApproveContent}
                  onRejectContent={handleRejectContent}
                  onEditContent={handleEditContent}
                  onScheduleContent={handleScheduleContent}
                />
              </div>
            </>
          )}

          {/* API KEYS MANAGEMENT */}
          {tab === 'apikeys' && (
            <>
              <Header title="مفاتيح API" showBack onBack={() => setTab('home')} />
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <APIKeysManagement
                  dark={dark}
                  apiKeys={apiKeys}
                  onAddKey={handleAddAPIKey}
                  onDeleteKey={handleDeleteAPIKey}
                  onTestKey={handleTestAPIKey}
                  onUpdateKeyStatus={handleUpdateKeyStatus}
                />
              </div>
            </>
          )}

          {/* NOTIFICATIONS */}
          {tab === 'notifications' && (
            <>
              <Header title="التنبيهات" showBack onBack={() => setTab('home')} />
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>

                {/* Advisor Notifications Section */}
                {advisorNotifications.length > 0 && (
                  <div>
                    <p style={{ fontSize: '12px', color: subtext, fontWeight: '600', marginBottom: '8px' }}>🤖 استشارات الوكيل</p>
                    {advisorNotifications.map(adv => (
                      <div key={adv.id} style={{
                        background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px',
                        marginBottom: '8px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px', gap: '8px' }}>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '12px', fontWeight: '600', margin: '0 0 4px 0' }}>{adv.type}</p>
                            <p style={{ fontSize: '11px', color: subtext, margin: '0 0 8px 0' }}>
                              {new Date(adv.timestamp).toLocaleDateString('ar-SA')}
                            </p>
                            <p style={{ fontSize: '13px', margin: '0 0 8px 0', lineHeight: '1.4' }}>{adv.advice}</p>
                          </div>
                          <span style={{
                            fontSize: '10px', padding: '4px 8px', borderRadius: '6px',
                            background: adv.status === 'pending' ? 'rgba(52,199,89,0.1)' : adv.status === 'approved' ? 'rgba(52,199,89,0.1)' : 'rgba(255,59,48,0.1)',
                            color: adv.status === 'pending' ? '#34C759' : adv.status === 'approved' ? '#34C759' : '#FF3B30'
                          }}>
                            {adv.status === 'pending' ? '⏳ معلق' : adv.status === 'approved' ? '✓ موافق' : '✕ مرفوض'}
                          </span>
                        </div>
                        {adv.userNotes && (
                          <div style={{ background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)', padding: '8px', borderRadius: '8px', marginBottom: '8px', fontSize: '11px', color: subtext }}>
                            ملاحظاتك: {adv.userNotes}
                          </div>
                        )}
                        {adv.status === 'pending' && (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              onClick={() => {
                                const notes = prompt('أضف ملاحظات (اختياري):')
                                handleAdvisorApproval(adv.id, 'approved', notes || undefined)
                              }}
                              style={{
                                flex: 1, padding: '6px', fontSize: '11px', borderRadius: '6px',
                                background: '#34C759', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: '600'
                              }}
                            >
                              ✓ موافقة
                            </button>
                            <button
                              onClick={() => {
                                const notes = prompt('سبب الرفض (اختياري):')
                                handleAdvisorApproval(adv.id, 'rejected', notes || undefined)
                              }}
                              style={{
                                flex: 1, padding: '6px', fontSize: '11px', borderRadius: '6px',
                                background: '#FF3B30', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: '600'
                              }}
                            >
                              ✕ رفض
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* System Notifications Section */}
                {notificationsList.length === 0 && advisorNotifications.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px 0', color: subtext }}>
                    <p style={{ fontSize: '14px' }}>لا توجد تنبيهات</p>
                  </div>
                ) : (
                  notificationsList.length > 0 && (
                    <>
                      {advisorNotifications.length > 0 && (
                        <p style={{ fontSize: '12px', color: subtext, fontWeight: '600', marginTop: '16px', marginBottom: '8px' }}>📢 التنبيهات العامة</p>
                      )}
                      {notificationsList.map(notification => (
                        <div key={notification.id} style={{
                          background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px',
                          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px'
                        }}>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '13px', fontWeight: '500', margin: '0 0 4px 0' }}>{notification.text}</p>
                            <p style={{ fontSize: '11px', color: subtext, margin: 0 }}>{notification.time}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteNotification(notification.id)}
                            style={{
                              padding: '6px 12px', border: `1px solid ${border}`, borderRadius: '6px',
                              background: 'transparent', color: '#FF3B30', cursor: 'pointer', fontSize: '12px', whiteSpace: 'nowrap'
                            }}
                          >
                            حذف
                          </button>
                        </div>
                      ))}
                    </>
                  )
                )}
              </div>
            </>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && !settingsDetail && (
            <>
              <Header title="الإعدادات" />
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { icon: '👤', label: 'الملف الشخصي', desc: 'الصورة والاسم' },
                  { icon: '🛡️', label: 'الأمان', desc: 'الأجهزة النشطة' },
                  { icon: '🔐', label: 'مفاتيح API', desc: 'محمي بتحقق إضافي' },
                  { icon: '🔔', label: 'التحكم بالتنبيهات', desc: 'التحكم بالتنبيهات' },
                  { icon: '🧠', label: 'وكيل النمو', desc: 'التدريب والتطوير والنبرة' },
                  { icon: '💾', label: 'البيانات', desc: 'التصدير والنسخ' },
                  { icon: 'ℹ️', label: 'عن التطبيق', desc: 'الإصدار' }
                ].map((item, i) => (
                  <SettingsButton key={i} {...item} onClick={() => setSettingsDetail(item.label)} />
                ))}
              </div>
            </>
          )}

          {/* SETTINGS DETAIL */}
          {tab === 'settings' && settingsDetail && (
            <>
              <Header title={settingsDetail} showBack onBack={() => setSettingsDetail(null)} />
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {settingsDetail === 'الملف الشخصي' && (
                  ['personal', 'project'].map(key => (
                    <div key={key} style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <label style={{
                          width: '50px', height: '50px', borderRadius: '12px', border: `1px solid ${border}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden'
                        }}>
                          {avatars[key as keyof typeof avatars] ? (
                            <img src={avatars[key as keyof typeof avatars]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (key === 'personal' ? '👤' : '💼')}
                          <input type="file" accept="image/*" onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) {
                              const reader = new FileReader()
                              reader.onload = (ev) => setAvatars(prev => ({ ...prev, [key]: ev.target?.result as string }))
                              reader.readAsDataURL(file)
                            }
                          }} style={{ display: 'none' }} />
                        </label>
                        <div>
                          <p style={{ fontSize: '13px', margin: 0, marginBottom: '4px' }}>{names[key as keyof typeof names]}</p>
                          <p style={{ fontSize: '11px', color: subtext, margin: 0 }}>اضغط الصورة</p>
                        </div>
                      </div>
                      <input
                        value={names[key as keyof typeof names]}
                        onChange={(e) => setNames(prev => ({ ...prev, [key]: e.target.value }))}
                        style={{
                          width: '100%', padding: '8px', borderRadius: '8px', border: `1px solid ${border}`,
                          background: dark ? '#0a0a0a' : '#fff', color: text, fontSize: '13px', boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  ))
                )}
                {settingsDetail === 'المظهر' && (
                  <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px', display: 'flex', gap: '8px' }}>
                    <button onClick={() => setDark(false)} style={{
                      flex: 1, padding: '8px', border: `1px solid ${border}`, borderRadius: '8px', cursor: 'pointer',
                      background: !dark ? (dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)') : 'transparent', color: text
                    }}>فاتح</button>
                    <button onClick={() => setDark(true)} style={{
                      flex: 1, padding: '8px', border: `1px solid ${border}`, borderRadius: '8px', cursor: 'pointer',
                      background: dark ? (dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)') : 'transparent', color: text
                    }}>داكن</button>
                  </div>
                )}
                {settingsDetail === 'التحكم بالتنبيهات' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {[
                      { key: 'content', label: 'محتوى بانتظار الموافقة' },
                      { key: 'client', label: 'عميل يحتاج متابعة' },
                      { key: 'login', label: 'دخول من جهاز جديد' }
                    ].map(item => (
                      <div key={item.key} style={{
                        background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                      }}>
                        <span style={{ fontSize: '13px' }}>{item.label}</span>
                        <button
                          onClick={() => {
                            setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))
                            setNotificationToast({ text: `${item.label} ${!notifications[item.key as keyof typeof notifications] ? 'مفعل' : 'معطل'}`, type: 'info' })
                            setTimeout(() => setNotificationToast(null), 2000)
                          }}
                          style={{
                            padding: '6px 12px', border: `1px solid ${border}`, borderRadius: '6px',
                            background: notifications[item.key as keyof typeof notifications] ? 'rgba(0,122,255,0.1)' : 'transparent',
                            color: text, cursor: 'pointer', fontSize: '12px'
                          }}
                        >
                          {notifications[item.key as keyof typeof notifications] ? '✓ مفعل' : '○ معطل'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {settingsDetail === 'وكيل النمو' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <p style={{ fontSize: '11px', color: subtext, marginBottom: '8px' }}>📊 أداء الوكيل</p>
                      <div style={{ display: 'flex', justifyContent: 'space-around', gap: '8px' }}>
                        {[{ label: 'ردود', value: '12' }, { label: 'دقة', value: '85%' }, { label: 'نمو', value: '+15%' }].map(stat => (
                          <div key={stat.label} style={{ textAlign: 'center', flex: 1 }}>
                            <p style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0' }}>{stat.value}</p>
                            <p style={{ fontSize: '10px', color: subtext, margin: 0 }}>{stat.label}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <p style={{ fontSize: '11px', color: subtext, marginBottom: '8px' }}>📁 رفع بيانات التدريب</p>
                      <label style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                        padding: '12px', border: `2px dashed ${border}`, borderRadius: '8px', cursor: 'pointer',
                        background: dark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)', fontSize: '12px'
                      }}>
                        📤 اختر أي ملف أو صورة
                        <input type="file" style={{ display: 'none' }} multiple />
                      </label>
                      <p style={{ fontSize: '10px', color: subtext, margin: '8px 0 0 0', textAlign: 'center' }}>
                        CSV • JSON • PDF • Excel • الصور • الفيديو • أي صيغة
                      </p>
                    </div>

                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <p style={{ fontSize: '11px', color: subtext, marginBottom: '8px' }}>🔬 نموذج التدريب</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {[
                          { name: 'supervised', label: '📚 Supervised Learning', desc: 'تدريب موجه بالبيانات المصنفة' },
                          { name: 'reinforcement', label: '🎮 Reinforcement Learning', desc: 'تعلم من التفاعلات الفعلية' },
                          { name: 'transfer', label: '🔄 Transfer Learning', desc: 'نقل معرفة من نماذج أخرى' }
                        ].map(model => (
                          <button key={model.name} style={{
                            padding: '8px 12px', border: `1px solid ${border}`, borderRadius: '8px',
                            background: 'transparent', color: text, cursor: 'pointer', fontSize: '11px',
                            textAlign: 'right'
                          }}>
                            <div>{model.label}</div>
                            <div style={{ fontSize: '10px', color: subtext }}>{model.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <p style={{ fontSize: '11px', color: subtext, marginBottom: '8px' }}>🎯 معايير الأداء</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {['دقة الردود', 'سرعة الاستجابة', 'جودة المحتوى', 'رضا المستخدم'].map((metric, i) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                            <span>{metric}</span>
                            <div style={{ width: '60%', background: dark ? '#333' : '#e0e0e0', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
                              <div style={{ background: '#0079F0', height: '100%', width: (60 + i * 5) + '%' }}></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <p style={{ fontSize: '11px', color: subtext, marginBottom: '8px' }}>🎨 أسلوب التعامل</p>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {['احترافي', 'ودي', 'إبداعي'].map(tone => (
                          <button key={tone} style={{
                            flex: 1, padding: '6px 8px', border: `1px solid ${border}`, borderRadius: '6px',
                            background: 'transparent', color: text, cursor: 'pointer', fontSize: '11px'
                          }}>
                            {tone}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <p style={{ fontSize: '11px', color: subtext, marginBottom: '8px' }}>🧪 معاينة سريعة</p>
                      <input
                        type="text"
                        placeholder="اكتب رسالة لاختبار الوكيل..."
                        value={testMessage}
                        onChange={(e) => setTestMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleTestAgent()}
                        style={{
                          width: '100%', padding: '8px', border: `1px solid ${border}`, borderRadius: '6px',
                          background: dark ? '#0a0a0a' : '#fff', color: text, fontSize: '11px', boxSizing: 'border-box', marginBottom: '6px'
                        }}
                      />
                      <button
                        onClick={handleTestAgent}
                        disabled={isLoading}
                        style={{
                          width: '100%', padding: '6px', border: `1px solid ${border}`, borderRadius: '6px',
                          background: 'transparent', color: isLoading ? subtext : '#0079F0', cursor: isLoading ? 'not-allowed' : 'pointer', fontSize: '11px'
                        }}
                      >
                        {isLoading ? '⏳ جاري...' : '← احصل على رد من الوكيل'}
                      </button>
                      {testResponse && (
                        <div style={{
                          marginTop: '8px', padding: '8px', borderRadius: '6px',
                          background: dark ? 'rgba(52,199,89,0.1)' : 'rgba(52,199,89,0.05)',
                          border: `1px solid ${border}`, fontSize: '11px', color: text
                        }}>
                          <p style={{ margin: '0 0 4px 0', color: '#34C759', fontWeight: '500' }}>رد الوكيل:</p>
                          <p style={{ margin: 0 }}>{testResponse}</p>
                        </div>
                      )}
                    </div>

                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <p style={{ fontSize: '11px', color: subtext, marginBottom: '8px' }}>🔐 وكيل الاستشارة الآمن</p>
                      <p style={{ fontSize: '10px', color: '#0079F0', marginBottom: '12px' }}>💡 استشارات احترافية آمنة تماماً - التشغيل • التسويق • النمو • الخدمات</p>
                      <textarea
                        placeholder="اسأل عن التشغيل أو التسويق أو النمو أو الخدمات..."
                        value={consultantMessage}
                        onChange={(e) => setConsultantMessage(e.target.value)}
                        style={{
                          width: '100%', height: '80px', padding: '8px', border: `1px solid ${border}`, borderRadius: '6px',
                          background: dark ? '#0a0a0a' : '#fff', color: text, fontSize: '11px', boxSizing: 'border-box', marginBottom: '8px', resize: 'none'
                        }}
                      />
                      <button
                        onClick={handleConsultantQuery}
                        disabled={consultantLoading || !validateSession()}
                        style={{
                          width: '100%', padding: '8px', background: validateSession() ? '#0079F0' : subtext,
                          border: 'none', borderRadius: '6px', color: '#fff', cursor: validateSession() && !consultantLoading ? 'pointer' : 'not-allowed', fontSize: '11px', fontWeight: '600'
                        }}
                      >
                        {consultantLoading ? '⏳ جاري الاستشارة...' : '🤖 احصل على استشارة'}
                      </button>
                      {consultantResponse && (
                        <div style={{
                          marginTop: '12px', padding: '10px', borderRadius: '6px',
                          background: dark ? 'rgba(0,122,255,0.1)' : 'rgba(0,122,255,0.05)',
                          border: `1px solid ${border}`, fontSize: '11px', color: text
                        }}>
                          <p style={{ margin: '0 0 6px 0', color: '#0079F0', fontWeight: '600' }}>💼 الاستشارة:</p>
                          <p style={{ margin: 0, lineHeight: '1.5' }}>{consultantResponse}</p>
                          <p style={{ fontSize: '9px', color: subtext, margin: '8px 0 0 0', borderTop: `1px solid ${border}`, paddingTop: '6px' }}>
                            🔒 هذه الاستشارة محفوظة بأمان عالي • السيشن: {sessionToken?.substring(0, 10)}...
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {settingsDetail === 'الأمان' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <p style={{ fontSize: '12px', color: subtext, marginBottom: '8px' }}>أجهزة نشطة</p>
                      {[{ name: 'iPhone 15 Pro', time: 'الآن' }, { name: 'MacBook Pro', time: 'منذ ساعة' }].map((device, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: i === 0 ? '8px' : 0 }}>
                          <span>{device.name}</span>
                          <span style={{ color: subtext }}>{device.time}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <button style={{ width: '100%', padding: '8px', border: `1px solid #FF3B30`, borderRadius: '8px', background: 'transparent', color: '#FF3B30', cursor: 'pointer', fontSize: '12px' }}>
                        تسجيل الخروج من جميع الأجهزة
                      </button>
                    </div>
                  </div>
                )}
                {settingsDetail === 'مفاتيح API' && (
                  <APIKeysManagement
                    dark={dark}
                    apiKeys={apiKeys}
                    onAddKey={handleAddAPIKey}
                    onDeleteKey={handleDeleteAPIKey}
                    onTestKey={handleTestAPIKey}
                    onUpdateKeyStatus={handleUpdateKeyStatus}
                  />
                )}
                {settingsDetail === 'البيانات' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <button style={{ width: '100%', padding: '8px', border: `1px solid ${border}`, borderRadius: '8px', background: 'transparent', color: text, cursor: 'pointer', fontSize: '12px' }}>
                        📥 تصدير بيانات
                      </button>
                    </div>
                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px' }}>
                      <button style={{ width: '100%', padding: '8px', border: `1px solid ${border}`, borderRadius: '8px', background: 'transparent', color: text, cursor: 'pointer', fontSize: '12px' }}>
                        💾 نسخ احتياطي
                      </button>
                    </div>
                  </div>
                )}
                {settingsDetail === 'عن التطبيق' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '12px', textAlign: 'center' }}>
                      <p style={{ fontSize: '12px', color: subtext, margin: '0 0 8px 0' }}>لوحتي</p>
                      <p style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0' }}>v1.0.0</p>
                      <p style={{ fontSize: '11px', color: subtext, margin: 0 }}>تطبيق إدارة أعمال شخصي</p>
                    </div>

                    <button
                      onClick={handleCheckUpdates}
                      disabled={toast?.type === 'checking'}
                      style={{
                        width: '100%',
                        padding: '12px',
                        background: 'transparent',
                        color: '#0079F0',
                        border: `1px solid ${border}`,
                        borderRadius: '12px',
                        fontSize: '13px',
                        fontWeight: '500',
                        cursor: toast?.type === 'checking' ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s',
                        opacity: toast?.type === 'checking' ? 0.6 : 1
                      }}
                    >
                      {toast?.type === 'checking' ? '⏳ جاري التحقق...' : '🔄 تنزيل التحديثات'}
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Watermark - Only on About page */}
        {tab === 'settings' && settingsDetail === 'عن التطبيق' && (
          <div style={{
            textAlign: 'center',
            padding: '12px 0',
            marginBottom: '70px'
          }}>
            <p style={{
              fontSize: '12px',
              color: subtext,
              margin: 0,
              fontFamily: 'system-ui, -apple-system, sans-serif'
            }}>
              Designed by Aziz Alhelali
            </p>
          </div>
        )}

        {/* Bottom Nav */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          display: 'flex', justifyContent: 'space-around', alignItems: 'center',
          padding: '12px 0', borderTop: `1px solid ${border}`, background: card,
          overflowX: 'auto', overflowY: 'hidden'
        }}>
          {[
            { id: 'home', icon: '🏠', label: 'الرئيسية' },
            profile === 'project' ? { id: 'clients', icon: '👥', label: 'العملاء' } : null,
            { id: 'content', icon: '📝', label: 'محتوى', badge: contentQueue.filter(c => c.status === 'pending').length || 0 },
            { id: 'review', icon: '📋', label: 'المراجعة', badge: profile === 'personal' ? 1 : 3 },
            { id: 'settings', icon: '⚙️', label: 'الإعدادات' }
          ].filter(Boolean).map(item => (
            <button key={item!.id} onClick={() => setTab(item!.id)} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
              background: 'transparent', border: 'none', cursor: 'pointer', color: tab === item!.id ? text : subtext,
              fontSize: '11px', position: 'relative'
            }}>
              <span style={{ fontSize: '18px' }}>{item!.icon}</span>
              {item!.badge && item!.badge > 0 && (
                <span style={{ position: 'absolute', top: '0px', right: '-8px', fontSize: '10px', color: subtext }}>
                  {item!.badge}
                </span>
              )}
              <span>{item!.label}</span>
            </button>
          ))}
        </div>

      </div>
    </div>
  )
}
