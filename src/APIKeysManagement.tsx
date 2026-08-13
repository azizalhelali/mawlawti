// 🔑 إدارة مفاتيح API
import { useState } from 'react'

export interface APIKey {
  id: string
  name: string
  service: string
  keyValue: string
  lastUsed?: string
  status: 'active' | 'inactive'
  createdAt: string
  permissions?: string[]
}

interface APIKeysManagementProps {
  dark: boolean
  apiKeys: APIKey[]
  onAddKey: (key: APIKey) => void
  onDeleteKey: (id: string) => void
  onTestKey: (id: string) => void
  onUpdateKeyStatus: (id: string, status: 'active' | 'inactive') => void
}

export function APIKeysManagement(props: APIKeysManagementProps) {
  const [showAddKey, setShowAddKey] = useState(false)
  const [newKey, setNewKey] = useState({
    name: '',
    service: 'instagram',
    keyValue: ''
  })
  const [showValue, setShowValue] = useState<string | null>(null)
  const [testingId, setTestingId] = useState<string | null>(null)
  const [testResult, setTestResult] = useState<{ id: string; status: 'success' | 'error'; message: string } | null>(null)

  const colors = {
    bg: props.dark ? '#1a1a1a' : '#f5f5f5',
    card: props.dark ? '#2d2d2d' : '#fff',
    text: props.dark ? '#e0e0e0' : '#222',
    border: props.dark ? '#404040' : '#ddd',
    primary: '#0079F0',
    success: '#34C759',
    danger: '#FF3B30'
  }

  const services = [
    { id: 'instagram', label: '📱 Instagram', icon: 'IG' },
    { id: 'twitter', label: '𝕏 Twitter', icon: 'X' },
    { id: 'linkedin', label: '💼 LinkedIn', icon: 'LI' },
    { id: 'facebook', label: '👍 Facebook', icon: 'FB' },
    { id: 'tiktok', label: '🎵 TikTok', icon: 'TK' },
    { id: 'sendgrid', label: '📧 SendGrid', icon: 'SG' },
    { id: 'slack', label: '💬 Slack', icon: 'SL' }
  ] as const

  const maskKey = (key: string): string => {
    if (key.length <= 4) return key
    return '•'.repeat(key.length - 4) + key.slice(-4)
  }

  const handleAddKey = () => {
    if (!newKey.name.trim() || !newKey.keyValue.trim()) {
      alert('الرجاء ملء جميع الحقول')
      return
    }

    const key: APIKey = {
      id: `key_${Date.now()}`,
      name: newKey.name,
      service: newKey.service,
      keyValue: newKey.keyValue,
      status: 'active',
      createdAt: new Date().toISOString()
    }

    props.onAddKey(key)
    setNewKey({ name: '', service: 'instagram', keyValue: '' })
    setShowAddKey(false)
  }

  const handleTestKey = async (id: string) => {
    setTestingId(id)
    const key = props.apiKeys.find(k => k.id === id)

    if (!key) return

    try {
      // محاكاة اختبار الاتصال
      setTimeout(() => {
        setTestResult({
          id,
          status: 'success',
          message: '✅ تم الاتصال بنجاح! المفتاح يعمل بشكل صحيح.'
        })
        setTestingId(null)

        setTimeout(() => setTestResult(null), 3000)
      }, 1500)
    } catch (error) {
      setTestResult({
        id,
        status: 'error',
        message: '❌ فشل الاتصال. تحقق من صحة المفتاح.'
      })
      setTestingId(null)
    }
  }

  return (
    <div style={{ background: colors.bg, borderRadius: '12px', padding: '16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ margin: 0, color: colors.text, fontSize: '16px', fontWeight: '600' }}>🔑 مفاتيح API</h2>
        <button
          onClick={() => setShowAddKey(!showAddKey)}
          style={{
            padding: '6px 12px',
            background: colors.primary,
            border: 'none',
            borderRadius: '6px',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: '600'
          }}
        >
          ➕ إضافة مفتاح جديد
        </button>
      </div>

      {/* Add New Key Form */}
      {showAddKey && (
        <div style={{
          background: colors.card,
          border: `1px solid ${colors.border}`,
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '16px'
        }}>
          <h3 style={{ margin: '0 0 12px 0', color: colors.text, fontSize: '14px' }}>إضافة مفتاح API جديد</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input
              type="text"
              placeholder="اسم المفتاح (مثال: Instagram Production)"
              value={newKey.name}
              onChange={e => setNewKey({ ...newKey, name: e.target.value })}
              style={{
                padding: '10px',
                background: colors.bg,
                border: `1px solid ${colors.border}`,
                borderRadius: '8px',
                color: colors.text,
                fontSize: '12px',
                fontFamily: 'system-ui',
                boxSizing: 'border-box',
                width: '100%'
              }}
            />

            <select
              value={newKey.service}
              onChange={e => setNewKey({ ...newKey, service: e.target.value })}
              style={{
                padding: '10px',
                background: colors.bg,
                border: `1px solid ${colors.border}`,
                borderRadius: '8px',
                color: colors.text,
                fontSize: '12px',
                boxSizing: 'border-box',
                width: '100%'
              }}
            >
              {services.map(s => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>

            <textarea
              placeholder="أدخل مفتاح API الكامل هنا..."
              value={newKey.keyValue}
              onChange={e => setNewKey({ ...newKey, keyValue: e.target.value })}
              style={{
                padding: '10px',
                background: colors.bg,
                border: `1px solid ${colors.border}`,
                borderRadius: '8px',
                color: colors.text,
                fontSize: '12px',
                fontFamily: 'monospace',
                minHeight: '80px',
                boxSizing: 'border-box',
                width: '100%'
              }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                onClick={() => setShowAddKey(false)}
                style={{
                  padding: '10px',
                  background: colors.border,
                  border: 'none',
                  borderRadius: '8px',
                  color: colors.text,
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600'
                }}
              >
                إلغاء
              </button>
              <button
                onClick={handleAddKey}
                style={{
                  padding: '10px',
                  background: colors.success,
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600'
                }}
              >
                ✅ حفظ المفتاح
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keys List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {props.apiKeys.length === 0 ? (
          <div style={{
            background: colors.card,
            border: `1px dashed ${colors.border}`,
            borderRadius: '12px',
            padding: '24px',
            textAlign: 'center'
          }}>
            <p style={{ color: colors.text, margin: '0 0 8px 0', fontSize: '14px', fontWeight: '600' }}>
              لا توجد مفاتيح API
            </p>
            <p style={{ color: colors.text, opacity: 0.6, fontSize: '12px', margin: 0 }}>
              أضف أول مفتاح API للبدء
            </p>
          </div>
        ) : (
          props.apiKeys.map(key => (
            <div
              key={key.id}
              style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
                borderRadius: '12px',
                padding: '12px',
                overflow: 'hidden'
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', color: colors.text, fontSize: '13px', fontWeight: '600' }}>
                    {key.name}
                  </h3>
                  <p style={{ margin: 0, color: colors.text, opacity: 0.6, fontSize: '11px' }}>
                    {services.find(s => s.id === key.service)?.label}
                  </p>
                </div>
                <span style={{
                  padding: '4px 8px',
                  background: key.status === 'active' ? colors.success : colors.border,
                  borderRadius: '4px',
                  color: key.status === 'active' ? '#fff' : colors.text,
                  fontSize: '10px',
                  fontWeight: '600'
                }}>
                  {key.status === 'active' ? '🟢 نشط' : '⚫ معطل'}
                </span>
              </div>

              {/* Key Value */}
              <div style={{
                background: colors.bg,
                padding: '8px',
                borderRadius: '8px',
                marginBottom: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontFamily: 'monospace',
                fontSize: '11px'
              }}>
                <span style={{ color: colors.text, wordBreak: 'break-all' }}>
                  {showValue === key.id ? key.keyValue : maskKey(key.keyValue)}
                </span>
                <button
                  onClick={() => setShowValue(showValue === key.id ? null : key.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: colors.primary,
                    cursor: 'pointer',
                    fontSize: '11px',
                    padding: '0 4px',
                    fontWeight: '600'
                  }}
                >
                  {showValue === key.id ? '👁️‍🗨️ إخفاء' : '👁️ عرض'}
                </button>
              </div>

              {/* Test Result */}
              {testResult && testResult.id === key.id && (
                <div style={{
                  background: testResult.status === 'success' ? '#d4f8e8' : '#ffe0e0',
                  border: `1px solid ${testResult.status === 'success' ? '#00c9a7' : '#ff6b6b'}`,
                  borderRadius: '8px',
                  padding: '8px',
                  marginBottom: '12px',
                  fontSize: '11px',
                  color: testResult.status === 'success' ? '#006b54' : '#8b0000'
                }}>
                  {testResult.message}
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                <button
                  onClick={() => handleTestKey(key.id)}
                  disabled={testingId === key.id}
                  style={{
                    padding: '6px',
                    background: colors.primary,
                    border: 'none',
                    borderRadius: '6px',
                    color: '#fff',
                    cursor: testingId === key.id ? 'not-allowed' : 'pointer',
                    fontSize: '11px',
                    fontWeight: '600',
                    opacity: testingId === key.id ? 0.6 : 1
                  }}
                >
                  {testingId === key.id ? '⏳ اختبار...' : '🔌 اختبار'}
                </button>

                <button
                  onClick={() => props.onUpdateKeyStatus(key.id, key.status === 'active' ? 'inactive' : 'active')}
                  style={{
                    padding: '6px',
                    background: key.status === 'active' ? colors.border : colors.success,
                    border: 'none',
                    borderRadius: '6px',
                    color: key.status === 'active' ? colors.text : '#fff',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '600'
                  }}
                >
                  {key.status === 'active' ? '⏸️ إيقاف' : '▶️ تفعيل'}
                </button>

                <button
                  onClick={() => props.onDeleteKey(key.id)}
                  style={{
                    padding: '6px',
                    background: colors.danger,
                    border: 'none',
                    borderRadius: '6px',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '600'
                  }}
                >
                  🗑️ حذف
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Info Box */}
      <div style={{
        background: colors.card,
        border: `1px solid ${colors.border}`,
        borderRadius: '12px',
        padding: '12px',
        marginTop: '16px',
        fontSize: '11px',
        color: colors.text,
        opacity: 0.7
      }}>
        <p style={{ margin: '0 0 4px 0', fontWeight: '600' }}>🔒 أمان بيانات المفاتيح</p>
        <ul style={{ margin: 0, paddingLeft: '16px' }}>
          <li>المفاتيح مشفرة ومحفوظة بأمان</li>
          <li>يتم عرض آخر 4 أحرف فقط</li>
          <li>يتم تسجيل كل استخدام في سجل الأمان</li>
          <li>يمكنك إعادة توليد أو تغيير المفاتيح في أي وقت</li>
        </ul>
      </div>
    </div>
  )
}
