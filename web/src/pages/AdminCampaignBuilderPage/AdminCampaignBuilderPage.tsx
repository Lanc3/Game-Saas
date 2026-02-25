import { Metadata } from '@redwoodjs/web'

import CampaignBuilderLayout from 'src/components/CampaignBuilder/CampaignBuilderLayout'

type AdminCampaignBuilderPageProps = {
  campaignId: string
}

const AdminCampaignBuilderPage = ({
  campaignId,
}: AdminCampaignBuilderPageProps) => {
  return (
    <>
      <Metadata
        title="Campaign Builder"
        description="Build and configure campaign dungeons, travel maps, and settings"
      />
      <CampaignBuilderLayout campaignId={campaignId} />
    </>
  )
}

export default AdminCampaignBuilderPage
