import { useEffect, useRef } from 'react'

import { useQuery } from '@redwoodjs/web'
import { clsx } from 'clsx'

import { useCampaignStore } from './campaignStore'
import CampaignSettings from './CampaignSettings/CampaignSettings'
import DungeonEditor from './DungeonEditor/DungeonEditor'
import TravelMapEditor from './TravelMapEditor/TravelMapEditor'

const LOAD_CAMPAIGN_QUERY = gql`
  query LoadCampaignForBuilder($id: Int!) {
    campaign(id: $id) {
      id
      title
      description
      publishingStatus
      canonicalJson
    }
  }
`

const TABS = [
  {
    id: 'dungeon' as const,
    label: 'Dungeons',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
  },
  {
    id: 'travel' as const,
    label: 'Travel Map',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
      </svg>
    ),
  },
  {
    id: 'settings' as const,
    label: 'Settings',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
] as const

const CampaignBuilderLayout = ({ campaignId }: { campaignId: string }) => {
  const activeTab = useCampaignStore((s) => s.activeTab)
  const setActiveTab = useCampaignStore((s) => s.setActiveTab)
  const importJson = useCampaignStore((s) => s.importJson)
  const updateMeta = useCampaignStore((s) => s.updateMeta)
  const reset = useCampaignStore((s) => s.reset)

  const numericId = parseInt(campaignId, 10)
  const isExisting = !isNaN(numericId)
  const loadedIdRef = useRef<string | null>(null)

  // Reset store when campaign ID changes (navigating between campaigns)
  useEffect(() => {
    if (loadedIdRef.current !== campaignId) {
      reset()
      loadedIdRef.current = null
    }
  }, [campaignId, reset])

  const { data, loading } = useQuery(LOAD_CAMPAIGN_QUERY, {
    variables: { id: numericId },
    skip: !isExisting,
    fetchPolicy: 'network-only',
  })

  useEffect(() => {
    if (!data?.campaign || loadedIdRef.current === campaignId) return
    loadedIdRef.current = campaignId

    const { campaign } = data
    if (campaign.canonicalJson) {
      importJson(campaign.canonicalJson)
    }
    updateMeta({
      title: campaign.title,
      description: campaign.description ?? '',
      publishingStatus: campaign.publishingStatus as 'draft' | 'published',
    })
  }, [data, campaignId, importJson, updateMeta])

  if (isExisting && loading) {
    return (
      <div className="flex h-[calc(100vh-120px)] items-center justify-center rounded-xl border border-slate-700 bg-slate-900">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-amber-400" />
          <p className="text-sm text-slate-400">Loading campaign...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-120px)] overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
      {/* Sidebar */}
      <nav className="flex w-16 flex-shrink-0 flex-col items-center gap-1 border-r border-slate-700 bg-slate-950 py-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            title={tab.label}
            className={clsx(
              'flex h-12 w-12 flex-col items-center justify-center rounded-lg transition-all',
              activeTab === tab.id
                ? 'bg-amber-600/20 text-amber-400 shadow-inner'
                : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
            )}
          >
            {tab.icon}
            <span className="mt-0.5 text-[9px] font-medium leading-none">
              {tab.label}
            </span>
          </button>
        ))}
      </nav>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'dungeon' && <DungeonEditor />}
        {activeTab === 'travel' && <TravelMapEditor />}
        {activeTab === 'settings' && <CampaignSettings campaignId={campaignId} />}
      </div>
    </div>
  )
}

export default CampaignBuilderLayout
