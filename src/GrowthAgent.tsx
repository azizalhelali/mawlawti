// 🚀 Growth Agent - وكيل النمو الشامل
import { useState } from 'react'

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  type: 'individual' | 'company'
  status: 'active' | 'pending' | 'closed'
  totalValue: number
  lastContact: string
  notes: string
}

export interface Task {
  id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  status: 'new' | 'in_progress' | 'completed' | 'delayed'
  dueDate: string
  category: string
  completionPercent: number
}

export interface MarketingCampaign {
  id: string
  name: string
  platform: string
  reach: number
  engagements: number
  conversions: number
}

interface GrowthAgentProps {
  dark: boolean
  profile: string
  customers: Customer[]
  tasks: Task[]
  campaigns: MarketingCampaign[]
  onCRMAdvice: (query: string) => void
  onTaskAdvice: () => void
  onMarketingAdvice: () => void
  onAddCustomer: () => void
  onAddTask: () => void
}

export function GrowthAgentUI(props: GrowthAgentProps) {
  const [activeTab, setActiveTab] = useState<'crm' | 'tasks' | 'marketing' | 'operations' | 'growth'>('crm')

  const colors = {
    bg: props.dark ? '#1a1a1a' : '#f5f5f5',
    card: props.dark ? '#2d2d2d' : '#fff',
    text: props.dark ? '#e0e0e0' : '#222',
    border: props.dark ? '#404040' : '#ddd',
    primary: '#0079F0'
  }

  // 📊 المقاييس الأساسية
  const metrics = {
    totalCustomers: props.customers.length,
    activeCustomers: props.customers.filter(c => c.status === 'active').length,
    totalRevenue: props.customers.reduce((a, b) => a + b.totalValue, 0),
    totalTasks: props.tasks.length,
    completedTasks: props.tasks.filter(t => t.status === 'completed').length,
    completionRate: props.tasks.length > 0 ? Math.round((props.tasks.filter(t => t.status === 'completed').length / props.tasks.length) * 100) : 0
  }

  return (
    <div style={{ background: colors.bg, borderRadius: '12px', padding: '16px', marginTop: '12px' }}>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto' }}>
        {[
          { id: 'crm', label: '👥 العملاء', icon: '📊' },
          { id: 'tasks', label: '📝 المهام', icon: '✓' },
          { id: 'marketing', label: '📢 التسويق', icon: '📈' },
          { id: 'operations', label: '⚙️ العمليات', icon: '⚡' },
          { id: 'growth', label: '🚀 النمو', icon: '📈' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '8px 12px',
              border: 'none',
              borderRadius: '6px',
              background: activeTab === tab.id ? colors.primary : colors.border,
              color: activeTab === tab.id ? '#fff' : colors.text,
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: activeTab === tab.id ? '600' : '400'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CRM Tab */}
      {activeTab === 'crm' && (
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '12px' }}>
          <h3 style={{ margin: '0 0 12px 0', color: colors.text }}>👥 إدارة العملاء</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
            <div style={{ background: colors.bg, padding: '8px', borderRadius: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: colors.primary }}>{metrics.totalCustomers}</div>
              <div style={{ fontSize: '11px', color: colors.text }}>إجمالي العملاء</div>
            </div>
            <div style={{ background: colors.bg, padding: '8px', borderRadius: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#34C759' }}>{metrics.activeCustomers}</div>
              <div style={{ fontSize: '11px', color: colors.text }}>عملاء نشطين</div>
            </div>
          </div>

          <div style={{ fontSize: '11px', color: colors.text, marginBottom: '12px' }}>
            💰 إجمالي الإيرادات: <span style={{ color: colors.primary, fontWeight: 'bold' }}>{metrics.totalRevenue.toLocaleString()}</span>
          </div>

          <button
            onClick={props.onAddCustomer}
            style={{
              width: '100%',
              padding: '8px',
              background: colors.primary,
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '11px',
              fontWeight: '600',
              marginBottom: '8px'
            }}
          >
            ➕ إضافة عميل جديد
          </button>

          <button
            onClick={() => props.onCRMAdvice('كيف أحسّن تفاعل العملاء؟')}
            style={{
              width: '100%',
              padding: '8px',
              background: colors.border,
              border: 'none',
              borderRadius: '6px',
              color: colors.text,
              cursor: 'pointer',
              fontSize: '11px',
              fontWeight: '600'
            }}
          >
            💡 اطلب نصيحة عن العملاء
          </button>
        </div>
      )}

      {/* Tasks Tab */}
      {activeTab === 'tasks' && (
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '12px' }}>
          <h3 style={{ margin: '0 0 12px 0', color: colors.text }}>📝 إدارة المهام</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
            <div style={{ background: colors.bg, padding: '8px', borderRadius: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: colors.primary }}>{metrics.totalTasks}</div>
              <div style={{ fontSize: '11px', color: colors.text }}>مهام كلية</div>
            </div>
            <div style={{ background: colors.bg, padding: '8px', borderRadius: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#34C759' }}>{metrics.completionRate}%</div>
              <div style={{ fontSize: '11px', color: colors.text }}>معدل الإنجاز</div>
            </div>
          </div>

          <div style={{ fontSize: '11px', color: colors.text, marginBottom: '12px' }}>
            ✓ {metrics.completedTasks} من {metrics.totalTasks} منجزة
          </div>

          <button
            onClick={props.onAddTask}
            style={{
              width: '100%',
              padding: '8px',
              background: colors.primary,
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '11px',
              fontWeight: '600',
              marginBottom: '8px'
            }}
          >
            ➕ إضافة مهمة جديدة
          </button>

          <button
            onClick={props.onTaskAdvice}
            style={{
              width: '100%',
              padding: '8px',
              background: colors.border,
              border: 'none',
              borderRadius: '6px',
              color: colors.text,
              cursor: 'pointer',
              fontSize: '11px',
              fontWeight: '600'
            }}
          >
            💡 نصيحة عن الإنتاجية
          </button>
        </div>
      )}

      {/* Marketing Tab */}
      {activeTab === 'marketing' && (
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '12px' }}>
          <h3 style={{ margin: '0 0 12px 0', color: colors.text }}>📢 ذكاء التسويق</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
            <div style={{ background: colors.bg, padding: '8px', borderRadius: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: colors.primary }}>{props.campaigns.length}</div>
              <div style={{ fontSize: '11px', color: colors.text }}>حملات نشطة</div>
            </div>
            <div style={{ background: colors.bg, padding: '8px', borderRadius: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#34C759' }}>
                {props.campaigns.reduce((a, b) => a + b.engagements, 0).toLocaleString()}
              </div>
              <div style={{ fontSize: '11px', color: colors.text }}>تفاعلات</div>
            </div>
          </div>

          <button
            onClick={props.onMarketingAdvice}
            style={{
              width: '100%',
              padding: '8px',
              background: colors.primary,
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '11px',
              fontWeight: '600'
            }}
          >
            💡 نصيحة تسويقية ذكية
          </button>
        </div>
      )}

      {/* Operations Tab */}
      {activeTab === 'operations' && (
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '12px' }}>
          <h3 style={{ margin: '0 0 12px 0', color: colors.text }}>⚙️ لوحة العمليات</h3>

          <div style={{ background: colors.bg, padding: '8px', borderRadius: '6px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', color: colors.text }}>كفاءة العمليات</span>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#34C759' }}>85%</span>
            </div>
            <div style={{ background: colors.border, height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ background: '#34C759', height: '100%', width: '85%' }} />
            </div>
          </div>

          <button
            style={{
              width: '100%',
              padding: '8px',
              background: colors.primary,
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '11px',
              fontWeight: '600'
            }}
          >
            💡 نصيحة عن العمليات
          </button>
        </div>
      )}

      {/* Growth Tab */}
      {activeTab === 'growth' && (
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '12px' }}>
          <h3 style={{ margin: '0 0 12px 0', color: colors.text }}>🚀 تحليلات النمو</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
            <div style={{ background: colors.bg, padding: '8px', borderRadius: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#34C759' }}>+35%</div>
              <div style={{ fontSize: '10px', color: colors.text }}>نمو الإيرادات</div>
            </div>
            <div style={{ background: colors.bg, padding: '8px', borderRadius: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: colors.primary }}>+50</div>
              <div style={{ fontSize: '10px', color: colors.text }}>عملاء جدد</div>
            </div>
          </div>

          <button
            style={{
              width: '100%',
              padding: '8px',
              background: colors.primary,
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '11px',
              fontWeight: '600'
            }}
          >
            💡 ما الخطوة التالية للنمو؟
          </button>
        </div>
      )}
    </div>
  )
}
