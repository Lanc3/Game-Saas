import { useCallback, useRef, useState } from 'react'

import { useMutation } from '@redwoodjs/web'

import { useCampaignStore } from '../campaignStore'

const SAVE_CAMPAIGN_MUTATION = gql`
  mutation UpdateCampaignFromBuilder($id: Int!, $input: UpdateCampaignInput!) {
    updateCampaign(id: $id, input: $input) {
      id
      title
      description
      publishingStatus
      canonicalJson
    }
  }
`

const CREATE_CAMPAIGN_MUTATION = gql`
  mutation CreateCampaignFromBuilder($input: CreateCampaignInput!) {
    createCampaign(input: $input) {
      id
      campaignId
      title
    }
  }
`

const CampaignSettings = ({ campaignId }: { campaignId: string }) => {
  const meta = useCampaignStore((s) => s.meta)
  const updateMeta = useCampaignStore((s) => s.updateMeta)
  const exportJson = useCampaignStore((s) => s.exportJson)
  const importJson = useCampaignStore((s) => s.importJson)
  const dungeons = useCampaignStore((s) => s.dungeons)
  const travelNodes = useCampaignStore((s) => s.travelNodes)
  const travelPaths = useCampaignStore((s) => s.travelPaths)

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [updateCampaign] = useMutation(SAVE_CAMPAIGN_MUTATION)
  const [createCampaign] = useMutation(CREATE_CAMPAIGN_MUTATION)

  const numericId = parseInt(campaignId, 10)
  const isNew = isNaN(numericId)

  const handleSave = useCallback(async () => {
    setSaveStatus('saving')
    try {
      const canonicalJson = exportJson()

      if (isNew) {
        await createCampaign({
          variables: {
            input: {
              title: meta.title || 'Untitled Campaign',
              description: meta.description,
              publishingStatus: meta.publishingStatus,
              canonicalJson,
              campaignId: `campaign-${Date.now()}`,
              gameLibraryId: 1,
            },
          },
        })
      } else {
        await updateCampaign({
          variables: {
            id: numericId,
            input: {
              title: meta.title || 'Untitled Campaign',
              description: meta.description,
              publishingStatus: meta.publishingStatus,
              canonicalJson,
            },
          },
        })
      }
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2000)
    } catch (err) {
      console.error('Save failed:', err)
      setSaveStatus('error')
      setTimeout(() => setSaveStatus('idle'), 3000)
    }
  }, [meta, exportJson, isNew, numericId, updateCampaign, createCampaign])

  const handleExportFile = () => {
    const json = exportJson()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${meta.title || 'campaign'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (evt) => {
      const text = evt.target?.result as string
      importJson(text)
    }
    reader.readAsText(file)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="flex h-full">
      <div className="mx-auto w-full max-w-2xl overflow-y-auto p-8">
        <h2 className="mb-6 text-lg font-semibold text-slate-200">
          Campaign Settings
        </h2>

        <div className="space-y-5">
          {/* Title */}
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Campaign Title
            </label>
            <input
              type="text"
              value={meta.title}
              onChange={(e) => updateMeta({ title: e.target.value })}
              placeholder="Enter campaign title..."
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Description
            </label>
            <textarea
              value={meta.description}
              onChange={(e) => updateMeta({ description: e.target.value })}
              placeholder="Describe your campaign..."
              rows={4}
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30"
            />
          </div>

          {/* Publishing Status */}
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Status
            </label>
            <select
              value={meta.publishingStatus}
              onChange={(e) =>
                updateMeta({
                  publishingStatus: e.target.value as 'draft' | 'published',
                })
              }
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-amber-500"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          {/* Summary */}
          <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Campaign Summary
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-lg bg-slate-800 p-3 text-center">
                <span className="block text-2xl font-bold text-amber-400">
                  {dungeons.length}
                </span>
                <span className="text-[10px] uppercase text-slate-500">
                  Dungeons
                </span>
              </div>
              <div className="rounded-lg bg-slate-800 p-3 text-center">
                <span className="block text-2xl font-bold text-amber-400">
                  {travelNodes.length}
                </span>
                <span className="text-[10px] uppercase text-slate-500">
                  Map Nodes
                </span>
              </div>
              <div className="rounded-lg bg-slate-800 p-3 text-center">
                <span className="block text-2xl font-bold text-amber-400">
                  {travelPaths.length}
                </span>
                <span className="text-[10px] uppercase text-slate-500">
                  Paths
                </span>
              </div>
            </div>

            {dungeons.length > 0 && (
              <div className="mt-4 space-y-2">
                {dungeons.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded bg-slate-800 px-3 py-2"
                  >
                    <span className="text-xs font-medium text-slate-300">
                      {d.name}
                    </span>
                    <div className="flex gap-3 text-[10px] text-slate-500">
                      <span>{d.tiles.length} tiles</span>
                      <span>
                        {d.entities.filter((e) => e.type === 'enemy').length}{' '}
                        enemies
                      </span>
                      <span>{d.width}&times;{d.height}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 border-t border-slate-700 pt-5">
            <button
              type="button"
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
              className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-medium text-white shadow-lg shadow-amber-600/20 transition-colors hover:bg-amber-500 disabled:opacity-50"
            >
              {saveStatus === 'saving'
                ? 'Saving...'
                : saveStatus === 'saved'
                  ? 'Saved!'
                  : saveStatus === 'error'
                    ? 'Error — Retry'
                    : 'Save Campaign'}
            </button>

            <button
              type="button"
              onClick={handleExportFile}
              className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700"
            >
              Export JSON
            </button>

            <label className="cursor-pointer rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700">
              Import JSON
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          </div>

          {/* JSON Preview */}
          <details className="rounded-lg border border-slate-700">
            <summary className="cursor-pointer px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200">
              JSON Preview
            </summary>
            <pre className="max-h-96 overflow-auto border-t border-slate-700 bg-slate-950 p-4 text-[10px] text-slate-400">
              {exportJson()}
            </pre>
          </details>
        </div>
      </div>
    </div>
  )
}

export default CampaignSettings
