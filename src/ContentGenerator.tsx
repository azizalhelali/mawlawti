// 📱 محرر وتوليد المحتوى
import { useState } from 'react'

export interface ContentItem {
  id: string
  type: 'crm' | 'tasks' | 'marketing' | 'operations' | 'growth'
  platforms: ('instagram' | 'twitter' | 'linkedin' | 'facebook' | 'tiktok')[]
  content: { [platform: string]: string }
  status: 'pending' | 'approved' | 'rejected' | 'published'
  generatedAt: string
  scheduledFor?: string
  userNotes?: string
}

interface ContentGeneratorProps {
  dark: boolean
  contentQueue: ContentItem[]
  onGenerateContent: (type: ContentItem['type'], platforms: ContentItem['platforms']) => void
  onApproveContent: (id: string) => void
  onRejectContent: (id: string) => void
  onEditContent: (id: string, newContent: ContentItem) => void
  onScheduleContent: (id: string, scheduledFor: string) => void
}

export function ContentGenerator(props: ContentGeneratorProps) {
  const [showGenerator, setShowGenerator] = useState(false)
  const [selectedType, setSelectedType] = useState<ContentItem['type']>('crm')
  const [selectedPlatforms, setSelectedPlatforms] = useState<ContentItem['platforms']>(['instagram', 'twitter'])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editedContent, setEditedContent] = useState('')

  const colors = {
    bg: props.dark ? '#1a1a1a' : '#f5f5f5',
    card: props.dark ? '#2d2d2d' : '#fff',
    text: props.dark ? '#e0e0e0' : '#222',
    border: props.dark ? '#404040' : '#ddd',
    primary: '#0079F0',
    success: '#34C759',
    warning: '#FF9500'
  }

  const contentTypes = [
    { id: 'crm', label: '👥 عملاء', description: 'محتوى عن العملاء والخدمات' },
    { id: 'tasks', label: '📝 إنجازات', description: 'محتوى عن الإنجازات' },
    { id: 'marketing', label: '📢 تسويق', description: 'محتوى تسويقي وحملات' },
    { id: 'operations', label: '⚙️ عمليات', description: 'محتوى عن التحسينات' },
    { id: 'growth', label: '🚀 نمو', description: 'محتوى عن الإحصائيات' }
  ] as const

  const platformsOptions = [
    { id: 'instagram', label: '📱 Instagram', color: '#E1306C' },
    { id: 'twitter', label: '𝕏 Twitter', color: '#000' },
    { id: 'linkedin', label: '💼 LinkedIn', color: '#0077B5' },
    { id: 'facebook', label: '👍 Facebook', color: '#1877F2' },
    { id: 'tiktok', label: '🎵 TikTok', color: '#25F4EE' }
  ] as const

  const togglePlatform = (platform: ContentItem['platforms'][number]) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform) ? prev.filter(p => p !== platform) : [...prev, platform]
    )
  }

  const handleGenerateContent = () => {
    props.onGenerateContent(selectedType, selectedPlatforms)
    setShowGenerator(false)
  }

  return (
    <div style={{ background: colors.bg, borderRadius: '12px', padding: '16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ margin: 0, color: colors.text, fontSize: '16px', fontWeight: '600' }}>📝 توليد المحتوى</h2>
        <button
          onClick={() => setShowGenerator(!showGenerator)}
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
          ✨ توليد محتوى جديد
        </button>
      </div>

      {/* Generator */}
      {showGenerator && (
        <div style={{
          background: colors.card,
          border: `1px solid ${colors.border}`,
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '16px'
        }}>
          <h3 style={{ margin: '0 0 12px 0', color: colors.text, fontSize: '14px' }}>اختر نوع المحتوى</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
            {contentTypes.map(type => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                style={{
                  padding: '12px',
                  background: selectedType === type.id ? colors.primary : colors.bg,
                  border: `1px solid ${selectedType === type.id ? colors.primary : colors.border}`,
                  borderRadius: '8px',
                  color: selectedType === type.id ? '#fff' : colors.text,
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                  transition: 'all 0.2s'
                }}
              >
                {type.label}
              </button>
            ))}
          </div>

          <h3 style={{ margin: '0 0 12px 0', color: colors.text, fontSize: '14px' }}>اختر المنصات</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
            {platformsOptions.map(platform => (
              <button
                key={platform.id}
                onClick={() => togglePlatform(platform.id as any)}
                style={{
                  padding: '10px',
                  background: selectedPlatforms.includes(platform.id as any) ? colors.primary : colors.bg,
                  border: `1px solid ${selectedPlatforms.includes(platform.id as any) ? colors.primary : colors.border}`,
                  borderRadius: '8px',
                  color: selectedPlatforms.includes(platform.id as any) ? '#fff' : colors.text,
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                  transition: 'all 0.2s'
                }}
              >
                {platform.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              onClick={() => setShowGenerator(false)}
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
              onClick={handleGenerateContent}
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
              ✨ توليد الآن
            </button>
          </div>
        </div>
      )}

      {/* Content Queue */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {props.contentQueue.length === 0 ? (
          <div style={{
            background: colors.card,
            border: `1px dashed ${colors.border}`,
            borderRadius: '12px',
            padding: '24px',
            textAlign: 'center'
          }}>
            <p style={{ color: colors.text, margin: '0 0 8px 0', fontSize: '14px', fontWeight: '600' }}>
              لا يوجد محتوى في الانتظار
            </p>
            <p style={{ color: colors.text, opacity: 0.6, fontSize: '12px', margin: 0 }}>
              اضغط "توليد محتوى جديد" لبدء
            </p>
          </div>
        ) : (
          props.contentQueue.map(item => (
            <div
              key={item.id}
              style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
                borderRadius: '12px',
                padding: '12px',
                overflow: 'hidden'
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{ fontSize: '16px' }}>
                    {contentTypes.find(t => t.id === item.type)?.label}
                  </span>
                  <span style={{
                    padding: '2px 8px',
                    background: item.status === 'pending' ? colors.warning : item.status === 'approved' ? colors.success : colors.border,
                    borderRadius: '4px',
                    color: item.status === 'pending' ? '#000' : '#fff',
                    fontSize: '10px',
                    fontWeight: '600'
                  }}>
                    {item.status === 'pending' ? 'في الانتظار' : item.status === 'approved' ? 'موافق' : item.status === 'published' ? 'منشور' : 'مرفوض'}
                  </span>
                </div>
                <span style={{ fontSize: '11px', color: colors.text, opacity: 0.6 }}>
                  {new Date(item.generatedAt).toLocaleString('ar-SA')}
                </span>
              </div>

              {/* Platforms */}
              <div style={{ display: 'flex', gap: '4px', marginBottom: '12px', flexWrap: 'wrap' }}>
                {item.platforms.map(p => (
                  <span
                    key={p}
                    style={{
                      padding: '4px 8px',
                      background: colors.bg,
                      borderRadius: '4px',
                      fontSize: '11px',
                      color: colors.text
                    }}
                  >
                    {p}
                  </span>
                ))}
              </div>

              {/* Content Preview */}
              {editingId === item.id ? (
                <div style={{ marginBottom: '12px' }}>
                  <textarea
                    value={editedContent}
                    onChange={e => setEditedContent(e.target.value)}
                    style={{
                      width: '100%',
                      minHeight: '100px',
                      padding: '8px',
                      background: colors.bg,
                      border: `1px solid ${colors.border}`,
                      borderRadius: '8px',
                      color: colors.text,
                      fontFamily: 'system-ui',
                      fontSize: '12px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              ) : (
                <div style={{
                  background: colors.bg,
                  padding: '8px',
                  borderRadius: '8px',
                  marginBottom: '12px',
                  fontSize: '12px',
                  color: colors.text,
                  maxHeight: '100px',
                  overflow: 'auto'
                }}>
                  {Object.entries(item.content).map(([platform, content]) => (
                    <div key={platform} style={{ marginBottom: '8px' }}>
                      <span style={{ fontWeight: '600', color: colors.primary }}>{platform}:</span>
                      <p style={{ margin: '4px 0 0 0', color: colors.text }}>
                        {typeof content === 'string' ? content : JSON.stringify(content)}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {editingId === item.id ? (
                  <>
                    <button
                      onClick={() => setEditingId(null)}
                      style={{
                        padding: '6px',
                        background: colors.border,
                        border: 'none',
                        borderRadius: '6px',
                        color: colors.text,
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}
                    >
                      إلغاء
                    </button>
                    <button
                      onClick={() => {
                        props.onEditContent(item.id, { ...item, content: { ...item.content, [editingId]: editedContent } })
                        setEditingId(null)
                      }}
                      style={{
                        padding: '6px',
                        background: colors.success,
                        border: 'none',
                        borderRadius: '6px',
                        color: '#fff',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}
                    >
                      حفظ
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setEditingId(item.id)
                        setEditedContent(Object.values(item.content)[0] || '')
                      }}
                      style={{
                        padding: '6px',
                        background: colors.bg,
                        border: `1px solid ${colors.border}`,
                        borderRadius: '6px',
                        color: colors.text,
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}
                    >
                      ✏️ تعديل
                    </button>
                    {item.status === 'pending' && (
                      <>
                        <button
                          onClick={() => props.onApproveContent(item.id)}
                          style={{
                            padding: '6px',
                            background: colors.success,
                            border: 'none',
                            borderRadius: '6px',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: '600'
                          }}
                        >
                          ✅ موافقة
                        </button>
                        <button
                          onClick={() => props.onRejectContent(item.id)}
                          style={{
                            padding: '6px',
                            background: '#FF3B30',
                            border: 'none',
                            borderRadius: '6px',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: '600'
                          }}
                        >
                          ❌ رفض
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
