import { Link, navigate, routes } from '@redwoodjs/router'
import { Metadata, useMutation, useQuery } from '@redwoodjs/web'
import { toast } from '@redwoodjs/web/toast'

const DASHBOARD_QUERY = gql`
  query AdminDashboardQuery {
    campaigns {
      id
      title
      campaignId
      publishingStatus
    }
    lobbies {
      id
      sessionCode
      state
      currentPhase
    }
  }
`

const DELETE_CAMPAIGN = gql`
  mutation DeleteCampaignMutation($id: Int!) {
    deleteCampaign(id: $id) {
      id
    }
  }
`

const CREATE_CAMPAIGN_LOBBY = gql`
  mutation CreateCampaignLobbyMutation($input: CreateCampaignLobbyInput!) {
    createCampaignLobby(input: $input) {
      id
      sessionCode
      qrUrl
    }
  }
`

const AdminDashboardPage = () => {
  const { data, loading, refetch } = useQuery(DASHBOARD_QUERY)
  const [deleteCampaign] = useMutation(DELETE_CAMPAIGN)
  const [createCampaignLobby] = useMutation(CREATE_CAMPAIGN_LOBBY)

  const launchCampaign = async (campaignId: number) => {
    try {
      const result = await createCampaignLobby({
        variables: { input: { campaignId } },
      })
      const sessionCode = result.data?.createCampaignLobby?.sessionCode
      if (sessionCode) {
        toast.success(`Campaign launched! Lobby: ${sessionCode}`)
        navigate(routes.gameMaster({ sessionCode }))
      }
    } catch (err) {
      toast.error('Failed to launch campaign')
    }
  }

  return (
    <>
      <Metadata title="AdminDashboard" description="AdminDashboard page" />

      <section className="space-y-6">
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-lg">
          <h2 className="text-xl font-semibold text-slate-100">
            Game Master Console
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Launch campaigns, manage lobbies, and control live game sessions.
          </p>
          <p className="mt-3">
            <Link
              to={routes.adminCampaignBuilder({ campaignId: 'new' })}
              className="inline-flex rounded-md bg-amber-600 px-3 py-2 text-sm font-medium text-white shadow-md shadow-amber-600/20 hover:bg-amber-500"
            >
              + New Campaign
            </Link>
          </p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-slate-100">
            Campaign Library
          </h3>
          {loading && (
            <p className="mt-3 text-sm text-slate-500">Loading...</p>
          )}
          <ul className="mt-3 space-y-2">
            {(data?.campaigns || []).map((campaign) => (
              <li
                key={campaign.id}
                className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 transition-colors hover:border-slate-600"
              >
                <div className="flex flex-1 flex-col">
                  <span className="text-sm font-medium text-slate-200">
                    {campaign.title}
                  </span>
                  <span className="mt-0.5 text-xs text-slate-500">
                    ID: {campaign.campaignId} &middot;{' '}
                    <span
                      className={
                        campaign.publishingStatus === 'published'
                          ? 'text-green-400'
                          : 'text-slate-400'
                      }
                    >
                      {campaign.publishingStatus}
                    </span>
                  </span>
                </div>
                <div className="ml-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => launchCampaign(campaign.id)}
                    className="rounded-md bg-green-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-green-600"
                    title="Launch campaign"
                  >
                    Launch
                  </button>
                  <Link
                    to={routes.adminCampaignBuilder({
                      campaignId: String(campaign.id),
                    })}
                    className="rounded-md bg-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-600 hover:text-white"
                    title="Edit campaign"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation()
                      if (
                        !window.confirm(
                          `Delete "${campaign.title}"? This cannot be undone.`
                        )
                      )
                        return
                      try {
                        await deleteCampaign({
                          variables: { id: campaign.id },
                        })
                        toast.success('Campaign deleted')
                        await refetch()
                      } catch {
                        toast.error('Failed to delete campaign')
                      }
                    }}
                    className="rounded-md bg-red-900/30 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-900/60 hover:text-red-300"
                    title="Delete campaign"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
            {!loading && (data?.campaigns || []).length === 0 && (
              <li className="rounded-lg border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-500">
                No campaigns yet. Create one to get started.
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-slate-100">
            Active Lobbies
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            {(data?.lobbies || []).map((lobby) => (
              <li
                key={lobby.id}
                className="flex items-center justify-between rounded-md border border-slate-700 bg-slate-800 px-3 py-2"
              >
                <span>
                  {lobby.sessionCode} &mdash;{' '}
                  <span className="text-slate-400">{lobby.state}</span>
                  {lobby.currentPhase && (
                    <span className="ml-2 text-xs text-amber-400">
                      ({lobby.currentPhase})
                    </span>
                  )}
                </span>
                {lobby.state === 'ACTIVE' && (
                  <Link
                    to={routes.gameMaster({
                      sessionCode: lobby.sessionCode,
                    })}
                    className="rounded-md bg-amber-700 px-3 py-1 text-xs font-medium text-white hover:bg-amber-600"
                  >
                    Open DM View
                  </Link>
                )}
                {lobby.state === 'LOBBY' && (
                  <Link
                    to={routes.gameMaster({
                      sessionCode: lobby.sessionCode,
                    })}
                    className="rounded-md bg-slate-600 px-3 py-1 text-xs font-medium text-white hover:bg-slate-500"
                  >
                    Manage
                  </Link>
                )}
              </li>
            ))}
            {(data?.lobbies || []).length === 0 && (
              <li className="text-sm text-slate-500">No active lobbies</li>
            )}
          </ul>
        </div>
      </section>
    </>
  )
}

export default AdminDashboardPage
