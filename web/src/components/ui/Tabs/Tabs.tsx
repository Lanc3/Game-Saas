import type { ReactNode } from 'react'

import { clsx } from 'clsx'

export interface TabItem {
  id: string
  label: string
  content: ReactNode
}

interface TabsProps {
  tabs: TabItem[]
  activeId: string
  onChange: (id: string) => void
  className?: string
}

const Tabs = ({ tabs, activeId, onChange, className }: TabsProps) => {
  return (
    <div className={clsx('w-full', className)}>
      <div
        className="border-b border-slate-200"
        role="tablist"
        aria-label="Dashboard sections"
      >
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeId === tab.id}
              aria-controls={`tabpanel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => onChange(tab.id)}
              className={clsx(
                'px-4 py-3 text-sm font-medium rounded-t-lg transition-colors -mb-px',
                activeId === tab.id
                  ? 'bg-white border border-slate-200 border-b-white text-slate-900'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div
        role="tabpanel"
        id={`tabpanel-${activeId}`}
        aria-labelledby={`tab-${activeId}`}
        className="bg-white border border-slate-200 border-t-0 rounded-b-xl p-5 shadow-sm"
      >
        {tabs.find((t) => t.id === activeId)?.content}
      </div>
    </div>
  )
}

export default Tabs
